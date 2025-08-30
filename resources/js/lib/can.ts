import { usePage } from "@inertiajs/react";

export function can(permission:string): boolean{
    const {auth}=usePage().props as unknown as {
        auth:{
            permissions:string[]
        };
    };

    // console.log('Available permissions:', auth.permissions);

    return auth.permissions.includes(permission)
}
