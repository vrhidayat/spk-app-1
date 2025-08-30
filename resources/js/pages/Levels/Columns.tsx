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
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';

interface Level {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    permissions: {
        edit_levels: boolean;
        delete_levels: boolean;
        manage_levels: boolean;
    };
}

export const Columns = (): ColumnDef<Level>[] => {
    const { delete: destroy, processing } = useForm();
    const { props } = usePage<PageProps>();
    const permissions = props.permissions;

    const [open, setOpen] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);

    const columns: ColumnDef<Level>[] = [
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
            accessorKey: 'code',
            header: ({ column }) => {
                return (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                        Code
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
    ];
    if (permissions.manage_levels) {
        columns.push(
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => {
                    const level = row.original;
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
                                    {permissions.edit_levels && (
                                        <Link disabled={processing} href={route('levels.edit', level.id)}>
                                            <DropdownMenuItem>Edit Level</DropdownMenuItem>
                                        </Link>
                                    )}
                                    {permissions.delete_levels && (
                                        <DropdownMenuItem disabled={processing}
                                            onClick={() => { setOpen(true); setSelectedLevel(level) }}
                                        >
                                            Delete Level
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Delete Level</DialogTitle>
                                    </DialogHeader>
                                    <div>
                                        Are you sure you want to delete level <b>{selectedLevel?.name}</b>?
                                    </div>
                                    <DialogFooter>
                                        <Button variant="secondary" onClick={() => setOpen(false)} disabled={processing}>
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={() => {
                                                destroy(route('levels.destroy', selectedLevel?.id));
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
