// Employees/Index.tsx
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
        title: 'Employees',
        href: '/employees',
    },
];

interface Employee {
    id: number;
    nip: string;
    name: string;
    level_id: number;
    user_id: number;
    department_id: number;
    entry_date: string;
}

interface Department {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface Level {
    id: number;
    name: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    employees: Employee[];
    users: User[];
    depts: Department[];
    levels: Level[];
}


export default function Index() {
    // const data = await getData();

    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { employees, levels, users, depts, flash } = usePage().props as PageProps;

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Employees" />
            <div className="m-4">
                {can('employees.create') && (
                    <Link href={route('employees.create')}>
                        <Button>Create Employees</Button>
                    </Link>
                )}
            </div>
            <div className="m-4">
                <DataTable columns={Columns(levels, users, depts)} data={employees} />
            </div>
        </AppLayout>
    );
}
