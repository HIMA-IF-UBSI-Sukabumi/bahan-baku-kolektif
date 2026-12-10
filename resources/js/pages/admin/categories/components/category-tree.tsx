import { FolderTree, Info } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type { CategoryChild, CategoryNode } from '../types';
import { CategoryRow } from './category-row';

interface CategoryTreeProps {
    categories: CategoryNode[];
    onEdit: (category: CategoryNode | CategoryChild) => void;
    onAddChild: (parent: CategoryNode | CategoryChild) => void;
    onToggleActive: (category: CategoryNode | CategoryChild) => void;
    onDelete: (category: CategoryNode | CategoryChild) => void;
}

interface CategoryBranchProps {
    category: CategoryNode | CategoryChild;
    depth: number;
    isExpanded: boolean;
    onToggleExpand: () => void;
    onEdit: (category: CategoryNode | CategoryChild) => void;
    onAddChild: (parent: CategoryNode | CategoryChild) => void;
    onToggleActive: (category: CategoryNode | CategoryChild) => void;
    onDelete: (category: CategoryNode | CategoryChild) => void;
    renderChildren: (children: CategoryChild[], depth: number) => ReactNode;
}

/**
 * Renders one row plus its subtree. Nesting is unbounded so a category placed
 * under a third-level parent is still visible and editable.
 */
function CategoryBranch({
    category,
    depth,
    isExpanded,
    onToggleExpand,
    onEdit,
    onAddChild,
    onToggleActive,
    onDelete,
    renderChildren,
}: CategoryBranchProps) {
    const hasChildren = category.children.length > 0;

    return (
        <div className="flex flex-col">
            <CategoryRow
                category={category}
                isChild={depth > 0}
                hasChildren={hasChildren}
                isExpanded={isExpanded}
                onToggleExpand={onToggleExpand}
                onEdit={() => onEdit(category)}
                onAddChild={() => onAddChild(category)}
                onToggleActive={() => onToggleActive(category)}
                onDelete={() => onDelete(category)}
            />

            {isExpanded && hasChildren
                ? renderChildren(category.children, depth + 1)
                : null}
        </div>
    );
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

    const renderChildren = (
        children: CategoryChild[],
        depth: number,
    ): ReactNode => (
        <div
            className="divide-y divide-card-border border-t border-card-border pr-4 pl-10"
            style={{ marginLeft: `${(depth - 1) * 20}px` }}
        >
            {children.map((child) => (
                <CategoryBranch
                    key={child.id}
                    category={child}
                    depth={depth}
                    isExpanded={!collapsedIds.includes(child.id)}
                    onToggleExpand={() => toggleExpand(child.id)}
                    onEdit={onEdit}
                    onAddChild={onAddChild}
                    onToggleActive={onToggleActive}
                    onDelete={onDelete}
                    renderChildren={renderChildren}
                />
            ))}
        </div>
    );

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

            {categories.map((category) => (
                <CategoryBranch
                    key={category.id}
                    category={category}
                    depth={0}
                    isExpanded={!collapsedIds.includes(category.id)}
                    onToggleExpand={() => toggleExpand(category.id)}
                    onEdit={onEdit}
                    onAddChild={onAddChild}
                    onToggleActive={onToggleActive}
                    onDelete={onDelete}
                    renderChildren={renderChildren}
                />
            ))}
        </section>
    );
}
