import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaginationLink } from '../types';

interface UserPaginationProps {
    links: PaginationLink[];
    onNavigate: (url: string) => void;
}

function cleanLabel(label: string): string {
    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

export function UserPagination({ links, onNavigate }: UserPaginationProps) {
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

                if (link.url === null) {
                    return (
                        <span
                            key={`${link.label}-${index}`}
                            aria-disabled="true"
                            className="flex items-center gap-1 rounded border border-card-border bg-pale-cream px-3 py-1.5 font-body text-label-sm text-medium-brown opacity-50"
                        >
                            {isFirst ? (
                                <ChevronLeft size={14} aria-hidden="true" />
                            ) : null}
                            {isFirst || isLast ? null : label}
                            {isLast ? (
                                <ChevronRight size={14} aria-hidden="true" />
                            ) : null}
                        </span>
                    );
                }

                return (
                    <button
                        key={`${link.label}-${index}`}
                        type="button"
                        onClick={() => onNavigate(link.url as string)}
                        aria-current={link.active ? 'page' : undefined}
                        className={cn(
                            'flex cursor-pointer items-center gap-1 rounded px-3 py-1.5 font-body text-label-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-hover',
                            link.active
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'border border-card-border bg-pale-cream text-warm-brown hover:bg-light-primary-container',
                        )}
                    >
                        {isFirst ? (
                            <ChevronLeft size={14} aria-hidden="true" />
                        ) : null}
                        {isFirst || isLast ? null : label}
                        {isLast ? (
                            <ChevronRight size={14} aria-hidden="true" />
                        ) : null}
                    </button>
                );
            })}
        </nav>
    );
}
