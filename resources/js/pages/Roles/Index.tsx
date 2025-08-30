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
        title: 'Roles',
        href: '/roles',
    },
];

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface PageProps {
    flash: {
        message?: string;
    };
    roles: Role[];
}


export default function Index() {
    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { roles, flash } = usePage().props as PageProps;

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Roles" />
            <div className="m-4">
                {can('roles.create') && (
                    <Link href={route('roles.create')}>
                        <Button>Create Role</Button>
                    </Link>
                )}
            </div>
            <div className="m-4">
                <DataTable columns={Columns()} data={roles} />
            </div>

        </AppLayout>
    );
}
