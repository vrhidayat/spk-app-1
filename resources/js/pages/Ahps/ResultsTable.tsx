// Ahps/ResultsTable.tsx
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp } from "lucide-react";
import { useMemo, } from "react";
import {
    PieChart, Pie, Cell, Tooltip as ReTooltip, Legend as ReLegend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
    RadarChart,
    Radar,
    PolarAngleAxis,
    PolarGrid, Label as RechartsLabel
} from "recharts";

interface Employee {
    id: number;
    nip: string;
    name: string;
    level_id: number;
    user_id: number;
    department_id: number;
    entry_date: string;
}

interface Criteria {
    id: number;
    name: string;
}

interface Alternative {
    id: number;
    employee_id: number;
}

interface pCriteria {
    id: number;
    project_id: number;
    criteria_a_id: number;
    criteria_b_id: number;
    value: number;
}

interface pAlternative {
    id: number;
    project_id: number;
    criteria_id: number;
    alternative_a_id: number;
    alternative_b_id: number;
    value: number;
}

interface YearCriteria {
    id: number;
    year: number;
    criteria_ids: number[];
    p_criterias?: YearPairwiseCriteria[];
}

interface YearPairwiseCriteria {
    id: number;
    year_criteria_id: number;
    criteria_a_id: number;
    criteria_b_id: number;
    value: number;
}

interface Project {
    id: number;
    code: string;
    user_id: number;
    title: string;
    year: number;
    created_at: string;
}

interface Props {
    project: number | null;
    employees: Employee[];
    criterias: Criteria[];
    alternatives: Alternative[];
    pCriteria: pCriteria[];
    pAlternative: pAlternative[];
    yearCriterias?: YearCriteria[];
    projects?: Project[];
    currentUserRole?: string[];
    currentEmployeeId?: number | null;
}

export function ResultsTable({
    project,
    employees,
    criterias,
    alternatives,
    pCriteria,
    pAlternative,
    yearCriterias = [],
    projects = [],
    currentUserRole = [],
    currentEmployeeId = null
}: Props) {

    // Get the current project data
    const currentProject = useMemo(() => {
        if (!project || !projects.length) return null;
        return projects.find(p => p.id === project) || null;
    }, [project, projects]);

    // Get year criteria for the current project
    const currentYearCriteria = useMemo(() => {
        if (!currentProject || !yearCriterias.length) return null;
        return yearCriterias.find(yc => yc.year === currentProject.year) || null;
    }, [currentProject, yearCriterias]);

    // Get project criterias based on year criteria
    const pCriterias = useMemo(() => {
        if (!currentYearCriteria) return [];
        return criterias.filter((c) => currentYearCriteria.criteria_ids.includes(c.id));
    }, [currentYearCriteria, criterias]);

    // Check if current user is Employee
    const isEmployee = currentUserRole.includes("Employee");

    // Get ALL alternatives for proper AHP calculation
    const allPairwiseAlternatives = useMemo(() => {
        if (!project) return [];

        return alternatives.filter((a) =>
            pAlternative.some((p) => p.project_id === project && (p.alternative_a_id === a.id || p.alternative_b_id === a.id))
        );
    }, [project, alternatives, pAlternative]);

    // Get alternatives to DISPLAY (filtered for Employee)
    const projectAlternatives = useMemo(() => {
        if (!isEmployee || !currentEmployeeId) {
            return allPairwiseAlternatives; // Show all for non-employees
        }

        // For employees, filter to show only their data
        return allPairwiseAlternatives.filter(alt => alt.employee_id === currentEmployeeId);
    }, [allPairwiseAlternatives, isEmployee, currentEmployeeId]);

    // Calculate criteria weights using year criteria pairwise comparisons
    const criteriaWeights = useMemo(() => {
        if (!currentYearCriteria || pCriterias.length === 0) return [];

        const size = pCriterias.length;
        const matrix: number[][] = Array.from({ length: size }, () => Array(size).fill(1));

        const yearPairwiseCriterias = currentYearCriteria.p_criterias || [];

        // Build a quick lookup for direct values
        const directMap = new Map<string, number>();
        yearPairwiseCriterias.forEach((p) => {
            directMap.set(`${p.criteria_a_id}->${p.criteria_b_id}`, Number(p.value) || 1);
        });

        // Fill matrix using stored values; if reverse exists use its reciprocal
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (i === j) {
                    matrix[i][j] = 1;
                    continue;
                }
                const a = pCriterias[i].id;
                const b = pCriterias[j].id;
                const direct = directMap.get(`${a}->${b}`);
                const reverse = directMap.get(`${b}->${a}`);
                if (direct !== undefined) {
                    matrix[i][j] = direct;
                } else if (reverse !== undefined && reverse !== 0) {
                    matrix[i][j] = 1 / reverse;
                } else {
                    // Fallback to neutral preference if missing
                    matrix[i][j] = 1;
                }
            }
        }

        const colSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
        return matrix.map((row) => row.reduce((sum, val, j) => sum + val / colSums[j], 0) / size);
    }, [currentYearCriteria, pCriterias]);

    const alternativeWeights = useMemo(() => {
        if (!project || allPairwiseAlternatives.length === 0 || pCriterias.length === 0) return {};

        const result: Record<number, number[]> = {};

        pCriterias.forEach((criteria) => {
            const size = allPairwiseAlternatives.length; // Use ALL alternatives for calculation
            const matrix: number[][] = Array.from({ length: size }, () => Array(size).fill(1));

            pAlternative.filter((p) => p.project_id === project && p.criteria_id === criteria.id).forEach((p) => {
                const row = allPairwiseAlternatives.findIndex((a) => a.id === p.alternative_a_id);
                const col = allPairwiseAlternatives.findIndex((a) => a.id === p.alternative_b_id);

                if (row !== -1 && col !== -1) {
                    const val = Number(p.value) || 1;
                    matrix[row][col] = val;
                    matrix[col][row] = val !== 0 ? 1 / val : 1;
                }
            });

            const colSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
            result[criteria.id] = matrix.map((row) => row.reduce((sum, val, j) => sum + val / colSums[j], 0) / size);
        });

        return result;
    }, [project, allPairwiseAlternatives, pCriterias, pAlternative]);

    // Calculate ranking from ALL alternatives (for accurate AHP calculation)
    const fullRanking = useMemo(() => {
        if (!project || allPairwiseAlternatives.length === 0) return [];

        return allPairwiseAlternatives.map((alt, altIdx) => {
            const total = pCriterias.reduce((sum, c, idx) => {
                return sum + (criteriaWeights[idx] || 0) * (alternativeWeights[c.id]?.[altIdx] || 0);
            }, 0);

            return {
                alternative: alt,
                employee: employees.find((e) => e.id === Number(alt.employee_id))?.name || "Unknown",
                score: total
            };
        }).sort((a, b) => b.score - a.score); // urutkan descending
    }, [project, allPairwiseAlternatives, pCriterias, criteriaWeights, alternativeWeights, employees]);

    // Get filtered ranking for display (only current employee for Employee role)
    const ranking = useMemo(() => {
        if (!isEmployee || !currentEmployeeId) {
            return fullRanking; // Show all for non-employees
        }

        // For employees, show only their data
        return fullRanking.filter(r => r.alternative.employee_id === currentEmployeeId);
    }, [fullRanking, isEmployee, currentEmployeeId]);

    // Get employee's rank in full ranking
    const employeeRank = useMemo(() => {
        if (!isEmployee || !currentEmployeeId) return null;

        const index = fullRanking.findIndex(r => r.alternative.employee_id === currentEmployeeId);
        return index >= 0 ? index + 1 : null;
    }, [fullRanking, isEmployee, currentEmployeeId]);

    const criteriaChartData = useMemo(() => {
        return pCriterias.map((criteria, index) => ({
            criteria: criteria.name,
            weight: criteriaWeights[index] || 0,
            fill: `var(--chart-${(index % 5) + 1})`,
        }));
    }, [pCriterias, criteriaWeights]);

    // Chart config for criteria weights
    const criteriaChartConfig = useMemo(() => {
        const config: ChartConfig = {
            weight: {
                label: "Weight",
            },
        };

        pCriterias.forEach((criteria, index) => {
            config[criteria.name.toLowerCase().replace(/\s+/g, '_')] = {
                label: criteria.name,
                color: `var(--chart-${(index % 5) + 1})`,
            };
        });

        return config;
    }, [pCriterias]);

    // Total weight (should be 1.0 for AHP)
    const totalWeight = useMemo(() => {
        return criteriaWeights.reduce((sum, weight) => sum + weight, 0);
    }, [criteriaWeights]);

    const EPSILON = 0.0001;

    const radarChartData = useMemo(() => {
        return pCriterias.map((criteria, criteriaIndex) => {
            const dataPoint: any = {
                criteria: criteria.name,
            };

            projectAlternatives.forEach((alt, altIndex) => {
                const weight = alternativeWeights[criteria.id]?.[altIndex] ?? 0;
                const displayValue = weight === 0 ? EPSILON : parseFloat(weight.toFixed(3));
                dataPoint[`employee_${alt.id}`] = displayValue;
            });

            return dataPoint;
        });
    }, [pCriterias, projectAlternatives, alternativeWeights]);

    // Radar chart config for employee performance
    const radarChartConfig = useMemo(() => {
        const config: ChartConfig = {};

        projectAlternatives.forEach((alt, index) => {
            const employeeName = employees.find((e) => e.id === Number(alt.employee_id))?.name || `Employee ${index + 1}`;
            config[`employee_${alt.id}`] = {
                label: employeeName,
                color: `var(--chart-${(index % 5) + 1})`,
            };
        });

        return config;
    }, [projectAlternatives, employees]);

    if (!projects || projects.length === 0) {
        return <div className="m-4 p-8 text-center">No projects data passed to ResultsTable</div>;
    }
    if (!yearCriterias) {
        return <div className="m-4 p-8 text-center">No year criteria data passed to ResultsTable</div>;
    }

    // Show message if no data
    if (pCriterias.length === 0 || projectAlternatives.length === 0) {
        return (
            <div className="m-4 p-8 text-center">
                <p className="text-muted-foreground">
                    {isEmployee && currentEmployeeId
                        ? "No data available for your evaluation in this project"
                        : "No data available for analysis"
                    }
                </p>
            </div>
        );
    }

    return (
        <div className="m-4 space-y-8">
            <h4 className="scroll-m-20 text-xl font-semibold tracking-tight">
                Results for {currentProject?.title} ({currentProject?.year})
                {isEmployee && currentEmployeeId && (
                    <span className="text-sm font-normal text-muted-foreground ml-2">
                        - Employee View
                    </span>
                )}
            </h4>
            <Tabs defaultValue="result" className="w-full">
                <TabsList>
                    <TabsTrigger value="result">Result</TabsTrigger>
                    <TabsTrigger value="chart">Chart</TabsTrigger>
                </TabsList>
                <TabsContent value="result">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Criteria</TableHead>
                                <TableHead>Priority Vector</TableHead>
                                {projectAlternatives.map((alt) => {
                                    const empName = employees.find((e) => e.id === Number(alt.employee_id))?.name || "Unknown";
                                    return (
                                        <TableHead
                                            key={alt.id}
                                            className="bg-blue-100 font-semibold"
                                        >
                                            {empName}
                                            {/* {isEmployee && <span className="text-blue-600 ml-1">(You)</span>} */}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pCriterias.map((criteria, idx) => (
                                <TableRow key={criteria.id}>
                                    <TableCell>{criteria.name}</TableCell>
                                    <TableCell>{criteriaWeights[idx]?.toFixed(3)}</TableCell>
                                    {projectAlternatives.map((alt, displayIdx) => {
                                        // Find the index of this alternative in the full alternatives array
                                        const fullArrayIndex = allPairwiseAlternatives.findIndex(fullAlt => fullAlt.id === alt.id);
                                        const weight = alternativeWeights[criteria.id]?.[fullArrayIndex] || 0;
                                        return (
                                            <TableCell key={displayIdx} className="bg-blue-50 font-semibold">
                                                {weight.toFixed(3)}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))}
                            <TableRow className="bg-blue-100">
                                <TableCell className="font-bold">Total</TableCell>
                                <TableCell className="font-bold">—</TableCell>
                                {projectAlternatives.map((alt, displayIdx) => {
                                    const fullArrayIndex = allPairwiseAlternatives.findIndex(fullAlt => fullAlt.id === alt.id);
                                    const total = pCriterias.reduce((sum, c, idx) => {
                                        return sum + (criteriaWeights[idx] || 0) * (alternativeWeights[c.id]?.[fullArrayIndex] || 0);
                                    }, 0);
                                    return (
                                        <TableCell key={displayIdx} className="font-bold">
                                            {total.toFixed(3)}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>

                        </TableBody>
                    </Table>
                </TabsContent>
                <TabsContent value="chart">
                    <Card className="flex flex-col">
                        <CardHeader className="items-center pb-0">
                            <CardTitle>Criteria Weights Distribution</CardTitle>
                            <CardDescription>AHP Priority Vector Analysis</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 pb-0">
                            <ChartContainer
                                config={criteriaChartConfig}
                                className="mx-auto aspect-square max-h-[300px]"
                            >
                                <PieChart>
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent hideLabel />}
                                    />
                                    <Pie
                                        data={criteriaChartData}
                                        dataKey="weight"
                                        nameKey="criteria"
                                        innerRadius={60}
                                        strokeWidth={5}
                                    >
                                        <RechartsLabel
                                            content={({ viewBox }) => {
                                                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                                    return (
                                                        <text
                                                            x={viewBox.cx}
                                                            y={viewBox.cy}
                                                            textAnchor="middle"
                                                            dominantBaseline="middle"
                                                        >
                                                            <tspan
                                                                x={viewBox.cx}
                                                                y={viewBox.cy}
                                                                className="fill-foreground text-2xl font-bold"
                                                            >
                                                                {totalWeight.toFixed(3)}
                                                            </tspan>
                                                            <tspan
                                                                x={viewBox.cx}
                                                                y={(viewBox.cy || 0) + 20}
                                                                className="fill-muted-foreground text-sm"
                                                            >
                                                                Total Weight
                                                            </tspan>
                                                        </text>
                                                    )
                                                }
                                            }}
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        </CardContent>
                        <CardFooter className="flex-col gap-2 text-sm">
                            <div className="flex items-center gap-2 leading-none font-medium">
                                AHP normalized weights <TrendingUp className="h-4 w-4" />
                            </div>
                            <div className="text-muted-foreground leading-none">
                                Each criteria's relative importance in decision making
                            </div>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>

            <div>
                <h4 className="scroll-m-20 text-xl font-semibold tracking-tight mb-5">
                    Ranking
                    {isEmployee && currentEmployeeId && employeeRank && (
                        <span className="text-sm font-normal text-muted-foreground ml-2">
                            - You are ranked #{employeeRank}
                        </span>
                    )}
                </h4>
                <Tabs defaultValue="result" className="w-full">
                    <TabsList>
                        <TabsTrigger value="result">Result</TabsTrigger>
                        <TabsTrigger value="chart">Chart</TabsTrigger>
                    </TabsList>
                    <TabsContent value="result">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Rank</TableHead>
                                    <TableHead>Nama Karyawan</TableHead>
                                    <TableHead>Score</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ranking.map((r, index) => (
                                    <TableRow
                                        key={r.alternative.id}
                                        className="bg-blue-50"
                                    >
                                        <TableCell>
                                            {isEmployee && employeeRank ? employeeRank : index + 1}
                                        </TableCell>
                                        <TableCell>
                                            {r.employee}
                                            {isEmployee && <span className="ml-2 text-xs text-blue-600 font-medium">(You)</span>}
                                        </TableCell>
                                        <TableCell>{r.score.toFixed(3)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TabsContent>
                    <TabsContent value="chart">
                        <Card>
                            <CardHeader className="items-center pb-4">
                                <CardTitle>Performance Radar Chart</CardTitle>
                                <CardDescription>
                                    {isEmployee && currentEmployeeId
                                        ? "Your performance across all criteria"
                                        : "Employee performance across all criteria"
                                    }
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pb-0">
                                <ChartContainer
                                    config={radarChartConfig}
                                    className="mx-auto aspect-square max-h-[400px]"
                                >
                                    <RadarChart
                                        data={radarChartData}
                                        margin={{ top: 40, right: 50, bottom: 40, left: 50 }}
                                    >
                                        <ChartTooltip content={<ChartTooltipContent />} />
                                        <PolarAngleAxis dataKey="criteria" angleAxisId="0" />
                                        <PolarGrid />
                                        {projectAlternatives.map((alt, index) => {
                                            const dataKey = `employee_${alt.id}`;
                                            const isCurrentEmployee = isEmployee && currentEmployeeId === alt.employee_id;
                                            return (
                                                <Radar
                                                    key={alt.id}
                                                    name={employees.find((e) => e.id === Number(alt.employee_id))?.name || `Employee ${index + 1}`}
                                                    dataKey={dataKey}
                                                    angleAxisId="0"
                                                    stroke={`var(--chart-${(index % 5) + 1})`}
                                                    strokeWidth={isCurrentEmployee ? 3 : 2}
                                                    fill={`var(--chart-${(index % 5) + 1})`}
                                                    fillOpacity={isCurrentEmployee ? 0.5 : 0.3}
                                                />
                                            );
                                        })}
                                        <ReLegend />
                                    </RadarChart>
                                </ChartContainer>
                            </CardContent>
                            <CardFooter className="flex-col gap-2 text-sm">
                                <div className="flex items-center gap-2 leading-none font-medium">
                                    AHP Performance Analysis <TrendingUp className="h-4 w-4" />
                                </div>
                                <div className="text-muted-foreground flex items-center gap-2 leading-none">
                                    Higher values indicate better performance in each criteria
                                    {isEmployee && currentEmployeeId && (
                                        <span className="text-blue-600">• Your data is highlighted</span>
                                    )}
                                </div>
                            </CardFooter>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
