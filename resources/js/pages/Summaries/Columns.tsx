// Summaries/Columns.tsx
import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUp, DollarSign, XCircle } from 'lucide-react';

export interface AggregatedResult {
    employee_id: number;
    name: string;
    nip: string;
    department_name: string;
    average_score: number;
    rank: number;
    grade: 'A+' | 'A' | 'B' | 'C';
    supervisors: string;
    decision: 'promotion' | 'special_increment' | 'no_change';
}

interface SummaryDecision {
    id: number;
    year: number;
    decision: string;
    employee_id: number;
}

export const Columns = (
    _onAction?: (employeeId: number, action: 'promotion' | 'special_increment' | 'no_change') => void,
    _getDecision?: (employeeId: number) => 'promotion' | 'special_increment' | 'no_change' | undefined,
    _summaryDecisions: SummaryDecision[] = [],
    _selectedYear?: number
): ColumnDef<AggregatedResult>[] => [
        {
            accessorKey: 'rank',
            header: 'Rank',
            cell: ({ row }) => (
                <div className="flex justify-center w-full">{row.original.rank}</div>
            ),
        },
        {
            accessorKey: 'name',
            header: 'Name',
            cell: ({ row }) => row.original.name,
        },
        {
            accessorKey: 'nip',
            header: 'NIP',
            cell: ({ row }) => row.original.nip || '—',
        },
        {
            accessorKey: 'department_name',
            header: 'Department',
            cell: ({ row }) => row.original.department_name || 'Unknown',
        },
        {
            accessorKey: 'average_score',
            header: 'Avg. Score',
            cell: ({ row }) => row.original.average_score.toFixed(3),
        },
        {
            accessorKey: 'grade',
            header: 'Grade',
            cell: ({ row }) => {
                const g = row.original.grade;
                const variant =
                    g === 'A+' ? 'default' :
                        g === 'A' ? 'default' :
                            g === 'B' ? 'secondary' :
                                'destructive';

                const customClass =
                    g === 'A+' ? 'bg-green-600 text-white dark:bg-green-600' :
                        g === 'A' ? 'bg-blue-500 text-white dark:bg-blue-500' : '';

                return (
                    <Badge variant={variant} className={customClass}>
                        {g}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'supervisors',
            header: 'Supervisors',
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {row.original.supervisors}
                </span>
            ),
        },
        {
            id: 'actions',
            header: 'Decision',
            cell: ({ row }) => {
                const decision = row.original.decision;

                if (decision === 'promotion') {
                    return (
                        <div className="flex items-center gap-2 text-green-600">
                            <ArrowUp className="h-4 w-4" />
                            Promotion
                        </div>
                    );
                }

                if (decision === 'special_increment') {
                    return (
                        <div className="flex items-center gap-2 text-blue-600">
                            <DollarSign className="h-4 w-4" />
                            Special Increment
                        </div>
                    );
                }

                return (
                    <div className="flex items-center gap-2 text-gray-500">
                        <XCircle className="h-4 w-4" />
                        No Change
                    </div>
                );
            },
            enableSorting: false,
        },
    ];
