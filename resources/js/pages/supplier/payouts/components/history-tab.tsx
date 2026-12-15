import { Link, router } from '@inertiajs/react';
import { ArrowDownUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { PaginatedPayouts, PayoutItem } from '../types';
import {
    formatCurrency,
    formatShortDate,
    maskAccountIdentifier,
    payoutStatusLabel,
} from '../utils';
import { PayoutCard } from './payout-card';
import { PayoutDetailPanel } from './payout-detail-panel';

interface HistoryTabProps {
    payouts: PaginatedPayouts;
    sort: 'asc' | 'desc';
    selected: PayoutItem | null;
    onSelect: (payout: PayoutItem) => void;
    onOpenDetail: (payout: PayoutItem) => void;
}

export function HistoryTab({
    payouts,
    sort,
    selected,
    onSelect,
    onOpenDetail,
}: HistoryTabProps) {
    const nextSort = sort === 'desc' ? 'asc' : 'desc';

    const toggleSort = (): void => {
        router.get(
            supplier.payouts.index.url({ query: { sort: nextSort } }),
            undefined,
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const pageLinks = payouts.links.filter((link) => /^\d+$/.test(link.label));

    return (
        <section className="flex flex-col gap-3 border-t border-card-border pt-3 lg:gap-4 lg:pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                        Riwayat Payout
                    </h2>
                    <span className="font-body text-body-sm text-medium-brown tabular-nums">
                        {payouts.total} payout
                    </span>
                </div>
                <button
                    type="button"
                    onClick={toggleSort}
                    className="inline-flex items-center gap-1.5 rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-label-sm text-warm-brown"
                >
                    <ArrowDownUp className="size-3.5" aria-hidden="true" />
                    {sort === 'desc' ? 'Terbaru' : 'Terlama'}
                </button>
            </div>

            {payouts.data.length === 0 ? (
                <section className="flex flex-col items-center gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm lg:p-6">
                    <h3 className="font-headline text-title-md text-warm-brown">
                        Belum ada payout
                    </h3>
                    <p className="font-body text-body-sm text-medium-brown">
                        Payout akan dibuat setelah pengiriman pool selesai.
                    </p>
                </section>
            ) : (
                <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-12 lg:gap-5">
                    <div className="flex flex-col gap-3 lg:col-span-8">
                        <div className="flex flex-col gap-3 lg:hidden">
                            {payouts.data.map((payout) => (
                                <PayoutCard
                                    key={payout.id}
                                    payout={payout}
                                    selected={selected?.id === payout.id}
                                    onOpen={onOpenDetail}
                                />
                            ))}
                        </div>

                        <div className="hidden overflow-x-auto rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm lg:block">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-card-border bg-pale-cream">
                                        <th className="px-3 py-3 font-body text-label-sm text-warm-brown">
                                            Kode &amp; Pool
                                        </th>
                                        <th className="px-3 py-3 font-body text-label-sm text-warm-brown">
                                            Tujuan
                                        </th>
                                        <th className="px-3 py-3 font-body text-label-sm text-warm-brown">
                                            Jumlah
                                        </th>
                                        <th className="px-3 py-3 font-body text-label-sm text-warm-brown">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-card-border">
                                    {payouts.data.map((payout) => (
                                        <tr
                                            key={payout.id}
                                            onClick={() => onSelect(payout)}
                                            className={cn(
                                                'cursor-pointer',
                                                selected?.id === payout.id &&
                                                    'bg-light-primary-container/40',
                                            )}
                                        >
                                            <td className="px-4 py-3.5 align-top">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                                        {payout.code}
                                                    </span>
                                                    <span className="font-body text-body-sm text-warm-brown">
                                                        {payout.poolTitle}
                                                    </span>
                                                    {/* <span className="font-body text-body-sm text-medium-brown tabular-nums">
                                                        {formatShortDate(
                                                            payout.requestedAt,
                                                        )}
                                                        {' • '}
                                                        {payout.sequenceLabel}
                                                    </span> */}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 align-top">
                                                <span className="font-body text-body-sm whitespace-nowrap text-warm-brown">
                                                    {
                                                        payout.destination
                                                            .provider
                                                    }{' '}
                                                    {maskAccountIdentifier(
                                                        payout.destination
                                                            .accountIdentifier,
                                                        payout.destination
                                                            .method,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 align-top">
                                                <span className="font-headline text-title-md whitespace-nowrap text-warm-brown tabular-nums">
                                                    {formatCurrency(
                                                        payout.amount,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 align-top">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-savings-bg px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap text-savings-green">
                                                    {payoutStatusLabel(
                                                        payout.status,
                                                    )}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {pageLinks.length > 1 ? (
                            <nav
                                aria-label="Paginasi payout"
                                className="flex items-center justify-center gap-2"
                            >
                                {pageLinks.map((link) => (
                                    <Link
                                        key={`${link.label}-${link.url}`}
                                        href={link.url ?? '#'}
                                        preserveState
                                        className={cn(
                                            'min-w-9 rounded border px-3 py-1.5 text-center font-body text-label-sm tabular-nums',
                                            link.active
                                                ? 'border-harvest-amber bg-harvest-amber text-on-harvest-amber'
                                                : 'border-card-border bg-light-surface-container-lowest text-warm-brown',
                                        )}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        ) : null}
                    </div>

                    <aside className="hidden rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm lg:col-span-4 lg:block">
                        {selected ? (
                            <PayoutDetailPanel payout={selected} />
                        ) : (
                            <p className="font-body text-body-sm text-medium-brown">
                                Pilih payout untuk melihat detailnya.
                            </p>
                        )}
                    </aside>
                </div>
            )}
        </section>
    );
}
