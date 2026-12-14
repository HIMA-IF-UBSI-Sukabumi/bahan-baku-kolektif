import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderPaginationMeta } from '../types';

interface OrderPaginationProps {
    pagination: OrderPaginationMeta;
    onPageChange: (page: number) => void;
}

function getPageNumbers(currentPage: number, lastPage: number): number[] {
    const windowSize = 5;
    const start = Math.max(
        1,
        Math.min(
            currentPage - Math.floor(windowSize / 2),
            lastPage - windowSize + 1,
        ),
    );
    const end = Math.min(lastPage, start + windowSize - 1);

    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function OrderPagination({
    pagination,
    onPageChange,
}: OrderPaginationProps) {
    if (pagination.lastPage <= 1) {
        return null;
    }

    const { currentPage, lastPage } = pagination;
    const pages = getPageNumbers(currentPage, lastPage);
    const hasLeadingGap = pages[0] > 1;
    const hasTrailingGap = pages[pages.length - 1] < lastPage;

    const buttonClass =
        'flex size-9 cursor-pointer items-center justify-center rounded border border-card-border bg-light-surface-container-lowest font-body text-label-sm text-warm-brown tabular-nums transition-colors duration-state-change ease-state-change hover:bg-pale-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-50 sm:size-10 sm:text-label-lg';

    return (
        <nav
            aria-label="Paginasi Pesanan"
            className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:pt-2"
        >
            <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
                className={buttonClass}
            >
                <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            {hasLeadingGap ? (
                <>
                    <button
                        type="button"
                        onClick={() => onPageChange(1)}
                        className={buttonClass}
                    >
                        1
                    </button>
                    <span
                        aria-hidden="true"
                        className="px-1 text-light-on-surface-variant"
                    >
                        …
                    </span>
                </>
            ) : null}

            {pages.map((page) => (
                <button
                    key={page}
                    type="button"
                    aria-current={page === currentPage ? 'page' : undefined}
                    aria-label={`Halaman ${page}`}
                    onClick={() => onPageChange(page)}
                    className={cn(
                        buttonClass,
                        page === currentPage &&
                            'border-harvest-amber bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover',
                    )}
                >
                    {page}
                </button>
            ))}

            {hasTrailingGap ? (
                <>
                    <span
                        aria-hidden="true"
                        className="px-1 text-light-on-surface-variant"
                    >
                        …
                    </span>
                    <button
                        type="button"
                        onClick={() => onPageChange(lastPage)}
                        className={buttonClass}
                    >
                        {lastPage}
                    </button>
                </>
            ) : null}

            <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={currentPage >= lastPage}
                onClick={() => onPageChange(currentPage + 1)}
                className={buttonClass}
            >
                <ChevronRight className="size-4" aria-hidden="true" />
            </button>
        </nav>
    );
}
