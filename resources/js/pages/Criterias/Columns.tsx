// Users/Columns.tsx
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
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import EditForm from './Edit';

interface Criteria {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    permissions: {
        edit_criterias: boolean;
        delete_criterias: boolean;
        manage_criterias: boolean;
    };
}

export const Columns = (): ColumnDef<Criteria>[] => {
    const { delete: destroy, processing } = useForm();
    const { props } = usePage<PageProps>();
    const permissions = props.permissions;
    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [selectedCriteria, setSelectedCriteria] = useState<Criteria | null>(null);

    const columns: ColumnDef<Criteria>[] = [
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
        },]

    if (permissions.manage_criterias) {
        columns.push(
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => {
                    const criteria = row.original;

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
                                    {permissions.edit_criterias && (
                                        <DropdownMenuItem
                                            onSelect={() => setEditOpen(true)}
                                        >
                                            Edit Criteria
                                        </DropdownMenuItem>
                                    )}
                                    {/* <Link disabled={processing} href={route('criterias.edit', criteria.id)}>
                                    <DropdownMenuItem>Edit Criteria</DropdownMenuItem>
                                </Link> */}
                                    {permissions.delete_criterias && (
                                        <DropdownMenuItem disabled={processing}
                                            onClick={() => {
                                                setSelectedCriteria(criteria)
                                                setOpen(true)
                                            }}
                                        >
                                            Delete Criteria
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                                <DialogTrigger asChild>
                                    <span />
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <EditForm
                                        criteria={criteria}
                                        onSuccess={() => setEditOpen(false)}
                                    />
                                </DialogContent>
                            </Dialog>
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Delete Criteria</DialogTitle>
                                    </DialogHeader>
                                    <div>
                                        Are you sure you want to delete Criteria <b>{selectedCriteria?.name}</b>?
                                    </div>
                                    <DialogFooter>
                                        <Button variant="secondary" onClick={() => setOpen(false)} disabled={processing}>
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={() => {
                                                if (selectedCriteria) {
                                                    destroy(route('criterias.destroy', selectedCriteria.id));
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
