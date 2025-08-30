// Users/columns.tsx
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
import { Badge } from '@/components/ui/badge';

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    roles: Role[];
}

interface PageProps {
    permissions: {
        edit_users: boolean;
        delete_users: boolean;
        manage_users: boolean;
    };
}

export const Columns = (): ColumnDef<User>[] => {
    const { delete: destroy, processing } = useForm();
    const { props } = usePage<PageProps>();
    const permissions = props.permissions;

    const [open, setOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const columns: ColumnDef<User>[] = [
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
            accessorKey: 'email',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Email
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
        },
        {
            id: 'role',
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Role <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const user = row.original;
                const userRoles = user.roles || [];

                if (userRoles.length === 0) {
                    return <span>—</span>;
                }

                return (
                    <div className="flex flex-wrap gap-1">
                        {userRoles.map((role: Role) => (
                            <Badge
                                key={role.id}
                                variant="default"
                            >
                                {role.name}
                            </Badge>
                        ))}
                    </div>
                );
            },
        },
    ];

    if (permissions.manage_users) {
        columns.push({
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const user = row.original;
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

                                {permissions.edit_users && (
                                    <Link disabled={processing} href={route('users.edit', user.id)}>
                                        <DropdownMenuItem>Edit User</DropdownMenuItem>
                                    </Link>
                                )}

                                {permissions.delete_users && (
                                    <DropdownMenuItem
                                        disabled={processing}
                                        onClick={() => { setOpen(true); setSelectedUser(user) }}
                                    >
                                        Delete User
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Delete User</DialogTitle>
                                </DialogHeader>
                                <div>
                                    Are you sure you want to delete user <b>{selectedUser?.name}</b>?
                                </div>
                                <DialogFooter>
                                    <Button variant="secondary" onClick={() => setOpen(false)} disabled={processing}>
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={() => {
                                            if (selectedUser) {
                                                destroy(route('users.destroy', selectedUser.id));
                                                setOpen(false);
                                            }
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
        });
    }

    return columns;
};
