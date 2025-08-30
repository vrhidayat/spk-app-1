// Criterias/Create.tsx
import { Button } from '@/components/ui/button';
import { DialogFooter, DialogContent, DialogClose, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// import { type BreadcrumbItem } from '@/types';
import { useForm, } from '@inertiajs/react';
import { useState } from 'react';

// const breadcrumbs: BreadcrumbItem[] = [
//     {
//         title: 'Create New Criteria',
//         href: '/criterias/create',
//     },
// ];


export default function CreateForm({ onSuccess }: { onSuccess: () => void }) {
    const { data, setData, post, processing } = useForm({
        code: '',
        name: '',
    });


    // // local raw state to avoid flicker when formatting
    // const [rawWeight, setRawWeight] = useState(data.weight)

    // const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     // strip out anything but digits or dot
    //     const sanitized = e.target.value.replace(/[^0-9.]/g, '')
    //     setRawWeight(sanitized)
    //     setData('weight', sanitized)
    // }

    // const handleBlur = () => {
    //     const num = parseFloat(rawWeight)
    //     if (isNaN(num)) {
    //         setRawWeight('')
    //         setData('weight', '')
    //     } else {
    //         // format to exactly 2 decimal places
    //         const formatted = num.toFixed(2)
    //         setRawWeight(formatted)
    //         setData('weight', formatted)
    //     }
    // }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('criterias.store'), {
            onSuccess: () => {
                // 1) close the modal
                onSuccess();
                // 2) optionally reset the form fields
                setData('code', '');
                setData('name', '');
            }
        });
    };

    return (
        <>
            <DialogTrigger asChild>
                <Button>Create Criteria</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create criteria</DialogTitle>
                    <DialogDescription>
                        Create new criteria here. Click save when you&apos;re
                        done.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Display error */}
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
                            <Label htmlFor="code">Code</Label>
                            <Input id="code" name="code" required placeholder="Enter criteria code" value={data.code} onChange={(e) => setData('code', e.target.value)} />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" name="name" required placeholder="Enter criteria name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        </div>
                        {/* <div className="grid gap-3">
                            <Label htmlFor="weight">Weight</Label>
                            <Input
                                id="weight"
                                name="weight"
                                placeholder="0.00"
                                value={rawWeight}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                inputMode="decimal"
                            />
                        </div> */}
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button disabled={processing} type="submit">Add Criteria</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </>
    );
}
