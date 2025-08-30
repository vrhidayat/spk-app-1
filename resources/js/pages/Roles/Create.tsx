// Roles/Create.tsx
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Create New Role',
        href: '/roles/create',
    },
];

export default function Create({ permissions }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        permissions: [] as string[],
    });

    const handleCheckboxChange = (permission: string) => {
        if (data.permissions.includes(permission)) {
            setData('permissions', data.permissions.filter((p) => p !== permission));
        } else {
            setData('permissions', [...data.permissions, permission]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('roles.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create New Role" />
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
                        <Label htmlFor="role name" className='mb-2'>Name</Label>
                        <Input required placeholder="Role name" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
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
                        Add Role
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
