// Alternatives/Create.tsx
import { Button } from '@/components/ui/button';
import { DialogFooter, DialogContent, DialogClose, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
// import { type BreadcrumbItem } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { PopoverContent, Popover, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandList, CommandGroup, CommandItem, CommandEmpty, CommandInput } from '@/components/ui/command';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// const breadcrumbs: BreadcrumbItem[] = [
//     {
//         title: 'Create New Alternative',
//         href: '/alternatives/create',
//     },
// ];

interface Employee {
    id: number;
    name: string;
    level_id: number;
}

interface PageProps {
    employees: Employee[];
}

export default function CreateForm({ onSuccess, isOpen }: { onSuccess: () => void; isOpen: boolean }) {
    const { setData, post, processing, errors } = useForm({
        employee_id: '',
    });

    useEffect(() => {
        if (!isOpen) {
            setData('employee_id', '');
            setSelectedEmployee(null);
        }
    }, [isOpen]);

    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { employees } = usePage().props as PageProps;
    const filteredEmployees = employees.filter(employee => employee.level_id !== null && employee.level_id <= 4);

    const [popoverOpen, setPopoverOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('alternatives.store'), {
            onSuccess: () => {
                onSuccess();
                setData('employee_id', '');
                setSelectedEmployee(null);
            }
        });
    };

    // console.log(filteredEmployees);


    return (
        <>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create alternative</DialogTitle>
                    <DialogDescription>
                        Create new alternative here. Click save when you&apos;re
                        done.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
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
                    <div className="grid gap-4">
                        <div className="grid gap-3">
                            <Label htmlFor="name">Employee</Label>
                            {/* <Input id="name" name="name" required placeholder="Enter alternative name" value={data.name} onChange={(e) => setData('name', e.target.value)} /> */}
                            <Popover open={popoverOpen} onOpenChange={setPopoverOpen} modal={false}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={popoverOpen}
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
                                                {filteredEmployees.map((employee) => (
                                                    <CommandItem
                                                        key={employee.id}
                                                        onSelect={() => {
                                                            setSelectedEmployee(employee);
                                                            setData('employee_id', employee.id.toString());
                                                            setPopoverOpen(false);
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
                        <Button disabled={processing} type="submit">Add Alternative</Button>
                    </DialogFooter>
                </form>
            </DialogContent >
        </>
    );
}
