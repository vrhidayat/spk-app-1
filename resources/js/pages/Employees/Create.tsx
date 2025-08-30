import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Check, ChevronDownIcon, ChevronsUpDown, CircleAlert } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Create New Employee',
        href: '/employees/create',
    },
];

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
    email: string;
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
    employees: Employee[];
    users: User[];
    depts: Department[];
    levels: Level[];
}

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        nip: '',
        department_id: null as number | null,
        user_id: null as number | null,
        level_id: null as number | null,
        phone: '',
        address: '',
        entry_date: '',
    });

    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { levels, users, depts } = usePage().props as PageProps;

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('employees.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create New Employee" />
            <div className="w-8/12 p-4">
                <form onSubmit={handleSubmit} className="space-y-4">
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
                        <Label htmlFor="department" className='mb-2'>Department</Label>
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
                        Add Employee
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
