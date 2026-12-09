import { FolderTree, Info } from 'lucide-react';
import { useState } from 'react';
import type { CategoryChild, CategoryNode } from '../types';
import { CategoryRow } from './category-row';

interface CategoryTreeProps {
    categories: CategoryNode[];
    onEdit: (category: CategoryNode | CategoryChild) => void;
    onAddChild: (parent: CategoryNode) => void;
    onToggleActive: (category: CategoryNode | CategoryChild) => void;
    onDelete: (category: CategoryNode | CategoryChild) => void;
}

export function CategoryTree({
    categories,
    onEdit,
    onAddChild,
    onToggleActive,
    onDelete,
}: CategoryTreeProps) {
    const [collapsedIds, setCollapsedIds] = useState<string[]>([]);

    const toggleExpand = (id: string): void => {
        setCollapsedIds((current) =>
            current.includes(id)
                ? current.filter((value) => value !== id)
                : [...current, id],
        );
    };

    if (categories.length === 0) {
        return (
            <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest px-5 py-10 text-center shadow-sm">
                <span className="flex size-14 items-center justify-center rounded-full bg-pale-cream text-harvest-amber">
                    <FolderTree size={28} aria-hidden="true" />
                </span>
                <div className="flex max-w-lg flex-col gap-1">
                    <h2 className="font-headline text-title-md text-warm-brown">
                        Belum ada kategori
                    </h2>
                    <p className="font-body text-body-sm text-medium-brown">
                        Tambahkan kategori pertama supaya produk bisa
                        dikelompokkan.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section
            aria-label="Daftar Kategori Hierarkis"
            className="divide-y divide-card-border rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm"
        >
            <div
                role="note"
                className="m-4 flex items-start gap-2.5 rounded-lg border border-info-blue bg-pale-cream p-3.5"
            >
                <Info
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-info-blue"
                />
                <p className="font-body text-body-sm text-warm-brown">
                    Kategori yang sudah dipakai produk hanya bisa dinonaktifkan,
                    tidak dihapus.
                </p>
            </div>

            {categories.map((category) => {
                const isExpanded = !collapsedIds.includes(category.id);

                return (
                    <div key={category.id} className="flex flex-col">
                        <CategoryRow
                            category={category}
                            isExpanded={isExpanded}
                            onToggleExpand={() => toggleExpand(category.id)}
                            onEdit={() => onEdit(category)}
                            onAddChild={() => onAddChild(category)}
                            onToggleActive={() => onToggleActive(category)}
                            onDelete={() => onDelete(category)}
                        />

                        {isExpanded && category.children.length > 0 ? (
                            <div className="divide-y divide-card-border border-t border-card-border pr-4 pl-10">
                                {category.children.map((child) => (
                                    <CategoryRow
                                        key={child.id}
                                        category={child}
                                        isChild
                                        onEdit={() => onEdit(child)}
                                        onToggleActive={() =>
                                            onToggleActive(child)
                                        }
                                        onDelete={() => onDelete(child)}
                                    />
                                ))}
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </section>
    );
}
