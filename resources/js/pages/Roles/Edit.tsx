import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface Props {
    role: Role;
}

export default function Edit({ role, permissions, rolePermissions }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: role.name || "",
        permissions: rolePermissions || [],
    });

    const handleCheckboxChange = (permission: string) => {
        if (data.permissions.includes(permission)) {
            setData('permissions', data.permissions.filter((p) => p !== permission));
        } else {
            setData('permissions', [...data.permissions, permission]);
        }
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('roles.update', role.id));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Edit a Role', href: `/roles/${role.id}/edit` }]}>
            <Head title="Update a Role" />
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
                        <Label htmlFor="role name" className='mb-2'>Name</Label>
                        <Input placeholder="Role name" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="role permissions" className='mb-2'>Permissions</Label>
                        <div className="columns-2 md:columns-3 space-y-2">
                            {permissions.map((permission: string) => (
                                <div className="flex items-center gap-2" key={permission}>
                                    <Checkbox
                                        id={`perm-${permission}`}
                                        checked={data.permissions.includes(permission)}
                                        onCheckedChange={() => handleCheckboxChange(permission)}
                                    />
                                    <Label htmlFor={`perm-${permission}`} className="text-sm">
                                        {permission}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <Button disabled={processing} type="submit">
                        Update Role
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
