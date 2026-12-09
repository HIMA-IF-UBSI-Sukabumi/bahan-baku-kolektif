import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import type { ComponentType, ReactNode } from 'react';

export interface CategoryNode {
    id: string;
    parentId: string | null;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    isActive: boolean;
    productCount: number;
    canDelete: boolean;
    children: CategoryChild[];
}

export interface CategoryChild {
    id: string;
    parentId: string | null;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    isActive: boolean;
    productCount: number;
    canDelete: boolean;
    children: CategoryChild[];
}

export interface CategoryOption {
    id: string;
    name: string;
}

export interface CategoryFormValues {
    name: string;
    slug: string;
    category_parent_id: string;
    description: string;
    is_active: boolean;
    image: File | null;
}

export interface CategoriesPageProps extends InertiaPageProps {
    categories: CategoryNode[];
    parentOptions: CategoryOption[];
    notificationCount: number;
    pendingSupplierCount: number;
}

export interface AdminLayoutPageProps {
    title: string;
    notificationCount?: number;
    pendingSupplierCount?: number;
    showSearch?: boolean;
    children: ReactNode;
}

type AdminLayoutEntry =
    | ComponentType<AdminLayoutPageProps>
    | [
          ComponentType<AdminLayoutPageProps>,
          Omit<AdminLayoutPageProps, 'children'>,
      ];

export type CategoriesPageComponent = ((
    props: CategoriesPageProps,
) => ReactNode) & {
    layout?: AdminLayoutEntry[];
};
