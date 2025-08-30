// Ahps/CriteriaCreate.tsx
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Combobox } from '../Ahps/ComboboxCriteria';
import PairwiseCriteria from '../Ahps/PairwiseCriteria';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Criteria {
    id: number;
    name: string;
}

interface YearCriteria {
    id?: number;
    year: number;
    criteria_ids: number[];
    pCriterias?: PairwiseCriteriaValue[];
    p_criterias?: PairwiseCriteriaValue[];
}

interface PairwiseCriteriaValue {
    id?: number;
    criteria_a_id: number;
    criteria_b_id: number;
    value: number;
}

interface PageProps {
    flash: {
        message?: string;
    };
    errors?: Record<string, string>;
    year: number;
    criterias: Criteria[];
    yearCriteria?: YearCriteria;
    [key: string]: unknown;
}

interface FormValues {
    year: number;
    criterias: number[];
    pCriterias: PairwiseCriteriaValue[];
    [key: string]: string | number | boolean | Date | Blob | File | null | undefined | FormDataEntryValue | FormValues | Array<FormValues> | Array<string | number | boolean | Date | Blob | File | null | undefined | FormDataEntryValue> | { [key: string]: any };
}

export default function Manage() {
    const { year, criterias, yearCriteria, flash, errors } = usePage<PageProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Evaluations',
            href: '/ahps',
        },
        {
            title: `Criteria Management - ${year}`,
            href: `/year-criteria/manage/${year}`,
        },
    ];

    const [isEditing, setIsEditing] = useState(!!yearCriteria);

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

    const initialPCriterias: PairwiseCriteriaValue[] = (yearCriteria?.p_criterias as any) || yearCriteria?.pCriterias || [];

    const { data, setData, post, put, processing } = useForm<FormValues>({
        year: year,
        criterias: yearCriteria?.criteria_ids || [],
        pCriterias: initialPCriterias as PairwiseCriteriaValue[],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isEditing && yearCriteria?.id) {
            put(route('year-criteria.update', yearCriteria.id));
        } else {
            post(route('year-criteria.store'));
        }
    };

    useEffect(() => {
        const nextPCriterias: PairwiseCriteriaValue[] = (yearCriteria?.p_criterias as any) || yearCriteria?.pCriterias || [];
        setData('criterias', yearCriteria?.criteria_ids || []);
        setData('pCriterias', nextPCriterias);
    }, [setData, yearCriteria?.id]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Criteria Management - ${year}`} />
            <div className="w-10/12 p-4">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Criteria Management for {year}</h1>
                    <p className="text-muted-foreground">
                        {isEditing ? 'Edit the criteria and pairwise comparisons for this year.' : 'Setup criteria and pairwise comparisons for this year.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <input type="hidden" name="year" value={data.year} />

                    <div className="space-y-2">
                        <Label htmlFor="criteria select" className='text-base font-semibold'>
                            Select Criteria for {year}
                        </Label>
                        <p className="text-sm text-muted-foreground">
                            Choose the criteria that will be used for all AHP evaluations in {year}.
                        </p>
                        <Combobox
                            criterias={criterias}
                            value={data.criterias}
                            onChange={(val) => setData('criterias', val)}
                        />
                    </div>

                    {/* Thomas L. Saaty AHP reference */}
                    <div className="mt-4 p-3 rounded-md border">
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

                    {data.criterias.length > 1 && (
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold">Pairwise Criteria Comparison</h2>
                                <p className="text-sm text-muted-foreground">
                                    Compare each pair of criteria to establish their relative importance.
                                </p>
                            </div>

                            <Tabs defaultValue="criteria" className="w-full">
                                <TabsList>
                                    <TabsTrigger value="criteria">Criteria Comparison</TabsTrigger>
                                </TabsList>
                                <TabsContent value="criteria">
                                    <PairwiseCriteria
                                        criterias={criterias.filter(c => data.criterias.includes(c.id))}
                                        data={data}
                                        setData={setData}
                                    />
                                </TabsContent>
                            </Tabs>
                        </div>
                    )}

                    {data.criterias.length <= 1 && data.criterias.length > 0 && (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-yellow-800">
                                You need to select at least 2 criteria to perform pairwise comparisons.
                            </p>
                        </div>
                    )}

                    <div className="flex gap-4">
                        <Button disabled={processing || data.criterias.length < 2} type="submit">
                            {isEditing ? 'Update Criteria Setup' : 'Save Criteria Setup'}
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.history.back()}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
