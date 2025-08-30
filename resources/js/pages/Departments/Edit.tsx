import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';

interface Department {
    id: number;
    name: string;
    description: string;
}

interface Props {
    department: Department;
}

export default function Edit({ department }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: department.name,
        description: department.description,
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('departments.update', department.id));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Edit a Department', href: `/departments/${department.id}/edit` }]}>
            <Head title="Update a Department" />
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
                        <Label htmlFor="department name" className='mb-2'>Name</Label>
                        <Input placeholder="Department name" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="department description" className='mb-2'>Description</Label>
                        <Input
                            placeholder="Department description"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                    </div>
                    <Button disabled={processing} type="submit">
                        Update Department
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
