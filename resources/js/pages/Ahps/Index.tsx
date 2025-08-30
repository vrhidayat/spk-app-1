// Ahps/Index.tsx
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, SquarePenIcon, Trash2, Settings } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Combobox } from './ComboboxTitle';
import { ResultsTable } from './ResultsTable';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { can } from '@/lib/can';
import { Input } from '@/components/ui/input';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Evaluations',
        href: '/ahps',
    },
];

interface User {
    id: number;
    name: string;
}

interface Project {
    id: number;
    code: string;
    user_id: number;
    title: string;
    year: number;
    created_at: string;
    user: User;
}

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
    created_at: string;
}

interface Auth {
    user: {
        id: number;
        name: string;
        email: string;
    };
}

interface Permissions {
    edit_ahps: boolean;
    delete_ahps: boolean;
    manage_ahps: boolean;
}

interface PageProps {
    auth: Auth;
    flash: { message?: string };
    errors?: Record<string, string>;
    projects: Project[];
    employees: Employee[];
    criterias: Criteria[];
    alternatives: Alternative[];
    pCriteria: pCriteria[];
    pAlternative: pAlternative[];
    yearCriterias: YearCriteria[];
    roles: string[];
    permissions: Permissions;
}

export default function Index() {
    const { auth, employees, projects, criterias, alternatives, pCriteria, pAlternative, yearCriterias, flash, errors, roles, permissions } = usePage().props as unknown as PageProps;

    const { data, setData } = useForm({
        title: '',
        project: null as number | null,
    });

    const { delete: destroy, processing } = useForm();
    const [yearPopoverOpen, setYearPopoverOpen] = useState(false);
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    useEffect(() => {
        if (data.project && projects.length > 0) {
            const p = projects.find((p) => p.id === data.project) ?? null;
            setSelectedProject(p);
        } else {
            setSelectedProject(null);
        }
    }, [data.project, projects]);

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
        if (errors && Object.keys(errors).length > 0) {
            Object.values(errors).forEach((err) => {
                toast.error(err);
            });
        }
    }, [flash.message, errors]);

    // Check user roles
    const isManager = roles.includes("Manager");
    const isEmployee = roles.includes("Employee");

    // Get current employee data if user has Employee role
    const currentEmployee = useMemo(() => {
        if (!isEmployee) return null;
        const employee = employees.find(emp => emp.user_id === auth.user.id) || null;

        console.log('Current Employee Debug:', {
            isEmployee,
            authUserId: auth.user.id,
            foundEmployee: employee,
            allEmployees: employees.map(e => ({ id: e.id, name: e.name, user_id: e.user_id }))
        });

        return employee;
    }, [isEmployee, employees, auth.user.id]);

    const ownProjects = useMemo(() => {
        // For Manager: show all projects
        if (isManager) return projects;

        // For Employee: show projects where they are included as alternatives OR projects they own
        if (isEmployee && currentEmployee) {
            const projectsWhereEmployeeIsAlternative = projects.filter(project => {
                const employeeAlternatives = alternatives.filter(alt => alt.employee_id === currentEmployee.id);
                return employeeAlternatives.some(alt =>
                    pAlternative.some(pAlt => pAlt.project_id === project.id &&
                        (pAlt.alternative_a_id === alt.id || pAlt.alternative_b_id === alt.id)
                    )
                );
            });

            const ownedProjects = projects.filter(p => p.user_id === auth.user.id);

            // Combine both arrays and remove duplicates
            const combinedProjects = [...ownedProjects];
            projectsWhereEmployeeIsAlternative.forEach(project => {
                if (!combinedProjects.some(p => p.id === project.id)) {
                    combinedProjects.push(project);
                }
            });

            console.log('Employee Projects Debug:', {
                currentEmployee,
                projectsWhereEmployeeIsAlternative: projectsWhereEmployeeIsAlternative.map(p => ({ id: p.id, title: p.title })),
                ownedProjects: ownedProjects.map(p => ({ id: p.id, title: p.title })),
                combinedProjects: combinedProjects.map(p => ({ id: p.id, title: p.title }))
            });

            return combinedProjects;
        }

        // For other roles: show only owned projects
        return projects.filter(p => p.user_id === auth.user.id);
    }, [projects, auth.user.id, isManager, isEmployee, currentEmployee, alternatives, pAlternative]);

    const filteredProjects = useMemo(() => {
        if (!ownProjects || ownProjects.length === 0) return [];
        if (!date) return ownProjects;

        const selectedYear = date.getFullYear();

        // Simply filter by year since ownProjects already contains the right projects
        const filtered = ownProjects.filter((project) => project.year === selectedYear);

        console.log('Filtered Projects Debug:', {
            selectedYear,
            ownProjects: ownProjects.map(p => ({ id: p.id, title: p.title, year: p.year })),
            filtered: filtered.map(p => ({ id: p.id, title: p.title, year: p.year }))
        });

        return filtered;
    }, [ownProjects, date]);

    // Check if criteria exists for selected year
    const yearCriteriaExists = useMemo(() => {
        if (!date) return false;
        const selectedYear = date.getFullYear();
        return yearCriterias.some(yc => yc.year === selectedYear);
    }, [date, yearCriterias]);

    // Get criteria for selected year
    const selectedYearCriteria = useMemo(() => {
        if (!date) return null;
        const selectedYear = date.getFullYear();
        return yearCriterias.find(yc => yc.year === selectedYear) || null;
    }, [date, yearCriterias]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="AHP" />
            <div className="m-4">
                {can('ahps.create') && (
                    <Link href={route('ahps.create', { year: date?.getFullYear() ?? new Date().getFullYear() })}>
                        <Button disabled={!date}>Create AHP</Button>
                    </Link>

                )}
            </div>

            <div className="flex flex-row items-end gap-4 m-4">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="year" className="px-1">
                        Pick a Year
                    </Label>
                    <Popover open={yearPopoverOpen} onOpenChange={setYearPopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                id="year"
                                className="w-32 justify-between font-normal"
                            >
                                {date ? date.getFullYear() : "Select Year"}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                            <ScrollArea className="h-48 w-full rounded-md">
                                <div className="flex flex-col gap-1 p-2">
                                    {Array.from({ length: 30 }, (_, i) => {
                                        const year = new Date().getFullYear() - i;
                                        return (
                                            <Button
                                                key={year}
                                                variant="ghost"
                                                className="justify-start"
                                                onClick={() => {
                                                    setDate(new Date(year, 0, 1));
                                                    setYearPopoverOpen(false);
                                                }}
                                            >
                                                {year}
                                            </Button>
                                        );
                                    })}
                                </div>
                            </ScrollArea>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Criteria Management Button - Show when year is selected */}
                {can('year.manage') && (
                    date && (
                        <div className="flex flex-col gap-2">
                            <Label className="px-1">Criteria Setup</Label>
                            <Link href={route('year-criteria.manage', { year: date.getFullYear() })}>
                                <Button variant="outline" className="gap-2">
                                    <Settings className="w-4 h-4" />
                                    {yearCriteriaExists ? 'Edit Criteria' : 'Setup Criteria'}
                                </Button>
                            </Link>
                        </div>
                    )
                )}

                <div className="flex flex-col gap-2">
                    <Label htmlFor="project" className="px-1">
                        Select Project
                    </Label>
                    <Combobox
                        projects={filteredProjects}
                        value={data.project}
                        onChange={(val: number | number[]) => {
                            const next = Array.isArray(val) ? (val.length ? val[0] : null) : val;
                            setData('project', next);
                        }}
                        disabled={!date || !yearCriteriaExists}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label className="px-1">Evaluator</Label>
                    <Input
                        id="user_id"
                        value={selectedProject?.user?.name ?? ''}
                        readOnly
                        className='w-35'
                    />
                </div>

                {data.project && selectedProject && (isManager || selectedProject.user_id === auth.user.id) && (
                    <div className="flex flex-row gap-2 items-end">
                        {permissions.edit_ahps && (
                            <Link href={route('ahps.edit', data.project)}>
                                <Button>
                                    <SquarePenIcon />
                                </Button>
                            </Link>
                        )}
                        {permissions.delete_ahps && (
                            <Button
                                variant="destructive"
                                onClick={() => setDeleteDialogOpen(true)}
                            >
                                <Trash2 />
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {/* Show criteria info for selected year */}
            {date && selectedYearCriteria && (
                <div className="m-4 p-4 bg-muted rounded-lg">
                    <h3 className="font-semibold mb-2">Criteria for {date.getFullYear()}:</h3>
                    <div className="flex flex-wrap gap-2">
                        {selectedYearCriteria.criteria_ids.map(criteriaId => {
                            const criteria = criterias.find(c => c.id === criteriaId);
                            return criteria ? (
                                <span key={criteriaId} className="px-2 py-1 bg-primary/10 rounded text-sm">
                                    {criteria.name}
                                </span>
                            ) : null;
                        })}
                    </div>
                </div>
            )}

            {/* Warning if no criteria set for selected year */}
            {date && !yearCriteriaExists && (
                <div className="m-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-800">
                        No criteria has been set for {date.getFullYear()}. Please setup criteria first before creating AHP projects.
                    </p>
                </div>
            )}

            {/* Show info for Employee role */}
            {isEmployee && currentEmployee && date && data.project && (
                <div className="m-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800">
                        <strong>Employee View:</strong> Showing results for {currentEmployee.name} only
                    </p>
                </div>
            )}

            <ResultsTable
                project={data.project}
                projects={projects}
                yearCriterias={yearCriterias}
                employees={employees}
                criterias={criterias}
                alternatives={alternatives}
                pCriteria={pCriteria}
                pAlternative={pAlternative}
                currentUserRole={roles}
                currentEmployeeId={currentEmployee?.id || null}
            />

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Project</DialogTitle>
                    </DialogHeader>
                    <div>
                        Are you sure you want to delete Project <b>{selectedProject?.title}</b>?
                    </div>
                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setDeleteDialogOpen(false)} disabled={processing}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (selectedProject) {
                                    destroy(route('ahps.destroy', selectedProject.id), {
                                        onSuccess: () => {
                                            setData('project', null);
                                            setDate(undefined);
                                            setSelectedProject(null);
                                            setDeleteDialogOpen(false);
                                        },
                                    });
                                }
                            }}
                            disabled={processing}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
