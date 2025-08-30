import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Create New Level',
        href: '/levels/create',
    },
];

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        code: '',
        name: '',
        // description: '',
    });

    // const [open, setOpen] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('levels.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create New Level" />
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
                        <Label htmlFor="level code" className='mb-2'>Code</Label>
                        <Input
                            required
                            placeholder="code"
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value.toUpperCase())}
                            style={{ textTransform: 'uppercase' }}
                        />
                    </div>
                    <div className="gap-1.5">
                        <Label htmlFor="level name" className='mb-2'>Name</Label>
                        <Input required placeholder="Level name" value={data.name} onChange={(e) => setData('name', e.target.value)}></Input>
                    </div>
                    {/* <div className="gap-1.5">
                        <Label htmlFor="level description">Description</Label>
                        <Input placeholder="Description" value={data.description} onChange={(e) => setData('description', e.target.value)}></Input>
                    </div> */}
                    <Button disabled={processing} type="submit">
                        Add Level
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
