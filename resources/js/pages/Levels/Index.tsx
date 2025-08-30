import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Columns } from './Columns';
import { toast } from "sonner"
import { useEffect } from 'react';
import { can } from '@/lib/can';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Levels',
        href: '/levels',
    },
];

interface Level {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    levels: Level[];
}


export default function Index() {
    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { levels, flash } = usePage().props as PageProps;

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Levels" />
            <div className="m-4">
                {can('users.create') &&
                    <Link href={route('levels.create')}>
                        <Button>Create Level</Button>
                    </Link>
                }
            </div>
            <div className="m-4">
                <DataTable columns={Columns()} data={levels} />
            </div>

        </AppLayout>
    );
}
