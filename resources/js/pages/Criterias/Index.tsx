// Criterias/Index.tsx
import { DataTable } from '@/components/ui/data-table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Columns } from './Columns';
import { toast } from "sonner"
import { useEffect, useState } from 'react';
import { Dialog, } from '@/components/ui/dialog';
import CreateForm from './Create';
import { can } from '@/lib/can';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Criterias',
        href: '/criterias',
    },
];

interface Criteria {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    criterias: Criteria[];
}


export default function Index() {
    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { criterias, flash } = usePage().props as PageProps;
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Criterias" />
            <div className="m-4">
                {can('criterias.create') && (
                    <Dialog open={open} onOpenChange={setOpen}>
                        <CreateForm onSuccess={() => setOpen(false)} />
                    </Dialog>
                )}

                {/* <Link href={route('criterias.create')}>
                    <Button>Create Criteria</Button>
                </Link> */}
            </div>
            <div className="m-4">
                <DataTable columns={Columns()} data={criterias} />
            </div>

        </AppLayout>
    );
}
