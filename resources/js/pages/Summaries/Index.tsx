// Summaries/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { toast } from 'sonner';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CalendarIcon, Save, Download } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DataTable } from '@/components/ui/data-table';
import { Columns } from './Columns';
import { computeAlternativeWeights, computeCriteriaWeights, computeFinalScores } from '@/lib/ahp';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Summaries', href: '/summaries' },
];

type Grade = "A+" | "A" | "B" | "C";

interface Employee {
    id: number;
    nip: string;
    name: string;
    department_id: number;
    department?: { id: number; name: string };
}

interface Project {
    id: number;
    user_id: number;
    year: number;
    created_at: string;
    user: { id: number; name: string };
}

interface Alternative {
    id: number;
    employee_id: number;
}

interface Criteria {
    id: number;
    name: string;
}

interface YearCriteria {
    id: number;
    year: number;
    criteria_ids: number[];
    criteria?: Criteria;
    pCriterias?: { criteria_a_id: number; criteria_b_id: number; value: number }[];
}

interface pCriteria {
    id: number;
    criteria_a_id: number;
    criteria_b_id: number;
    value: number;
}

interface pAlternative {
    project_id: number;
    criteria_id: number;
    alternative_a_id: number;
    alternative_b_id: number;
    value: number;
}

interface SummaryDecision {
    id: number;
    year: number;
    decision: string;
    employee_id: number;
}

interface PageProps {
    flash: { message?: string };
    errors?: Record<string, string>;
    employees: Employee[];
    projects: Project[];
    alternatives: Alternative[];
    criterias: Criteria[];
    yearCriterias?: YearCriteria[];
    pCriteria: pCriteria[];
    pAlternative: pAlternative[];
    summaries?: { alternative_id: number; project_id: number; score: number; rank: number; grade?: string; year: number; calculated_at?: string }[];
    summaryDecisions: SummaryDecision[];
    csrf_token: string;
    [key: string]: unknown;
}

interface AggregatedResult {
    employee_id: number;
    name: string;
    nip: string;
    department_name: string;
    average_score: number;
    rank: number;
    grade: Grade;
    supervisors: string;
    project_ids: number[];
    criteria_scores?: Record<number, number>;
    decision: "promotion" | "special_increment" | "no_change";
}

export default function Index() {
    const { employees, projects, alternatives, criterias, yearCriterias = [], pCriteria, pAlternative, summaries = [], flash, errors, csrf_token } =
        usePage<PageProps>().props;

    const [yearPopoverOpen, setYearPopoverOpen] = useState(false);
    const [date, setDate] = useState<Date>();
    const [isSaving, setIsSaving] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [useDb, setUseDb] = useState(true);

    const getDecision = (grade: Grade): "promotion" | "special_increment" | "no_change" => {
        if (grade === "A+") return "promotion";
        if (grade === "A") return "special_increment";
        return "no_change";
    };

    // ---- AGGREGATION ----
    const aggregated = useMemo<AggregatedResult[]>(() => {
        if (!date) return [];

        const year = date.getFullYear();
        const yearProjects = projects.filter((p) => p.year === year);
        if (!yearProjects.length) return [];

        const selectedYearCriterias = yearCriterias.filter((yc) => yc.year === year);
        if (!selectedYearCriterias.length) return [];

        const yearCriteria = selectedYearCriterias[0];
        const criteriaIds = yearCriteria.criteria_ids;

        // Helper function to compute criteria scores from pairwise data
        const computeCriteriaScoresForEmployee = (employeeId: number, projectId: number, criteriaIds: number[]): Record<number, number> => {
            const result: Record<number, number> = {};

            criteriaIds.forEach(criteriaId => {
                // Find the alternative for this employee
                const employeeAlternative = alternatives.find(alt => alt.employee_id === employeeId);
                if (!employeeAlternative) {
                    result[criteriaId] = 0;
                    return;
                }

                // Get all pairwise comparisons for this criteria and project
                const pairwiseData = pAlternative.filter(pa =>
                    pa.project_id === projectId &&
                    pa.criteria_id === criteriaId &&
                    (pa.alternative_a_id === employeeAlternative.id || pa.alternative_b_id === employeeAlternative.id)
                );

                if (pairwiseData.length === 0) {
                    result[criteriaId] = 0;
                    return;
                }

                // Get all alternatives for this project and criteria
                const allProjectAlternatives = alternatives.filter(alt =>
                    pAlternative.some(pa =>
                        pa.project_id === projectId &&
                        pa.criteria_id === criteriaId &&
                        (pa.alternative_a_id === alt.id || pa.alternative_b_id === alt.id)
                    )
                );

                if (allProjectAlternatives.length <= 1) {
                    result[criteriaId] = 1.0; // Only one alternative, gets full weight
                    return;
                }

                // Build pairwise matrix for this criteria
                const n = allProjectAlternatives.length;
                const matrix: number[][] = Array(n).fill(0).map(() => Array(n).fill(1));

                // Fill matrix with pairwise comparison values
                for (let i = 0; i < n; i++) {
                    for (let j = 0; j < n; j++) {
                        if (i === j) {
                            matrix[i][j] = 1;
                            continue;
                        }

                        const altA = allProjectAlternatives[i];
                        const altB = allProjectAlternatives[j];

                        // Find pairwise comparison
                        const comparison = pAlternative.find(pa =>
                            pa.project_id === projectId &&
                            pa.criteria_id === criteriaId &&
                            pa.alternative_a_id === altA.id &&
                            pa.alternative_b_id === altB.id
                        );

                        if (comparison) {
                            matrix[i][j] = comparison.value;
                            matrix[j][i] = 1 / comparison.value; // Reciprocal
                        }
                    }
                }

                // Calculate priority vector (simplified eigenvector method)
                const priorities = Array(n).fill(0);
                for (let i = 0; i < n; i++) {
                    let sum = 0;
                    for (let j = 0; j < n; j++) {
                        sum += matrix[i][j];
                    }
                    priorities[i] = sum;
                }

                // Normalize priorities
                const totalPriority = priorities.reduce((sum, p) => sum + p, 0);
                if (totalPriority > 0) {
                    for (let i = 0; i < n; i++) {
                        priorities[i] = priorities[i] / totalPriority;
                    }
                }

                // Find the priority for our employee
                const employeeIndex = allProjectAlternatives.findIndex(alt => alt.id === employeeAlternative.id);
                result[criteriaId] = employeeIndex >= 0 ? priorities[employeeIndex] : 0;
            });

            return result;
        };

        // ----- Use DB summaries if available -----
        if (useDb) {
            const yearSummaries = summaries.filter((s) => s.year === year);
            if (yearSummaries.length > 0) {
                let arr: AggregatedResult[] = yearSummaries.map((s) => {
                    const alt = alternatives.find((a) => a.id === s.alternative_id);
                    const emp = employees.find((e) => e.id === (alt?.employee_id ?? -1));
                    const proj = projects.find((p) => p.id === s.project_id);
                    if (!alt || !emp) return null as any;

                    // Compute criteria scores for this employee
                    const criteriaScores = computeCriteriaScoresForEmployee(emp.id, s.project_id, criteriaIds);

                    return {
                        employee_id: emp.id,
                        name: emp.name,
                        nip: emp.nip,
                        department_name: emp.department?.name || 'Unknown',
                        average_score: s.score,
                        rank: s.rank,
                        grade: (s.grade as Grade) || "C",
                        supervisors: proj?.user?.name || '',
                        project_ids: [s.project_id],
                        criteria_scores: criteriaScores,
                        decision: getDecision((s.grade as Grade) || "C")
                    };
                }).filter(Boolean) as AggregatedResult[];

                arr.sort((a, b) => b.average_score - a.average_score);

                // ✅ apply A+ rule
                if (arr.length > 0 && arr[0].average_score === 5) {
                    arr[0].grade = "A+";
                    arr[0].decision = getDecision("A+");
                }

                return arr.map((item, idx) => ({ ...item, rank: idx + 1 }));
            }
        }

        // ----- Compute from scratch -----
        const employeeScores: Map<number, number> = new Map();
        const employeeProjectIds: Map<number, number[]> = new Map();
        const employeeSupervisors: Map<number, string[]> = new Map();
        const employeeCriteriaScores: Map<number, Record<number, number>> = new Map();

        yearProjects.forEach((proj) => {
            const projectAlternatives = alternatives.filter((a) =>
                pAlternative.some((pa) => pa.project_id === proj.id && (pa.alternative_a_id === a.id || pa.alternative_b_id === a.id))
            );
            console.log('project alternatives: ', projectAlternatives);

            if (projectAlternatives.length === 0) return;

            const critWeights = (yearCriteria.pCriterias ?? []).length > 0
                ? computeCriteriaWeights(criteriaIds, yearCriteria.pCriterias!)
                : Array(criteriaIds.length).fill(1 / criteriaIds.length);

            const altWeights = computeAlternativeWeights(proj.id, projectAlternatives, criteriaIds, pAlternative as any);
            const finalScores = computeFinalScores(projectAlternatives, criteriaIds, critWeights, altWeights);

            // Compute criteria scores for each employee in this project
            projectAlternatives.forEach((alt) => {
                const employeeId = alt.employee_id;
                const criteriaScores = computeCriteriaScoresForEmployee(employeeId, proj.id, criteriaIds);

                if (!employeeCriteriaScores.has(employeeId)) {
                    employeeCriteriaScores.set(employeeId, {});
                }

                const currentScores = employeeCriteriaScores.get(employeeId)!;

                // Aggregate scores across projects
                criteriaIds.forEach(criteriaId => {
                    const score = criteriaScores[criteriaId] || 0;
                    currentScores[criteriaId] = (currentScores[criteriaId] || 0) + score;
                });
            });

            finalScores.forEach(({ employee_id, score }) => {
                employeeScores.set(employee_id, (employeeScores.get(employee_id) || 0) + score);

                // Track project IDs
                const currentProjectIds = employeeProjectIds.get(employee_id) || [];
                if (!currentProjectIds.includes(proj.id)) {
                    currentProjectIds.push(proj.id);
                    employeeProjectIds.set(employee_id, currentProjectIds);
                }

                // Track supervisors
                const currentSupervisors = employeeSupervisors.get(employee_id) || [];
                if (proj.user?.name && !currentSupervisors.includes(proj.user.name)) {
                    currentSupervisors.push(proj.user.name);
                    employeeSupervisors.set(employee_id, currentSupervisors);
                }
            });
        });

        let arr = Array.from(employeeScores.entries()).map(([empId, total]) => {
            const emp = employees.find((e) => e.id === empId);
            if (!emp) return null;

            return {
                employee_id: emp.id,
                name: emp.name,
                nip: emp.nip,
                department_name: emp.department?.name || 'Unknown',
                average_score: total,
                rank: 0,
                grade: "C" as Grade,
                supervisors: (employeeSupervisors.get(empId) || []).join(', '),
                project_ids: employeeProjectIds.get(empId) || [],
                criteria_scores: employeeCriteriaScores.get(empId) || {},
                decision: "no_change" as const
            };
        }).filter(Boolean) as AggregatedResult[];

        arr.sort((a, b) => b.average_score - a.average_score);

        // ---- Grading with quota ----
        const totalCount = arr.length;
        const aLimit = Math.ceil(totalCount * 0.30);
        const bLimit = Math.ceil(totalCount * 0.90);

        arr = arr.map((item, idx) => {
            const pos = idx + 1;
            let grade: Grade;
            if (pos <= aLimit) grade = "A";
            else if (pos <= bLimit) grade = "B";
            else grade = "C";

            return { ...item, rank: pos, grade, decision: getDecision(grade) };
        });

        // ✅ apply A+ rule
        if (arr.length > 0 && arr[0].average_score === 5) {
            arr[0].grade = "A+";
            arr[0].decision = getDecision("A+");
        }

        return arr;
    }, [date, projects, criterias, alternatives, yearCriterias, pCriteria, pAlternative, employees, summaries, useDb]);

    // ---- Save & Export ----
    const handleSaveResults = async () => {
        if (!date || aggregated.length === 0) {
            toast.error('Please select a year and ensure there are results to save');
            return;
        }
        setIsSaving(true);

        try {
            const resultsToSave = aggregated.map(result => ({
                employee_id: result.employee_id,
                project_ids: result.project_ids,
                score: result.average_score,
                rank: result.rank,
                grade: result.grade,
                decision: result.decision,
                calculated_at: new Date().toISOString(),
            }));

            router.post('/summaries/save-results', {
                year: date.getFullYear(),
                results: resultsToSave
            }, {
                onSuccess: () => toast.success('Evaluation results saved successfully'),
                onError: (errors) => {
                    console.error('Save failed:', errors);
                    toast.error('Failed to save results. Please try again.');
                },
                onFinish: () => setIsSaving(false)
            });
        } catch (error) {
            console.error('Error saving results:', error);
            toast.error('An error occurred while saving');
            setIsSaving(false);
        }
    };

    const handleExportToExcel = async () => {
        if (!date || aggregated.length === 0) {
            toast.error('Please select a year and ensure there are results to export');
            return;
        }
        setIsExporting(true);

        try {
            const exportData = {
                year: date.getFullYear(),
                employees: aggregated.map(result => ({
                    employee_id: result.employee_id,
                    name: result.name,
                    nip: result.nip,
                    department_name: result.department_name,
                    rank: result.rank,
                    grade: result.grade,
                    average_score: result.average_score.toFixed(3),
                    supervisors: result.supervisors,
                    decision: result.decision,
                    criteria_scores: result.criteria_scores || {}
                })),
                criterias: criterias.map(c => ({ id: c.id, name: c.name }))
            };

            const response = await fetch('/summaries/export-excel', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrf_token,
                },
                body: JSON.stringify(exportData)
            });

            if (!response.ok) throw new Error(`Export failed: ${await response.text()}`);

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `employee_evaluation_${date.getFullYear()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            toast.success('Excel file exported successfully');
        } catch (error) {
            console.error('Export failed:', error);
            toast.error(`Failed to export Excel file. Please try again.`);
        } finally {
            setIsExporting(false);
        }
    };

    useEffect(() => {
        if (flash.message) toast.success(flash.message);
        if (errors) Object.values(errors).forEach((e) => toast.error(e));
    }, [flash, errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Summaries" />
            <div className="m-4 flex items-center gap-4 justify-between">
                <div className="flex items-center gap-2">
                    <Label>Pick a Year:</Label>
                    <Popover open={yearPopoverOpen} onOpenChange={setYearPopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-32 justify-between">
                                {date ? date.getFullYear() : 'Select Year'}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                            <ScrollArea className="h-48 w-full rounded-md">
                                <div className="flex flex-col gap-1 p-2">
                                    {Array.from({ length: 10 }, (_, i) => (
                                        <Button
                                            key={i}
                                            variant="ghost"
                                            className="w-20"
                                            onClick={() => {
                                                setDate(new Date(new Date().getFullYear() - i, 0, 1));
                                                setYearPopoverOpen(false);
                                            }}
                                        >
                                            {new Date().getFullYear() - i}
                                        </Button>
                                    ))}
                                </div>
                            </ScrollArea>
                        </PopoverContent>
                    </Popover>
                </div>

                {aggregated.length > 0 && (
                    <div className="flex items-center gap-2">
                        <Button onClick={() => setUseDb(false)} variant="outline">Reset (Recompute)</Button>
                        <Button onClick={handleExportToExcel} disabled={isExporting} variant="outline">
                            <Download className="h-4 w-4" /> {isExporting ? 'Exporting...' : 'Export to Excel'}
                        </Button>
                        <Button onClick={handleSaveResults} disabled={isSaving}>
                            <Save className="h-4 w-4" /> {isSaving ? 'Saving...' : 'Save Results'}
                        </Button>
                    </div>
                )}
            </div>

            <div className="m-4">
                <DataTable columns={Columns()} data={aggregated} />
            </div>
        </AppLayout>
    );
}
