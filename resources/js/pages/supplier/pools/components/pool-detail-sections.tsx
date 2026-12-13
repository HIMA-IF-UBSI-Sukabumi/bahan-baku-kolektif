import { Link } from '@inertiajs/react';
import { Badge } from '@/components/badge';
import supplier from '@/routes/supplier';
import type {
    Participant,
    PoolActivity,
    PoolShowData,
    ShippingSummary,
} from '../types';
import {
    formatDate,
    formatDateTime,
    formatRupiah,
    poolStatusInfo,
} from '../utils';

export function ProgressCard({ pool }: { pool: PoolShowData }) {
    const status = poolStatusInfo(pool.status);
    const percent = Math.min(
        100,
        Math.round((pool.currentQuantity / pool.targetQuantity) * 100),
    );

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                        {pool.title}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {pool.product?.name ?? '-'} • Kode harga{' '}
                        <span className="tabular-nums">
                            {formatRupiah(pool.poolPrice)}
                        </span>
                    </p>
                </div>
                <Badge tone={status.tone}>{status.label}</Badge>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface-container">
                <div
                    className="h-full rounded-full bg-harvest-amber"
                    style={{ width: `${percent}%` }}
                />
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                        Batas Deadline
                    </p>
                    <p className="font-body text-body-sm text-warm-brown tabular-nums">
                        {formatDate(pool.deadline)}
                    </p>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                        Terbayar / Target
                    </p>
                    <p className="font-body text-body-sm text-warm-brown tabular-nums">
                        {pool.paidQuantity} / {pool.targetQuantity}
                    </p>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                        Total Peserta
                    </p>
                    <p className="font-body text-body-sm text-warm-brown tabular-nums">
                        {pool.currentQuantity} UMKM
                    </p>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                        MOQ
                    </p>
                    <p className="font-body text-body-sm text-warm-brown tabular-nums">
                        {pool.minQuantity} {pool.product?.unit ?? ''}
                    </p>
                </div>
            </div>
        </section>
    );
}

export function PoolActions({
    pool,
    onExtend,
}: {
    pool: PoolShowData;
    onExtend: () => void;
}) {
    return (
        <section className="flex flex-wrap items-center gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-5">
            {pool.canLock ? (
                <Link
                    href={supplier.pools.lock.url(pool.id)}
                    method="post"
                    as="button"
                    className="rounded bg-savings-green px-4 py-2.5 font-body text-label-lg text-light-on-primary"
                >
                    Tutup Pool
                </Link>
            ) : null}
            {pool.canExtendDeadline ? (
                <button
                    type="button"
                    onClick={onExtend}
                    className="rounded border border-amber-gold bg-pale-cream px-4 py-2.5 font-body text-label-lg text-on-amber-gold"
                >
                    Perpanjang Deadline
                </button>
            ) : null}
            {pool.canEdit ? (
                <Link
                    href={supplier.pools.edit.url(pool.id)}
                    className="rounded border border-card-border px-4 py-2.5 font-body text-label-lg text-warm-brown"
                >
                    Edit Pool
                </Link>
            ) : null}
            {pool.status === 'PROCESSING' || pool.status === 'LOCKED' ? (
                <Link
                    href={supplier.deliveries.index.url()}
                    className="rounded border border-card-border px-4 py-2.5 font-body text-label-lg text-warm-brown"
                >
                    Kelola Pengiriman
                </Link>
            ) : null}
            {pool.status === 'COMPLETED' ? (
                <Link
                    href={supplier.payouts.index.url()}
                    className="rounded border border-card-border px-4 py-2.5 font-body text-label-lg text-warm-brown"
                >
                    Lihat Payout
                </Link>
            ) : null}
        </section>
    );
}

export function ParticipantTable({
    participants,
}: {
    participants: Participant[];
}) {
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                Peserta ({participants.length})
            </h2>

            {participants.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Belum ada peserta yang bergabung.
                </p>
            ) : (
                <>
                    <ul className="flex flex-col gap-2 lg:hidden">
                        {participants.map((participant) => (
                            <li
                                key={participant.id}
                                className="flex items-center justify-between gap-2 rounded border border-card-border bg-pale-cream p-3"
                            >
                                <div className="min-w-0">
                                    <p className="font-body text-body-sm text-warm-brown">
                                        {participant.customerName}
                                    </p>
                                    <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                        {participant.quantity} •{' '}
                                        {formatDate(participant.joinedAt)}
                                    </p>
                                </div>
                                <Badge tone="neutral">
                                    {participant.status}
                                </Badge>
                            </li>
                        ))}
                    </ul>

                    <div className="hidden overflow-x-auto lg:block">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-card-border font-body text-label-sm text-light-on-surface-variant">
                                    <th className="py-2.5 pr-3">Customer</th>
                                    <th className="py-2.5 pr-3">Qty</th>
                                    <th className="py-2.5 pr-3">Status</th>
                                    <th className="py-2.5">Waktu Bayar</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-card-border font-body text-body-sm">
                                {participants.map((participant) => (
                                    <tr key={participant.id}>
                                        <td className="py-3 pr-3 text-warm-brown">
                                            {participant.customerName}
                                        </td>
                                        <td className="py-3 pr-3 tabular-nums">
                                            {participant.quantity}
                                        </td>
                                        <td className="py-3 pr-3">
                                            <Badge tone="neutral">
                                                {participant.status}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-light-on-surface-variant tabular-nums">
                                            {formatDateTime(
                                                participant.joinedAt,
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </section>
    );
}

export function ShippingSummaryCard({
    summary,
    percent,
}: {
    summary: ShippingSummary;
    percent: number;
}) {
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                Ringkasan Ongkir
            </h2>
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Estimasi Total
                </span>
                <span className="font-body text-body-md text-warm-brown tabular-nums">
                    {formatRupiah(summary.estimatedTotal)}
                </span>
            </div>
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Porsi Supplier ({percent}%)
                </span>
                <span className="font-body text-body-md text-savings-green tabular-nums">
                    {formatRupiah(summary.supplierAmount)}
                </span>
            </div>
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Porsi Customer
                </span>
                <span className="font-body text-body-md text-warm-brown tabular-nums">
                    {formatRupiah(summary.customerAmount)}
                </span>
            </div>
        </section>
    );
}

export function ActivityTimeline({
    activities,
}: {
    activities: PoolActivity[];
}) {
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                Aktivitas Pool
            </h2>
            <ul className="flex flex-col gap-2">
                {activities.map((activity) => (
                    <li
                        key={activity.id}
                        className="flex items-start justify-between gap-3 border-b border-card-border/70 pb-2 last:border-0 last:pb-0"
                    >
                        <span className="font-body text-body-sm text-warm-brown">
                            {activity.title}
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                            {formatDateTime(activity.occurredAt)}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
