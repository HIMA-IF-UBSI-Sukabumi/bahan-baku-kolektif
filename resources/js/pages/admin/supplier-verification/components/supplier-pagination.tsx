import { Link } from '@inertiajs/react';
import type { PaginationLink } from '../types';

interface SupplierPaginationProps {
    links: PaginationLink[];
}

function labelText(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}

export function SupplierPagination({ links }: SupplierPaginationProps) {
    if (links.length < 2) {
        return null;
    }

    return (
        <nav
            aria-label="Halaman antrean supplier"
            className="flex flex-wrap items-center justify-center gap-1.5"
        >
            {links.map((link, index) =>
                link.url ? (
                    <Link
                        key={`${link.label}-${index}`}
                        href={link.url}
                        preserveState
                        preserveScroll
                        aria-current={link.active ? 'page' : undefined}
                        className={`min-w-9 rounded px-3 py-2 text-center font-body text-label-sm transition-colors ${
                            link.active
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream'
                        }`}
                    >
                        {labelText(link.label)}
                    </Link>
                ) : (
                    <span
                        key={`${link.label}-${index}`}
                        aria-disabled="true"
                        className="min-w-9 rounded border border-card-border bg-pale-cream px-3 py-2 text-center font-body text-label-sm text-medium-brown/60"
                    >
                        {labelText(link.label)}
                    </span>
                ),
            )}
        </nav>
    );
}
