// Criteria/Edit.tsx
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';

interface Criteria {
    id: number;
    code: string;
    name: string;
}

interface Props {
    criteria: Criteria;
    onSuccess: () => void;
}

export default function EditForm({ criteria, onSuccess }: Props) {
    const { data, setData, put, processing } = useForm({
        code: criteria.code,
        name: criteria.name,
    });


    // // local raw state to avoid flicker when formatting
    // const [rawWeight, setRawWeight] = useState<string>(data.weight.toString())

    // const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     // strip out anything but digits or dot
    //     const sanitized = e.target.value.replace(/[^0-9.]/g, '')
    //     setRawWeight(sanitized)
    //     setData('weight', sanitized === '' ? 0 : parseFloat(sanitized))
    // }

    // const handleBlur = () => {
    //     const num = parseFloat(rawWeight)
    //     if (isNaN(num)) {
    //         setRawWeight('')
    //         setData('weight', 0)
    //     } else {
    //         // format to exactly 2 decimal places
    //         const formatted = num.toFixed(2)
    //         setRawWeight(formatted)
    //         setData('weight', parseFloat(formatted))
    //     }
    // }

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('criterias.update', criteria.id), {
            onSuccess: () => { onSuccess(); },
        });
    };

    return (
        <>
            <form onSubmit={handleUpdate} className="space-y-4">
                <DialogHeader>
                    <DialogTitle>Edit criteria</DialogTitle>
                    <DialogDescription>
                        Edit a criteria here. Click save when you&apos;re
                        done.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="grid gap-3">
                        <Label htmlFor="code">Code</Label>
                        <Input id="code" name="code" required placeholder="Enter criteria code" value={data.code} onChange={(e) => setData('code', e.target.value)} />
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" required placeholder="Enter criteria name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button disabled={processing} type="submit">Edit Criteria</Button>
                </DialogFooter>
            </form>
        </>
    );
}
