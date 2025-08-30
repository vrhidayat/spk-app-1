import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Columns } from './Columns';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { can } from '@/lib/can';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Users',
        href: '/users',
    },
];

interface User {
    id: number;
    name: string;
    email: string;
}

interface Role {
    id: number;
    name: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    users: User[];
    roles: Role[];
}


export default function Index() {
    // const data = await getData();

    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { roles, users, flash } = usePage().props as PageProps;

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);
    // console.log(roles);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="m-4">
                {can('users.create') &&
                    <Link href={route('users.create')}>
                        <Button>Create User</Button>
                    </Link>
                }
            </div>
            <div className="m-4">
                <DataTable columns={Columns()} data={users} />
            </div>
        </AppLayout>
    );
}
