import { router } from '@inertiajs/react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { destroy as destroyCategory } from '@/actions/App/Http/Controllers/Admin/CategoryController';
import type { CategoryChild, CategoryNode } from '../types';

interface CategoryDeleteDialogProps {
    open: boolean;
    category: CategoryNode | CategoryChild | null;
    processing: boolean;
    onClose: () => void;
    onStart: () => void;
    onFinish: () => void;
}

export function CategoryDeleteDialog({
    open,
    category,
    processing,
    onClose,
    onStart,
    onFinish,
}: CategoryDeleteDialogProps) {
    const confirm = (): void => {
        if (!category) {
            return;
        }

        router.delete(destroyCategory.url({ category: category.id }), {
            preserveScroll: true,
            onStart,
            onFinish,
            onSuccess: onClose,
        });
    };

    return (
        <ConfirmDialog
            open={open && category !== null}
            title="Hapus kategori ini?"
            description={`Kategori "${category?.name ?? ''}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
            confirmLabel="Ya, Hapus"
            onClose={onClose}
            onConfirm={confirm}
            processing={processing}
        />
    );
}
