import { useForm } from '@inertiajs/react';
import { AlertCircle, ImageUp } from 'lucide-react';
import type { FormEvent } from 'react';
import {
    store as storeCategory,
    update as updateCategory,
} from '@/actions/App/Http/Controllers/Admin/CategoryController';
import { Modal } from '@/components/modal';
import type { CategoryChild, CategoryNode, CategoryOption } from '../types';

export type CategoryFormMode = 'create' | 'edit';

interface CategoryFormModalProps {
    open: boolean;
    mode: CategoryFormMode;
    category: CategoryNode | CategoryChild | null;
    defaultParentId: string | null;
    parentOptions: CategoryOption[];
    onClose: () => void;
}

interface CategoryFormFields {
    name: string;
    slug: string;
    category_parent_id: string;
    description: string;
    is_active: boolean;
    image: File | null;
    [key: string]: string | boolean | File | null;
}

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none aria-invalid:border-2 aria-invalid:border-danger-red';

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export function CategoryFormModal({
    open,
    mode,
    category,
    defaultParentId,
    parentOptions,
    onClose,
}: CategoryFormModalProps) {
    const form = useForm<CategoryFormFields>({
        name: category?.name ?? '',
        slug: category?.slug ?? '',
        // Editing must pre-select the category's real parent, otherwise saving
        // without touching the select silently promotes a subcategory to root.
        category_parent_id:
            mode === 'create'
                ? (defaultParentId ?? '')
                : (category?.parentId ?? ''),
        description: category?.description ?? '',
        is_active: category?.isActive ?? true,
        image: null,
    });

    const isSlugTouched = form.data.slug !== (category?.slug ?? '');

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        };

        if (mode === 'edit' && category) {
            form.put(updateCategory.url({ category: category.id }), options);

            return;
        }

        form.post(storeCategory.url(), options);
    };

    return (
        <Modal
            open={open}
            title={mode === 'edit' ? 'Ubah Kategori' : 'Tambah Kategori'}
            onClose={onClose}
            width="lg"
        >
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="category-name"
                            className="font-body text-label-lg text-warm-brown"
                        >
                            Nama Kategori
                        </label>
                        <input
                            id="category-name"
                            type="text"
                            value={form.data.name}
                            onChange={(event) => {
                                const nextName = event.target.value;
                                form.setData('name', nextName);

                                if (!isSlugTouched) {
                                    form.setData('slug', toSlug(nextName));
                                }
                            }}
                            aria-invalid={Boolean(form.errors.name)}
                            className={inputClass}
                            placeholder="Misal: Tepung Terigu"
                        />
                        {form.errors.name ? (
                            <p
                                role="alert"
                                className="inline-flex items-center gap-1 font-body text-label-sm text-danger-red"
                            >
                                <AlertCircle size={13} aria-hidden="true" />
                                {form.errors.name}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="category-slug"
                            className="font-body text-label-lg text-warm-brown"
                        >
                            Slug
                        </label>
                        <input
                            id="category-slug"
                            type="text"
                            value={form.data.slug}
                            onChange={(event) => {
                                form.setData('slug', event.target.value);
                                form.clearErrors('slug');
                            }}
                            aria-invalid={Boolean(form.errors.slug)}
                            className={`${inputClass} font-mono text-mono-md`}
                            placeholder="tepung-terigu"
                        />
                        {form.errors.slug ? (
                            <p
                                role="alert"
                                className="inline-flex items-center gap-1 font-body text-label-sm text-danger-red"
                            >
                                <AlertCircle size={13} aria-hidden="true" />
                                {form.errors.slug}
                            </p>
                        ) : null}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="category-parent"
                            className="font-body text-label-lg text-warm-brown"
                        >
                            Kategori Induk (opsional)
                        </label>
                        <select
                            id="category-parent"
                            value={form.data.category_parent_id}
                            onChange={(event) => {
                                form.setData(
                                    'category_parent_id',
                                    event.target.value,
                                );
                                form.clearErrors('category_parent_id');
                            }}
                            aria-invalid={Boolean(
                                form.errors.category_parent_id,
                            )}
                            className={inputClass}
                        >
                            <option value="">— Level Teratas —</option>
                            {parentOptions.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.category_parent_id ? (
                            <p
                                role="alert"
                                className="inline-flex items-center gap-1 font-body text-label-sm text-danger-red"
                            >
                                <AlertCircle size={13} aria-hidden="true" />
                                {form.errors.category_parent_id}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="category-image"
                            className="font-body text-label-lg text-warm-brown"
                        >
                            Gambar Kategori
                        </label>
                        <label
                            htmlFor="category-image"
                            className="flex cursor-pointer items-center gap-2 rounded border border-dashed border-harvest-amber bg-pale-cream px-3.5 py-2.5 font-body text-body-sm text-warm-brown transition-colors hover:bg-light-primary-container"
                        >
                            <ImageUp size={16} aria-hidden="true" />
                            <span className="truncate">
                                {form.data.image
                                    ? form.data.image.name
                                    : 'Unggah Gambar (PNG, JPG)'}
                            </span>
                        </label>
                        <input
                            id="category-image"
                            type="file"
                            accept="image/png,image/jpeg"
                            onChange={(event) => {
                                form.setData(
                                    'image',
                                    event.target.files?.[0] ?? null,
                                );
                                form.clearErrors('image');
                            }}
                            className="sr-only"
                        />
                        {form.errors.image ? (
                            <p
                                role="alert"
                                className="inline-flex items-center gap-1 font-body text-label-sm text-danger-red"
                            >
                                <AlertCircle size={13} aria-hidden="true" />
                                {form.errors.image}
                            </p>
                        ) : category?.imageUrl ? (
                            <p className="font-body text-label-sm text-medium-brown">
                                Gambar saat ini:{' '}
                                <a
                                    href={category.imageUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-info-blue underline"
                                >
                                    lihat
                                </a>
                            </p>
                        ) : null}
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="category-description"
                        className="font-body text-label-lg text-warm-brown"
                    >
                        Deskripsi
                    </label>
                    <textarea
                        id="category-description"
                        rows={2}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                        aria-invalid={Boolean(form.errors.description)}
                        className={`${inputClass} resize-y`}
                        placeholder="Aneka tepung terigu, tapioka, dan beras untuk kebutuhan bakery dan kuliner."
                    />
                    {form.errors.description ? (
                        <p
                            role="alert"
                            className="inline-flex items-center gap-1 font-body text-label-sm text-danger-red"
                        >
                            <AlertCircle size={13} aria-hidden="true" />
                            {form.errors.description}
                        </p>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-card-border pt-4">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(event) =>
                                form.setData('is_active', event.target.checked)
                            }
                            className="size-4 cursor-pointer rounded border-card-border text-harvest-amber focus:ring-harvest-amber"
                        />
                        <span className="font-body text-label-lg text-warm-brown">
                            Aktif
                        </span>
                    </label>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={form.processing}
                            className="cursor-pointer rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg whitespace-nowrap text-warm-brown transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="cursor-pointer rounded bg-harvest-amber px-5 py-2.5 font-body text-label-lg whitespace-nowrap text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}
