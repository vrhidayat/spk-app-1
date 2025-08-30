// Employees/Edit.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, useForm, } from '@inertiajs/react';
import { Check, ChevronDownIcon, ChevronsUpDown, CircleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';

interface Employee {
    id: number;
    nip: string;
    name: string;
    level_id: number | null;
    user_id: number | null;
    department_id: number | null;
    phone: string;
    address: string;
    entry_date?: string;
}

interface User {
    id: number;
    name: string;
}

interface Department {
    id: number;
    name: string;
}

interface Level {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    employee: Employee;
    users: User[];
    depts: Department[];
    levels: Level[];
}

export default function Edit({ employee, users, depts, levels }: PageProps) {
    const { data, setData, put, processing, errors } = useForm({
        nip: employee.nip,
        name: employee.name,
        department_id: employee.department_id,
        user_id: employee.user_id,
        level_id: employee.level_id,
        phone: employee.phone,
        address: employee.address,
        entry_date: employee.entry_date,
    });

    console.log(data);


    const [date, setDate] = useState<Date | undefined>(
        data.entry_date ? new Date(data.entry_date) : undefined
    );
    const [dateOpen, setDateOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const [levelOpen, setLevelOpen] = useState(false);
    const [deptOpen, setDeptOpen] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [selectedDept, setSelectedDept] = useState<Department | null>(null);

    useEffect(() => {
        const currentLevel = levels.find((l) => l.id === employee.level_id) || null;
        setSelectedLevel(currentLevel);
        const currentUser = users.find((u) => u.id === employee.user_id) || null;
        setSelectedUser(currentUser);
        const currentDept = depts.find((d) => d.id === employee.department_id) || null;
        setSelectedDept(currentDept);
    }, [employee, levels, users, depts]);


    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('employees.update', employee.id));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Edit an Employee', href: `/employees/${employee.id}/edit` }]}>
            <Head title="Update an Employee" />
            <div className="w-8/12 p-4">
                <form onSubmit={handleUpdate} className="space-y-4">
                    {/* Display error */}
                    {Object.keys(errors).length > 0 && (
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
                    )}
                    <div className="gap-1.5">
                        <Label htmlFor="nip" className='mb-2'>NIP</Label>
                        <Input placeholder="NIP" value={data.nip} onChange={(e) => setData('nip', e.target.value)}></Input>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="user_id" className='mb-2'>User</Label>
                        <Popover open={userOpen} onOpenChange={setUserOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={open}
                                    className={cn(
                                        'h-10 w-full justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors',
                                        'focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none',
                                        'disabled:cursor-not-allowed disabled:opacity-50',
                                    )}
                                >
                                    {selectedUser?.name ?? 'Select User...'}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="mt-1 w-full rounded-md border bg-popover p-0 text-popover-foreground shadow-md" align="start">
                                <Command>
                                    <CommandInput placeholder="Search level..." className="h-9 border-b px-3 text-sm" />
                                    <CommandList className="max-h-48 overflow-y-auto">
                                        <CommandEmpty className="p-3 text-muted-foreground">No user found.</CommandEmpty>
                                        <CommandGroup>
                                            {users.map((user) => (
                                                <CommandItem
                                                    key={user.id}
                                                    onSelect={() => {
                                                        setSelectedUser(user);
                                                        setData('user_id', user.id);
                                                        setUserOpen(false);
                                                    }}
                                                    className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm hover:bg-accent"
                                                >
                                                    <span>
                                                        {user.name}
                                                    </span>
                                                    <Check className={cn('h-4 w-4', selectedUser?.id === user.id ? 'opacity-100' : 'opacity-0')} />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="employee name" className='mb-2'>Name</Label>
                        <Input placeholder="Employee Name" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="level" className='mb-2'>Level</Label>
                        <Popover open={levelOpen} onOpenChange={setLevelOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={open}
                                    className={cn(
                                        'h-10 w-full justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors',
                                        'focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none',
                                        'disabled:cursor-not-allowed disabled:opacity-50',
                                    )}
                                >
                                    {selectedLevel?.name ?? 'Select Level...'}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="mt-1 w-full rounded-md border bg-popover p-0 text-popover-foreground shadow-md" align="start">
                                <Command>
                                    <CommandInput placeholder="Search level..." className="h-9 border-b px-3 text-sm" />
                                    <CommandList className="max-h-48 overflow-y-auto">
                                        <CommandEmpty className="p-3 text-muted-foreground">No level found.</CommandEmpty>
                                        <CommandGroup>
                                            {levels.map((level) => (
                                                <CommandItem
                                                    key={level.id}
                                                    onSelect={() => {
                                                        setSelectedLevel(level);
                                                        setData('level_id', level.id);
                                                        setLevelOpen(false);
                                                    }}
                                                    className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm hover:bg-accent"
                                                >
                                                    <span>
                                                        {level.code} | {level.name}
                                                    </span>
                                                    <Check className={cn('h-4 w-4', selectedLevel?.id === level.id ? 'opacity-100' : 'opacity-0')} />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="department_id" className='mb-2'>Department</Label>
                        <Popover open={deptOpen} onOpenChange={setDeptOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={open}
                                    className={cn(
                                        'h-10 w-full justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors',
                                        'focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none',
                                        'disabled:cursor-not-allowed disabled:opacity-50',
                                    )}
                                >
                                    {selectedDept?.name ?? 'Select Department...'}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="mt-1 w-full rounded-md border bg-popover p-0 text-popover-foreground shadow-md" align="start">
                                <Command>
                                    <CommandInput placeholder="Search Department..." className="h-9 border-b px-3 text-sm" />
                                    <CommandList className="max-h-48 overflow-y-auto">
                                        <CommandEmpty className="p-3 text-muted-foreground">No department found.</CommandEmpty>
                                        <CommandGroup>
                                            {depts.map((dept) => (
                                                <CommandItem
                                                    key={dept.id}
                                                    onSelect={() => {
                                                        setSelectedDept(dept);
                                                        setData('department_id', dept.id);
                                                        setDeptOpen(false);
                                                    }}
                                                    className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm hover:bg-accent"
                                                >
                                                    <span>
                                                        {dept.name}
                                                    </span>
                                                    <Check className={cn('h-4 w-4', selectedDept?.id === dept.id ? 'opacity-100' : 'opacity-0')} />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="phone" className='mb-2'>Phone</Label>
                        <Input
                            placeholder="Phone"
                            type="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value.replace(/[^0-9]/g, ''))}
                        />
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="address" className='mb-2'>Address</Label>
                        <Textarea placeholder="Address" value={data.address} onChange={(e) => setData('address', e.target.value)}></Textarea>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="entry_date" className='mb-2'>Entry Date</Label>
                        <Popover open={dateOpen} onOpenChange={setDateOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    id="entry_date"
                                    className="w-full justify-between font-normal"
                                >
                                    {date ? date.toLocaleDateString() : "Select date"}
                                    <ChevronDownIcon />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    captionLayout="dropdown"
                                    onSelect={(date) => {
                                        setDate(date ?? undefined)
                                        setData('entry_date', date ? date.toISOString().split('T')[0] : '');
                                        setDateOpen(false)
                                    }}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <Button disabled={processing} type="submit">
                        Update Employee
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
