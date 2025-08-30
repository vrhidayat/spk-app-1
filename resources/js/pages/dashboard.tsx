import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMemo, useState } from 'react';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { PieChart, Pie, Label as RechartsLabel, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface Criteria { id: number; name: string }
interface YearPairwiseCriteria { id: number; year_criteria_id: number; criteria_a_id: number; criteria_b_id: number; value: number }
interface YearCriteria { id: number; year: number; criteria_ids: number[]; p_criterias?: YearPairwiseCriteria[] }

interface PageProps {
    totals: {
        users: number;
        levels: number;
        departments: number;
        employees: number;
    };
    criterias: Criteria[];
    yearCriterias: YearCriteria[];
    summaryTrends: Array<{ year: number; employee_id: number; employee_name: string; total_score: number }>;
    roles: string[];
}

export default function Dashboard() {
    const { totals, criterias, yearCriterias, summaryTrends, roles } = usePage().props as unknown as PageProps;

    const availableYears = useMemo(() => {
        return [...new Set(yearCriterias?.map((yc) => yc.year) || [])].sort((a, b) => b - a);
    }, [yearCriterias]);

    const defaultYear = useMemo(() => availableYears[0] ?? new Date().getFullYear(), [availableYears]);
    const [selectedYear, setSelectedYear] = useState<string>(String(defaultYear));

    const currentYearCriteria = useMemo<YearCriteria | null>(() => {
        const yearNumber = Number(selectedYear);
        return yearCriterias?.find((yc) => yc.year === yearNumber) || null;
    }, [yearCriterias, selectedYear]);

    const projectCriterias = useMemo(() => {
        if (!currentYearCriteria) return [] as Criteria[];
        return criterias.filter((c) => currentYearCriteria.criteria_ids.includes(c.id));
    }, [criterias, currentYearCriteria]);

    const criteriaWeights = useMemo(() => {
        if (!currentYearCriteria || projectCriterias.length === 0) return [] as number[];

        const size = projectCriterias.length;
        const matrix: number[][] = Array.from({ length: size }, () => Array(size).fill(1));
        const yearPairwiseCriterias = currentYearCriteria.p_criterias || [];

        const directMap = new Map<string, number>();
        yearPairwiseCriterias.forEach((p) => {
            directMap.set(`${p.criteria_a_id}->${p.criteria_b_id}`, Number(p.value) || 1);
        });

        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (i === j) { matrix[i][j] = 1; continue; }
                const a = projectCriterias[i].id;
                const b = projectCriterias[j].id;
                const direct = directMap.get(`${a}->${b}`);
                const reverse = directMap.get(`${b}->${a}`);
                if (direct !== undefined) {
                    matrix[i][j] = direct;
                } else if (reverse !== undefined && reverse !== 0) {
                    matrix[i][j] = 1 / reverse;
                } else {
                    matrix[i][j] = 1;
                }
            }
        }

        const colSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
        return matrix.map((row) => row.reduce((sum, val, j) => sum + val / colSums[j], 0) / size);
    }, [currentYearCriteria, projectCriterias]);

    const totalWeight = useMemo(() => criteriaWeights.reduce((s, w) => s + w, 0), [criteriaWeights]);

    const criteriaChartData = useMemo(() => {
        return projectCriterias.map((criteria, index) => ({
            criteria: criteria.name,
            weight: criteriaWeights[index] || 0,
            fill: `var(--chart-${(index % 5) + 1})`,
        }));
    }, [projectCriterias, criteriaWeights]);

    const criteriaChartConfig = useMemo(() => {
        const config: ChartConfig = { weight: { label: 'Weight' } };
        projectCriterias.forEach((criteria, index) => {
            config[criteria.name.toLowerCase().replace(/\s+/g, '_')] = {
                label: criteria.name,
                color: `var(--chart-${(index % 5) + 1})`,
            } as any;
        });
        return config;
    }, [projectCriterias]);

    // Build line chart data: pick top 5 employees by latest year's total_score, pivot by employee
    const lineChart = useMemo(() => {
        const rows = summaryTrends || [];
        if (rows.length === 0) return { data: [] as any[], employees: [] as { id: number; name: string }[] };

        const years = [...new Set(rows.map(r => r.year))].sort((a, b) => a - b);
        const latestYear = Math.max(...years);
        const totalsLatest = rows.filter(r => r.year === latestYear);
        const topEmployees = totalsLatest
            .sort((a, b) => b.total_score - a.total_score)
            .slice(0, 5)
            .map(r => ({ id: r.employee_id, name: r.employee_name }));

        const byYear: Record<number, any> = {};
        years.forEach(y => { byYear[y] = { year: String(y) }; });
        rows.forEach(r => {
            if (topEmployees.find(te => te.id === r.employee_id)) {
                byYear[r.year][`emp_${r.employee_id}`] = Number(r.total_score || 0);
            }
        });

        const data = years.map(y => byYear[y]);
        const employees = topEmployees;
        return { data, employees };
    }, [summaryTrends]);

    const lineChartConfig = useMemo(() => {
        const config: ChartConfig = {};
        lineChart.employees.forEach((emp, idx) => {
            config[`emp_${emp.id}`] = {
                label: emp.name,
                color: `var(--chart-${(idx % 5) + 1})`,
            } as any;
        });
        return config;
    }, [lineChart.employees]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 overflow-x-auto">
                {!roles.includes("Employee") && (
                    <div className="grid auto-rows-min gap-4 md:grid-cols-4">
                        <div className="relative aspect-video overflow-hidden rounded-xl">
                            <Card className="w-full max-w-sm  dark:bg-white  dark:text-neutral-900">
                                <CardHeader>
                                    <CardTitle>Users</CardTitle>
                                    <Separator className='my-2' />
                                    <CardDescription className='text-3xl font-bold  dark:text-black'>
                                        {totals.users}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </div>
                        <div className="relative aspect-video overflow-hidden rounded-xl">
                            <Card className="w-full max-w-sm  dark:bg-white  dark:text-neutral-900">
                                <CardHeader>
                                    <CardTitle>Levels</CardTitle>
                                    <Separator className='my-2' />
                                    <CardDescription className='text-3xl font-bold  dark:text-black'>
                                        {totals.levels}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </div>
                        <div className="relative aspect-video overflow-hidden rounded-xl">
                            <Card className="w-full max-w-sm  dark:bg-white  dark:text-neutral-900">
                                <CardHeader>
                                    <CardTitle>Departments</CardTitle>
                                    <Separator className='my-2' />
                                    <CardDescription className='text-3xl font-bold  dark:text-black'>
                                        {totals.departments}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </div>
                        <div className="relative aspect-video overflow-hidden rounded-xl">
                            <Card className="w-full max-w-sm  dark:bg-white  dark:text-neutral-900">
                                <CardHeader>
                                    <CardTitle>Employees</CardTitle>
                                    <Separator className='my-2' />
                                    <CardDescription className='text-3xl font-bold  dark:text-black'>
                                        {totals.employees}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </div>
                    </div>
                )}
                <div className="relative z-10 grid gap-4 md:grid-cols-4">
                    <Card className="md:col-span-1">
                        <CardHeader>
                            <CardTitle>Distribusi Bobot Kriteria</CardTitle>
                            <CardDescription>
                                {currentYearCriteria ? `AHP Priority Vector (${currentYearCriteria.year})` : 'Tidak ada data'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Select value={selectedYear} onValueChange={setSelectedYear}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih tahun" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableYears.map((year) => (
                                        <SelectItem key={year} value={String(year)}>
                                            {year}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {currentYearCriteria && projectCriterias.length > 0 ? (
                                <ChartContainer config={criteriaChartConfig} className="mx-auto aspect-square max-h-[300px]">
                                    <PieChart>
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                        <Pie data={criteriaChartData} dataKey="weight" nameKey="criteria" innerRadius={60} strokeWidth={5}>
                                            <RechartsLabel
                                                content={({ viewBox }) => {
                                                    if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                                                        return (
                                                            <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                                                                <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-2xl font-bold">
                                                                    {totalWeight.toFixed(3)}
                                                                </tspan>
                                                                <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className="fill-muted-foreground text-sm">
                                                                    Total Weight
                                                                </tspan>
                                                            </text>
                                                        );
                                                    }
                                                    return null;
                                                }}
                                            />
                                        </Pie>
                                    </PieChart>
                                </ChartContainer>
                            ) : (
                                <div className="text-center text-muted-foreground py-12">Belum ada data kriteria untuk tahun ini</div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="md:col-span-3">
                        <CardHeader>
                            <CardTitle>Skor Total Karyawan</CardTitle>
                            <CardDescription>Top 5 karyawan berdasarkan skor tahun terakhir</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {lineChart.data.length > 0 ? (
                                <ChartContainer config={lineChartConfig} className="w-full h-[320px]">
                                    <LineChart data={lineChart.data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="year" />
                                        <YAxis />
                                        <Legend />
                                        <ChartTooltip content={<ChartTooltipContent />} />
                                        {lineChart.employees.map((emp, idx) => (
                                            <Line
                                                key={emp.id}
                                                type="monotone"
                                                dataKey={`emp_${emp.id}`}
                                                name={emp.name}
                                                stroke={`var(--chart-${(idx % 5) + 1})`}
                                                strokeWidth={2}
                                                dot={false}
                                            />
                                        ))}
                                    </LineChart>
                                </ChartContainer>
                            ) : (
                                <div className="text-center text-muted-foreground py-8">Belum ada data tren skor</div>
                            )}
                        </CardContent>
                    </Card>

                </div>
            </div>
        </AppLayout>
    );
}
