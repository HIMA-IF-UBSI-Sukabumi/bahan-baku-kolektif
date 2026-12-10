import { Head, router, setLayoutProps, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toggleActive as toggleCategoryActive } from '@/actions/App/Http/Controllers/Admin/CategoryController';
import { AdminLayout } from '@/components/admin-layout';
import { CategoryDeleteDialog } from './components/category-delete-dialog';
import {
    CategoryFormModal,
    type CategoryFormMode,
} from './components/category-form-modal';
import { CategoryTree } from './components/category-tree';
import type {
    CategoriesPageComponent,
    CategoriesPageProps,
    CategoryChild,
    CategoryNode,
} from './types';

const CategoriesIndex: CategoriesPageComponent = ({
    categories,
    parentOptions,
    notificationCount,
    pendingSupplierCount,
}) => {
    const { flash, errors } = usePage<CategoriesPageProps>().props;
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<CategoryFormMode>('create');
    const [formCategory, setFormCategory] = useState<
        CategoryNode | CategoryChild | null
    >(null);
    const [defaultParentId, setDefaultParentId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<
        CategoryNode | CategoryChild | null
    >(null);
    const [isDeleting, setIsDeleting] = useState(false);

    setLayoutProps({
        title: 'Kategori Produk',
        notificationCount,
        pendingSupplierCount,
        showSearch: false,
    });

    const openCreate = (parentId: string | null = null): void => {
        setFormMode('create');
        setFormCategory(null);
        setDefaultParentId(parentId);
        setIsFormOpen(true);
    };

    const openEdit = (category: CategoryNode | CategoryChild): void => {
        setFormMode('edit');
        setFormCategory(category);
        setDefaultParentId(null);
        setIsFormOpen(true);
    };

    const closeForm = (): void => {
        setIsFormOpen(false);
    };

    const toggleActive = (category: CategoryNode | CategoryChild): void => {
        router.patch(
            toggleCategoryActive.url({ category: category.id }),
            {},
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Kategori Produk" />

            {flash.success ? (
                <p
                    role="status"
                    className="flex items-center gap-2 rounded-lg border border-savings-green/25 bg-savings-bg px-4 py-3 font-body text-body-sm text-savings-green"
                >
                    {flash.success}
                </p>
            ) : null}

            {errors.category ? (
                <p
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-danger-red/25 bg-light-error-container px-4 py-3 font-body text-body-sm text-danger-red"
                >
                    {errors.category}
                </p>
            ) : null}

            <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <h2 className="font-headline text-title-md text-warm-brown">
                            Daftar Kategori
                        </h2>
                        <p className="font-body text-body-sm text-medium-brown">
                            {categories.length} kategori induk terdaftar.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => openCreate()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber transition-colors hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-amber-hover"
                    >
                        <Plus size={18} aria-hidden="true" />
                        Tambah Kategori
                    </button>
                </div>

                <CategoryTree
                    categories={categories}
                    onEdit={openEdit}
                    onAddChild={(parent) => openCreate(parent.id)}
                    onToggleActive={toggleActive}
                    onDelete={(category) => setDeleteTarget(category)}
                />
            </section>

            {isFormOpen ? (
                <CategoryFormModal
                    key={`${formMode}-${formCategory?.id ?? defaultParentId ?? 'root'}`}
                    open={isFormOpen}
                    mode={formMode}
                    category={formCategory}
                    defaultParentId={defaultParentId}
                    parentOptions={parentOptions}
                    onClose={closeForm}
                />
            ) : null}

            <CategoryDeleteDialog
                open={deleteTarget !== null}
                category={deleteTarget}
                processing={isDeleting}
                onClose={() => setDeleteTarget(null)}
                onStart={() => setIsDeleting(true)}
                onFinish={() => setIsDeleting(false)}
            />
        </>
    );
};

CategoriesIndex.layout = [[AdminLayout, { title: 'Kategori Produk' }]];

export default CategoriesIndex;
