import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Check, ChevronsUpDown, CircleAlert, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Create New User',
        href: '/users/create',
    },
];

interface Role {
    id: number;
    name: string;
}

interface PageProps {
    roles: Role[];
}

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        password: '',
        email: '',
        role_id: null as number | null,
    });

    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { roles } = usePage().props as PageProps;

    const [open, setOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
	const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('users.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create New User" />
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
                        <Label htmlFor="user name" className='mb-2'>Username</Label>
                        <Input placeholder="Username" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="user email" className='mb-2'>Email</Label>
                        <Input placeholder="example@example.com" value={data.email} onChange={(e) => setData('email', e.target.value)}></Input>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="role" className='mb-2'>Role</Label>
                        <Popover open={open} onOpenChange={setOpen}>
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
                                    {selectedRole?.name ?? 'Select Role...'}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="mt-1 w-full rounded-md border bg-popover p-0 text-popover-foreground shadow-md" align="start">
                                <Command>
                                    <CommandInput placeholder="Search Role..." className="h-9 border-b px-3 text-sm" />
                                    <CommandList className="max-h-48 overflow-y-auto">
                                        <CommandEmpty className="p-3 text-muted-foreground">No Role found.</CommandEmpty>
                                        <CommandGroup>
                                            {roles.map((role) => (
                                                <CommandItem
                                                    key={role.id}
                                                    onSelect={() => {
                                                        setSelectedRole(role);
                                                        setData('role_id', role.id);
                                                        setOpen(false);
                                                    }}
                                                    className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm hover:bg-accent"
                                                >
                                                    <span>
                                                        {role.name}
                                                    </span>
                                                    <Check className={cn('h-4 w-4', selectedRole?.id === role.id ? 'opacity-100' : 'opacity-0')} />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
					<div className="gap-1.5">
						<Label htmlFor="password" className='mb-2'>Password</Label>
						<div className="relative">
							<Input
								id="password"
								type={showPassword ? 'text' : 'password'}
								placeholder="Password"
								value={data.password}
								onChange={(e) => setData('password', e.target.value)}
							/>
							<button
								type="button"
								className="absolute inset-y-0 right-3 flex items-center text-muted-foreground"
								onClick={() => setShowPassword((v) => !v)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
							>
								{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
							</button>
						</div>
					</div>
                    <Button disabled={processing} type="submit">
                        Add User
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
