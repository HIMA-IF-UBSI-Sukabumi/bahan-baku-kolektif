import {
    ChevronDown,
    ChevronRight,
    ImageIcon,
    Pencil,
    Plus,
    Power,
    Trash2,
} from 'lucide-react';
import { Badge } from '@/components/badge';
import { cn } from '@/lib/utils';
import type { CategoryChild, CategoryNode } from '../types';

interface CategoryRowProps {
    category: CategoryNode | CategoryChild;
    isChild?: boolean;
    isExpanded?: boolean;
    onToggleExpand?: () => void;
    onEdit: () => void;
    onAddChild?: () => void;
    onToggleActive: () => void;
    onDelete: () => void;
}

const actionButtonClass =
    'cursor-pointer rounded border border-card-border bg-pale-cream px-3 py-1.5 font-body text-label-sm whitespace-nowrap text-warm-brown transition-colors hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-amber-hover';

export function CategoryRow({
    category,
    isChild = false,
    isExpanded = true,
    onToggleExpand,
    onEdit,
    onAddChild,
    onToggleActive,
    onDelete,
}: CategoryRowProps) {
    const hasChildren =
        'children' in category ? category.children.length > 0 : false;

    return (
        <div
            className={cn(
                'flex flex-wrap items-center justify-between gap-3',
                isChild ? 'py-3' : 'p-4 data-[expanded=true]:bg-pale-cream/60',
            )}
            data-expanded={isChild ? undefined : isExpanded}
        >
            <div className="flex min-w-0 items-center gap-3">
                {isChild ? null : hasChildren ? (
                    <button
                        type="button"
                        onClick={onToggleExpand}
                        aria-expanded={isExpanded}
                        aria-label={
                            isExpanded
                                ? `Tutup subkategori ${category.name}`
                                : `Buka subkategori ${category.name}`
                        }
                        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-warm-brown transition-colors hover:bg-pale-cream focus-visible:outline-2 focus-visible:outline-amber-hover"
                    >
                        {isExpanded ? (
                            <ChevronDown size={18} aria-hidden="true" />
                        ) : (
                            <ChevronRight size={18} aria-hidden="true" />
                        )}
                    </button>
                ) : (
                    <span className="size-6 shrink-0" aria-hidden="true" />
                )}

                {category.imageUrl ? (
                    <img
                        src={category.imageUrl}
                        alt=""
                        className={cn(
                            'shrink-0 rounded border border-card-border object-cover',
                            isChild ? 'size-8' : 'size-10 rounded-lg',
                        )}
                    />
                ) : (
                    <span
                        className={cn(
                            'flex shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-medium-brown',
                            isChild ? 'size-8' : 'size-10 rounded-lg',
                        )}
                        aria-hidden="true"
                    >
                        <ImageIcon size={isChild ? 14 : 18} />
                    </span>
                )}

                <div className="flex min-w-0 flex-col">
                    <span
                        className={cn(
                            'text-warm-brown',
                            isChild
                                ? 'font-body text-label-lg'
                                : 'font-headline text-title-md',
                        )}
                    >
                        {category.name}
                    </span>
                    <span className="truncate font-mono text-mono-md text-medium-brown">
                        /{category.slug} • {category.productCount} produk
                    </span>
                </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Badge tone={category.isActive ? 'positive' : 'neutral'}>
                    {category.isActive ? 'Aktif' : 'Nonaktif'}
                </Badge>

                <button
                    type="button"
                    onClick={onEdit}
                    className={cn(
                        actionButtonClass,
                        'inline-flex items-center gap-1',
                    )}
                >
                    <Pencil size={13} aria-hidden="true" />
                    Ubah
                </button>

                {isChild ? null : (
                    <button
                        type="button"
                        onClick={onAddChild}
                        className={cn(
                            actionButtonClass,
                            'inline-flex items-center gap-1 bg-light-primary-container',
                        )}
                    >
                        <Plus size={13} aria-hidden="true" />
                        Tambah Subkategori
                    </button>
                )}

                <button
                    type="button"
                    onClick={onToggleActive}
                    className={cn(
                        actionButtonClass,
                        'inline-flex items-center gap-1',
                    )}
                >
                    <Power size={13} aria-hidden="true" />
                    {category.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </button>

                {category.canDelete ? (
                    <button
                        type="button"
                        onClick={onDelete}
                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-danger-red/40 bg-light-surface-container-lowest px-3 py-1.5 font-body text-label-sm whitespace-nowrap text-danger-red transition-colors hover:bg-light-error-container focus-visible:outline-2 focus-visible:outline-danger-red"
                    >
                        <Trash2 size={13} aria-hidden="true" />
                        Hapus
                    </button>
                ) : null}
            </div>
        </div>
    );
}
