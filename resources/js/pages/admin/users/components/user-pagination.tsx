import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaginationLink } from '../types';

interface UserPaginationProps {
    links: PaginationLink[];
}

function cleanLabel(label: string): string {
    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

/**
 * Renders Inertia `<Link>`s so each page is a real href (open in new tab,
 * middle-click, copy link). `withQueryString()` on the server keeps `role` and
 * `search` in every url, so navigating pages never drops the active filter.
 * The link array is [prev, ...pages, next]; with a single page it is length 3,
 * which is not worth rendering.
 */
export function UserPagination({ links }: UserPaginationProps) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav
            aria-label="Navigasi halaman pengguna"
            className="flex flex-wrap items-center justify-center gap-1.5"
        >
            {links.map((link, index) => {
                const isFirst = index === 0;
                const isLast = index === links.length - 1;
                const label = cleanLabel(link.label);
                const content = (
                    <>
                        {isFirst ? (
                            <ChevronLeft size={14} aria-hidden="true" />
                        ) : null}
                        {isFirst || isLast ? null : label}
                        {isLast ? (
                            <ChevronRight size={14} aria-hidden="true" />
                        ) : null}
                    </>
                );

                if (link.url === null) {
                    return (
                        <span
                            key={`${link.label}-${index}`}
                            aria-disabled="true"
                            className="flex items-center gap-1 rounded border border-card-border bg-pale-cream px-3 py-1.5 font-body text-label-sm text-medium-brown opacity-50"
                        >
                            {content}
                        </span>
                    );
                }

                return (
                    <Link
                        key={`${link.label}-${index}`}
                        href={link.url}
                        preserveState
                        preserveScroll
                        aria-current={link.active ? 'page' : undefined}
                        className={cn(
                            'flex items-center gap-1 rounded px-3 py-1.5 font-body text-label-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-hover',
                            link.active
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'border border-card-border bg-pale-cream text-warm-brown hover:bg-light-primary-container',
                        )}
                    >
                        {content}
                    </Link>
                );
            })}
        </nav>
    );
}
