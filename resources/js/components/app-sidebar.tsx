import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Building2, IdCard, LayoutGrid, ShieldCheck, SlidersHorizontal, SquareTerminal, Users, } from 'lucide-react';
import AppLogo from './app-logo';

interface PageProps {
    can: {
        view_users: boolean;
        view_levels: boolean;
        view_roles: boolean;
        view_departments: boolean;
        view_employees: boolean;
        view_criterias: boolean;
        view_alternatives: boolean;
        view_ahps: boolean;
        view_app: boolean;
        view_summaries: boolean;
    };
}

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
        permission: ''
    },
];

const masterNavItems: NavItem[] = [
    {
        title: 'Users',
        href: '/users',
        icon: Users,
        permission: 'view_users',
    },
    {
        title: 'Levels',
        href: '/levels',
        icon: SlidersHorizontal,
        permission: 'view_levels',
    },
    {
        title: 'Roles',
        href: '/roles',
        icon: ShieldCheck,
        permission: 'view_roles',
    },
    {
        title: 'Departments',
        href: '/departments',
        icon: Building2,
        permission: 'view_departments',
    },
    {
        title: 'Employees',
        href: '/employees',
        icon: IdCard,
        permission: 'view_employees',
    },
];

const appNavItems: NavItem[] = [
    {
        title: 'App',
        href: '#',
        icon: SquareTerminal,
        isActive: true,
        permission: 'view_app',
        items: [
            {
                title: 'Criterias',
                href: '/criterias',
                permission: 'view_criterias',
            },
            {
                title: 'Alternatives',
                href: '/alternatives',
                permission: 'view_alternatives',
            },
            {
                title: 'Evaluations',
                href: '/ahps',
                permission: 'view_ahps',
            },
            {
                title: 'Summaries',
                href: '/summaries',
                permission: 'view_summaries'
            }
        ],
    },
];

const footerNavItems: NavItem[] = [
    // {
    //     title: 'Repository',
    //     href: 'https://github.com/laravel/react-starter-kit',
    //     icon: Folder,
    // },
    // {
    //     title: 'Documentation',
    //     href: 'https://laravel.com/docs/starter-kits#react',
    //     icon: BookOpen,
    // },
];

export function AppSidebar() {
    const { props } = usePage<Page<PageProps>>();

    // Filter navigation items based on permissions
    const filteredMainNavItems = mainNavItems.filter((item) => !item.permission || props.can[item.permission]);
    const filteredMasterNavItems = masterNavItems.filter((item) => !item.permission || props.can[item.permission]);
    const filteredAppNavItems = appNavItems
        .map((item) => {
            if (!item.items || (!item.permission || props.can[item.permission])) {
                return {
                    ...item,
                    items: item.items?.filter((subItem) => !subItem.permission || props.can[subItem.permission]),
                };
            }
            return null;
        })
        .filter((item): item is NavItem => item !== null);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain mainItems={filteredMainNavItems} masterItems={filteredMasterNavItems} appItems={filteredAppNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
