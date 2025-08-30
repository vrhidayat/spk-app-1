// Alternatives/Edit.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { Check, ChevronsUpDown, CircleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Alternative {
    id: number;
    employee_id: number;
}

interface Employee {
    id: number;
    name: string;
}

interface Props {
    alternative: Alternative;
    employees: Employee[];
    onSuccess: () => void;
}

export default function EditForm({ alternative, employees, onSuccess }: Props) {
    const { setData, put, processing, errors } = useForm({
        employee_id: alternative.employee_id,
    });

    const [openEdit, setOpenEdit] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    useEffect(() => {
        const currentEmp = employees.find((e) => e.id === Number(alternative.employee_id)) || null;
        setSelectedEmployee(currentEmp);
    }, [employees, alternative]);

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('alternatives.update', alternative.id), {
            onSuccess: () => { onSuccess(); },
            onError: (errors) => {
                console.log(errors);
            },
        });
    };

    return (
        <>
            <form onSubmit={handleUpdate} className="space-y-4">
                {/* {Object.keys(errors).length > 0 && (
                    <Alert>
                        <CircleAlert />
                        <AlertTitle>Errors!</AlertTitle>
                        <AlertDescription>
                            <ul>
                                {Object.entries(errors).map(([key, message]) => (
                                    <li key={key}>{message as string}</li>
                                ))}
                            </ul>
                        </AlertDescription>
                    </Alert>
                )} */}
                <DialogHeader>
                    <DialogTitle>Edit alternative</DialogTitle>
                    <DialogDescription>
                        Edit an alternative here. Click save when you&apos;re
                        done.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="grid gap-3">
                        <Label htmlFor="name">Employee</Label>
                        <Popover open={openEdit} onOpenChange={setOpenEdit}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openEdit}
                                    className={cn(
                                        'h-10 w-full justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors',
                                        'focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none',
                                        'disabled:cursor-not-allowed disabled:opacity-50',
                                    )}
                                >
                                    {selectedEmployee?.name ?? 'Select Employee...'}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="mt-1 w-full rounded-md border bg-popover p-0 text-popover-foreground shadow-md" align="start">
                                <Command>
                                    <CommandInput placeholder="Search Employee..." className="h-9 border-b px-3 text-sm" />
                                    <CommandList className="max-h-48 overflow-y-auto">
                                        <CommandEmpty className="p-3 text-muted-foreground">No Employee found.</CommandEmpty>
                                        <CommandGroup>
                                            {employees.map((employee) => (
                                                <CommandItem
                                                    key={employee.id}
                                                    onSelect={() => {
                                                        setSelectedEmployee(employee);
                                                        setData('employee_id', employee.id);
                                                        setOpenEdit(false);
                                                    }}
                                                    className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm hover:bg-accent"
                                                >
                                                    <span>
                                                        {employee.name}
                                                    </span>
                                                    <Check className={cn('h-4 w-4', selectedEmployee?.id === employee.id ? 'opacity-100' : 'opacity-0')} />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button disabled={processing} type="submit">Edit Alternative</Button>
                </DialogFooter>
            </form>
        </>
    );
}
