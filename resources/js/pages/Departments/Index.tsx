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
        title: 'Departments',
        href: '/departments',
    },
];

interface Department {
    id: number;
    name: string;
    description: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    depts: Department[];
}


export default function Index() {
    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { depts, flash } = usePage().props as PageProps;

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Departments" />
            <div className="m-4">
                {can('departments.create') && (
                    <Link href={route('departments.create')}>
                        <Button>Create Department</Button>
                    </Link>
                )}
            </div>
            <div className="m-4">
                <DataTable columns={Columns()} data={depts} />
            </div>

        </AppLayout>
    );
}
