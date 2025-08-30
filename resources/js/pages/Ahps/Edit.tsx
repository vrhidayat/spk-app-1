// Ahps/Edit.tsx
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import PairwiseAlternative from './PairwiseAlternative';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Evaluations',
        href: '/ahps',
    },
    {
        title: 'Edit AHP',
        href: '',
    },
];

interface Employee {
    id: number;
    nip?: string;
    name: string;
    level_id?: number | null;
    user_id?: number | null;
    department_id?: number | null;
    phone?: string;
    address?: string;
    entry_date?: string;
}

interface Criteria {
    id: number;
    name: string;
}

interface Alternative {
    id: number;
    employee_id: number;
}

interface PairwiseAlternativeItem {
    id?: number;
    project_id?: number;
    criteria_id: number;
    alternative_a_id: number;
    alternative_b_id: number;
    value: number;
}

interface Project {
    id: number;
    code: string;
    user_id: number;
    title: string;
    year: number;
    p_alternatives?: PairwiseAlternativeItem[];
}

interface YearCriteria {
    id: number;
    year: number;
    criteria_ids: number[];
    created_at?: string;
}

interface Auth {
    user: {
        id: number;
        name: string;
        email: string;
    };
}

interface PageProps {
    auth: Auth;
    flash: {
        message?: string;
    };
    errors?: Record<string, string>;
    employees: Employee[];
    criterias: Criteria[];
    alternatives: Alternative[];
    year: number;
    yearCriteria: YearCriteria | null;
    project: Project;
}

export default function Edit() {
    const { auth, criterias, alternatives, employees, year, yearCriteria, flash, errors, project } = usePage().props as unknown as PageProps;

    const [availableCriterias, setAvailableCriterias] = useState<Criteria[]>([]);

    useEffect(() => {
        if (yearCriteria && criterias) {
            const filtered = criterias.filter(c => yearCriteria.criteria_ids.includes(c.id));
            setAvailableCriterias(filtered);
        } else {
            setAvailableCriterias([]);
        }
    }, [yearCriteria, criterias]);

    useEffect(() => {
        if (flash?.message) toast.success(flash.message);
        if (errors && Object.keys(errors).length > 0) {
            Object.values(errors).forEach((err) => toast.error(err));
        }
    }, [flash?.message, errors]);

    // Derive initial data from project
    const initialAlternatives = project?.p_alternatives?.length
        ? Array.from(new Set(project.p_alternatives.flatMap((p) => [Number(p.alternative_a_id), Number(p.alternative_b_id)]))).map(Number)
        : [];

    // console.log('project : ', project);
    // console.log('initial alternatives : ', initialAlternatives);

    const { data, setData, put, processing } = useForm({
        code: project?.code || '',
        user_id: auth.user.id,
        title: project?.title || '',
        year: project?.year ?? year,
        criterias: yearCriteria?.criteria_ids || [],
        alternatives: initialAlternatives,
        pAlternatives: project?.p_alternatives?.map(pa => ({
            criteria_id: Number(pa.criteria_id),
            alternative_a_id: Number(pa.alternative_a_id),
            alternative_b_id: Number(pa.alternative_b_id),
            value: Number(pa.value),
        })) || [],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('ahps.update', project.id));
    };

    // If there's no yearCriteria for this year, show the same message as Create
    if (!yearCriteria) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title={`Edit AHP - ${project?.title || ''}`} />
                <div className="w-8/12 p-4">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-800">
                            No criteria has been set for year {data.year}. Please setup criteria first.
                        </p>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit AHP - ${project?.title || ''}`} />
            <div className="w-8/12 p-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="gap-1.5">
                        <input type="hidden" name="user_id" value={data.user_id} />
                        <input type="hidden" name="year" value={data.year} />
                        <Label htmlFor="user_id" className="mb-2">
                            Evaluator
                        </Label>
                        <Input
                            id="user_id"
                            value={auth.user.name}
                            readOnly
                            disabled
                        />
                    </div>

                    <div className="gap-1.5">
                        <Label htmlFor="year" className='mb-2'>Year</Label>
                        <Input
                            id="year"
                            value={data.year}
                            readOnly
                            disabled
                        />
                    </div>

                    <div className="gap-1.5">
                        <Label htmlFor="code" className='mb-2'>Code</Label>
                        <Input
                            placeholder="code"
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value)}
                        />
                    </div>

                    <div className="gap-1.5">
                        <Label htmlFor="project title" className='mb-2'>Title</Label>
                        <Input
                            placeholder="Project Title"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                        />
                    </div>

                    {/* Show selected criteria for this year (like Create) */}
                    <div className="gap-1.5">
                        <Label className='mb-2'>Criteria for {data.year}</Label>
                        <div className="p-3 bg-muted rounded-md">
                            <div className="flex flex-wrap gap-2">
                                {availableCriterias.map(criteria => (
                                    <span
                                        key={criteria.id}
                                        className="px-2 py-1 bg-primary/10 rounded text-sm"
                                    >
                                        {criteria.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <Tabs defaultValue="alternative" className="w-full">
                        <TabsList>
                            <TabsTrigger value="alternative">Alternative Comparison</TabsTrigger>
                        </TabsList>

                        <TabsContent value="alternative">
                        <div className="mt-6 p-3 rounded-md border">
                                <h3 className="text-sm font-semibold mb-2">Thomas L. Saaty AHP Fundamental Scale</h3>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-32">Numeric Value</TableHead>
                                            <TableHead>Interpretation</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell>1</TableCell>
                                            <TableCell>Equal importance</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>3</TableCell>
                                            <TableCell>Moderate importance</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>5</TableCell>
                                            <TableCell>Strong importance</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>7</TableCell>
                                            <TableCell>Very strong importance</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>9</TableCell>
                                            <TableCell>Extreme importance</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell>2, 4, 6, 8</TableCell>
                                            <TableCell>Intermediate values between adjacent judgments</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                            <PairwiseAlternative
                                alternatives={alternatives}
                                employees={employees}
                                criterias={availableCriterias}
                                data={data}
                                setData={setData as any}
                            />
                        </TabsContent>
                    </Tabs>

                    <Button disabled={processing} type="submit">
                        Update AHP
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
