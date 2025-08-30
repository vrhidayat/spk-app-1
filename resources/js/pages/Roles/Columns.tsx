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
import { ArrowUpDown, BadgeCheckIcon, MoreHorizontal } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

interface Permission {
    id: number
    name: string
}

interface Role {
    id: number
    name: string
    permissions: Permission[]
}

interface PageProps {
    permissions: {
        edit_roles: boolean;
        delete_roles: boolean;
        manage_roles: boolean;
    };
}

export const Columns = (): ColumnDef<Role>[] => {
    const { delete: destroy, processing } = useForm();
    const { props } = usePage<PageProps>();
    const permissions = props.permissions;

    const [open, setOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);

    const columns: ColumnDef<Role>[] = [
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
            id: 'permissions',
            header: 'Permissions',
            cell: ({ row }) => {
                const perms = row.original.permissions;

                if (!perms || perms.length === 0) {
                    return <span className="text-sm text-muted-foreground">—</span>;
                }

                return (
                    <Badge variant="secondary" className="bg-blue-500 text-white dark:bg-blue-600">
                        <BadgeCheckIcon />
                        {perms.length}
                    </Badge>
                );
            },
        },]

    if (permissions.manage_roles) {
        columns.push(
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => {
                    const role = row.original;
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
                                    {permissions.edit_roles && (
                                        <Link disabled={processing} href={route('roles.edit', role.id)}>
                                            <DropdownMenuItem>Edit Role</DropdownMenuItem>
                                        </Link>
                                    )}
                                    {permissions.delete_roles && (
                                        <DropdownMenuItem disabled={processing}
                                            onClick={() => { setOpen(true); setSelectedRole(role) }}
                                        >
                                            Delete Role
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Delete Role</DialogTitle>
                                    </DialogHeader>
                                    <div>
                                        Are you sure you want to delete role <b>{selectedRole?.name}</b>?
                                    </div>
                                    <DialogFooter>
                                        <Button variant="secondary" onClick={() => setOpen(false)} disabled={processing}>
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={() => {
                                                destroy(route('roles.destroy', selectedRole?.id));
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
            },
        )
    }


    return columns;
};
