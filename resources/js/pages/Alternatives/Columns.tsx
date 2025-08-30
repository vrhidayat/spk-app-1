// Alternatives/Columns.tsx
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useForm, usePage } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, MoreHorizontal } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import EditForm from './Edit';

interface Alternative {
    id: number;
    employee_id: number;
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

interface Department {
    id: number;
    name: string;
}

interface PageProps {
    permissions: {
        edit_alternatives: boolean;
        delete_alternatives: boolean;
        manage_alternatives: boolean;
    };
}

export const Columns = (employees: Employee[], departments: Department[]): ColumnDef<Alternative>[] => {
    const { delete: destroy, processing } = useForm();
    const { props } = usePage<PageProps>();
    const permissions = props.permissions;

    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [selectedAlternative, setSelectedAlternative] = useState<Alternative | null>(null);

    const columns: ColumnDef<Alternative>[] = [
        {
            accessorKey: "id",
            id: "select",
            header: ({ table }) => (
                <div className="flex items-center">
                    <Checkbox
                        checked={
                            table.getIsAllPageRowsSelected() ||
                            (table.getIsSomePageRowsSelected() && "indeterminate")
                        }
                        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                        aria-label="Select all"
                    />
                    {/* <Button
                        variant="ghost"
                        className="ml-2"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        <ArrowUpDown className="h-4 w-4" />
                    </Button> */}
                </div>
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: true,
            enableHiding: false,
        },
        {
            accessorKey: 'nip',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        NIP
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const alternative = row.original;
                const employee = employees.find((e) => e.id === Number(alternative.employee_id));
                return employee?.nip ?? 'N/A';
            },
        },
        {
            accessorKey: 'employee_id',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const alternative = row.original;
                const employee = employees.find((e) => e.id === Number(alternative.employee_id));
                return employee?.name ?? `N/A`;
            },
        },
        {
            accessorKey: 'department',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Department
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const alternative = row.original;
                const employee = employees.find((e) => e.id === Number(alternative.employee_id));
                if (!employee) return 'Employee not found';
                const department = departments.find((d) => d.id === Number(employee.department_id));
                return department?.name ?? `department (${employee.department_id}) not found`;
            },
        },
    ]
    if (permissions.manage_alternatives) {
        columns.push(
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => {
                    const alternative = row.original;

                    return (
                        <>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <span className="sr-only">Open menu</span>
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {permissions.edit_alternatives && (
                                        <DropdownMenuItem
                                            onSelect={() => { setEditOpen(true); setSelectedAlternative(alternative) }}
                                        >
                                            Edit Alternative
                                        </DropdownMenuItem>
                                    )}
                                    {/* <Link disabled={processing} href={route('alternatives.edit', alternative.id)}>
                                    <DropdownMenuItem>Edit Alternative</DropdownMenuItem>
                                </Link> */}
                                    {permissions.delete_alternatives && (
                                        <DropdownMenuItem disabled={processing}
                                            onClick={() => {
                                                setSelectedAlternative(alternative)
                                                setOpen(true)
                                            }}
                                        >
                                            Delete Alternative
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                                {/* <DialogTrigger asChild>
                                <span />
                            </DialogTrigger> */}
                                <DialogContent className="sm:max-w-[425px]">
                                    {selectedAlternative && (
                                        <EditForm
                                            alternative={selectedAlternative}
                                            employees={employees}
                                            onSuccess={() => setEditOpen(false)}
                                        />
                                    )}
                                </DialogContent>
                            </Dialog>
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Delete Alternative</DialogTitle>
                                    </DialogHeader>
                                    <div>
                                        Are you sure you want to delete Alternative <b>{selectedAlternative?.employee_id}</b>?
                                    </div>
                                    <DialogFooter>
                                        <Button variant="secondary" onClick={() => setOpen(false)} disabled={processing}>
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={() => {
                                                if (selectedAlternative) {
                                                    destroy(route('alternatives.destroy', selectedAlternative.id));
                                                } setOpen(false);
                                            }}
                                            disabled={processing}
                                        >
                                            Delete
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </>
                    );
                },
            },)
    }

    return columns;
};
