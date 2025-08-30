// Alternatives/Index.tsx
import { DataTable } from '@/components/ui/data-table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Columns } from './Columns';
import { toast } from "sonner"
import { useEffect, useState } from 'react';
import { Dialog, DialogTrigger, } from '@/components/ui/dialog';
import CreateForm from './Create';
import { Button } from '@/components/ui/button';
import { can } from '@/lib/can';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Alternatives',
        href: '/alternatives',
    },
];

interface Alternative {
    id: number;
    employee_id: number;
}

interface Employee {
    id: number;
    nip: string;
    name: string;
    level_id: number;
    user_id: number;
    department_id: number;
    entry_date: string;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface Department {
    id: number;
    name: string;
}

interface PageProps {
    flash: {
        message?: string;
    };
    errors?: Record<string, string>;
    alternatives: Alternative[];
    employees: Employee[];
    users: User[];
    departments: Department[];
}


export default function Index() {
    // @ts-expect-error this code is completely fine, but TypeScript doesn't know about the structure of the page props
    const { alternatives, employees, departments, flash, errors } = usePage().props as PageProps;
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
        if (errors && Object.keys(errors).length > 0) {
            Object.values(errors).forEach((err) => {
                toast.error(err);
            });
        }
    }, [flash.message, errors]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Alternatives" />
            <div className="m-4">
                {can('alternatives.create') && (
                    <Dialog open={open} onOpenChange={(isOpen) => setOpen(isOpen)}>
                        <DialogTrigger asChild>
                            <Button onClick={() => setOpen(true)}>Create Alternative</Button>
                        </DialogTrigger>
                        <CreateForm onSuccess={() => setOpen(false)} isOpen={open} />
                    </Dialog>
                )}

                {/* <Link href={route('alternatives.create')}>
                    <Button>Create Alternative</Button>
                </Link> */}
            </div>
            <div className="m-4">
                <DataTable columns={Columns(employees, departments)} data={alternatives} />
            </div>

        </AppLayout>
    );
}
