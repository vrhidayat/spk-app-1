import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';

interface Level {
    id: number;
    code: string;
    name: string;
    // description: string;
}

interface Props {
    level: Level;
}

export default function Edit({ level }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        code: level.code,
        name: level.name,
        // description: level.description,
    });

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('levels.update', level.id));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Edit a Level', href: `/levels/${level.id}/edit` }]}>
            <Head title="Update a Level" />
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
                        <Label htmlFor="level code" className='mb-2'>Code</Label>
                        <Input placeholder="Code" value={data.code} onChange={(e) => setData('code', e.target.value.toUpperCase())} style={{ textTransform: 'uppercase' }}></Input>
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="level name" className='mb-2'>Name</Label>
                        <Input placeholder="Level name" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
                    </div>
                    {/* <div className="gap-1.5">
                        <Label htmlFor="level description">Description</Label>
                        <Input
                            placeholder="Level description"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                    </div> */}
                    <Button disabled={processing} type="submit">
                        Update Level
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
