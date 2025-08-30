// Employees/columns.tsx
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, MoreHorizontal } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from 'react';
import { DialogFooter, DialogContent, Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Employee {
    id: number;
    nip: string;
    name: string;
    level_id: number;
    user_id: number;
    department_id: number;
    entry_date: string;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface Department {
    id: number;
    name: string;
}

interface Level {
    id: number;
    name: string;
}

interface PageProps {
    permissions: {
        edit_employees: boolean;
        delete_employees: boolean;
        manage_employees: boolean;
    };
}

export const Columns = (levels: Level[], users: User[], depts: Department[]): ColumnDef<Employee>[] => {
    const { delete: destroy, processing } = useForm();
    const { props } = usePage<PageProps>();
    const permissions = props.permissions;

    const [open, setOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    const columns: ColumnDef<Employee>[] = [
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
        },
        {
            accessorKey: 'name',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
        },
        {
            accessorKey: 'user_id',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Email
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const employee = row.original;
                const user = users.find((u) => u.id === employee.user_id);
                return user?.email ?? employee.user_id;
            },
        },
        {
            accessorKey: 'level_id',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Level
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const employee = row.original;
                const level = levels.find((l) => l.id === employee.level_id);
                return level?.name ?? employee.level_id;
            },
        },
        {
            accessorKey: 'department_id',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Department
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const employee = row.original;
                const dept = depts.find((d) => d.id === employee.department_id);
                return dept?.name ?? employee.department_id;
            },
        },
        {
            accessorKey: 'phone',
            header: 'Phone'
        },
        {
            accessorKey: 'address',
            header: 'Address',
        },
        {
            accessorKey: 'entry_date',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Entry Date
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
        },
    ]
    if (permissions.manage_employees) {
        columns.push(
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => {
                    const employee = row.original;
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
                                    {permissions.edit_employees && (
                                        <Link disabled={processing} href={route('employees.edit', employee.id)}>
                                            <DropdownMenuItem>Edit Employee</DropdownMenuItem>
                                        </Link>
                                    )}
                                    {permissions.delete_employees && (
                                        <DropdownMenuItem disabled={processing}
                                            onClick={() => { setOpen(true); setSelectedEmployee(employee) }}
                                        >
                                            Delete Employee
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Delete Employee</DialogTitle>
                                    </DialogHeader>
                                    <div>
                                        Are you sure you want to delete employee <b>{selectedEmployee?.name}</b>?
                                    </div>
                                    <DialogFooter>
                                        <Button variant="secondary" onClick={() => setOpen(false)} disabled={processing}>
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={() => {
                                                destroy(route('employees.destroy', selectedEmployee?.id));
                                                setOpen(false);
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
