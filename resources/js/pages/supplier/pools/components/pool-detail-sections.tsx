import { Link } from '@inertiajs/react';
import { CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/badge';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type {
    Participant,
    PoolActivity,
    PoolShowData,
    ShippingSummary,
} from '../types';
import {
    formatDateTime,
    formatRemaining,
    formatRupiah,
    poolImageUrl,
    poolStatusInfo,
} from '../utils';

function StatBox({
    label,
    value,
    tone = 'default',
}: {
    label: string;
    value: string;
    tone?: 'default' | 'positive' | 'warning';
}) {
    return (
        <div className="flex flex-col gap-1 rounded-lg border border-card-border bg-pale-cream p-3 lg:p-4">
            <span className="font-body text-label-sm text-light-on-surface-variant">
                {label}
            </span>
            <span
                className={cn(
                    'font-headline text-title-md tabular-nums lg:text-title-lg',
                    tone === 'positive'
                        ? 'text-savings-green'
                        : tone === 'warning'
                          ? 'text-amber-hover'
                          : 'text-warm-brown',
                )}
            >
                {value}
            </span>
        </div>
    );
}

export function PoolIdentityCard({ pool }: { pool: PoolShowData }) {
    const status = poolStatusInfo(pool.status);
    const image = poolImageUrl(pool.imagePath);

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:p-6">
            <div className="flex min-w-0 items-center gap-3 lg:gap-4">
                {image ? (
                    <img
                        src={image}
                        alt={pool.title}
                        className="size-14 shrink-0 rounded-lg border border-card-border object-cover lg:size-16"
                    />
                ) : (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-card-border bg-pale-cream font-headline text-title-lg text-harvest-amber lg:size-16">
                        {pool.title.charAt(0).toUpperCase()}
                    </span>
                )}

                <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="font-headline text-title-lg text-warm-brown lg:text-headline-md">
                            {pool.title}
                        </h1>
                        <span className="hidden lg:inline-flex">
                            <Badge tone={status.tone}>{status.label}</Badge>
                        </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {/* TODO: CODE POOL DIAMBIL DARI ID ASLI DI DB, BUTUH TINDAKAN APAKAH AKAN TETAP DITAMPILKAN ATAU DIGANTI DENGAN YANG LAIN NANTI */}
                        {pool.code} • Harga Pool {formatRupiah(pool.poolPrice)}{' '}
                        ( Retail {formatRupiah(pool.retailPriceSnapshot)})
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums lg:hidden">
                        {formatRemaining(pool.deadline)}
                    </p>
                </div>
            </div>

            <div className="hidden items-center gap-2.5 rounded-lg border border-card-border bg-pale-cream px-4 py-2.5 lg:flex">
                <Clock
                    className="size-5 text-harvest-amber"
                    aria-hidden="true"
                />
                <div className="flex flex-col">
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                        Batas Deadline
                    </span>
                    <span className="font-body text-label-lg text-warm-brown tabular-nums">
                        {formatRemaining(pool.deadline)}
                    </span>
                </div>
            </div>
        </section>
    );
}

export function ProgressCard({ pool }: { pool: PoolShowData }) {
    const percent = Math.min(
        100,
        Math.round((pool.paidQuantity / pool.targetQuantity) * 100),
    );
    const moqPercent = Math.min(
        100,
        Math.round((pool.minQuantity / pool.targetQuantity) * 100),
    );

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-5 lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    Progres Kuantitas Pool
                </h2>
                <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                    {pool.paidQuantity} / {pool.targetQuantity}{' '}
                    {pool.product?.unit ?? ''} terbayar, MOQ {pool.minQuantity},
                    target {pool.targetQuantity}
                </span>
            </div>

            <div
                className="relative h-3 w-full overflow-hidden rounded-full bg-light-surface-container lg:h-4"
                role="progressbar"
                aria-valuenow={pool.paidQuantity}
                aria-valuemin={0}
                aria-valuemax={pool.targetQuantity}
            >
                <div
                    className="h-full rounded-full bg-savings-green"
                    style={{ width: `${percent}%` }}
                />
                <div
                    className="absolute top-0 bottom-0 w-1 bg-warm-brown"
                    style={{ left: `${moqPercent}%` }}
                    title={`MOQ ${pool.minQuantity}`}
                />
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                <StatBox
                    label="Total Peserta"
                    value={`${pool.participantsCount} UMKM`}
                />
                <StatBox
                    label="Kuantitas Terbayar"
                    value={`${pool.paidQuantity} ${pool.product?.unit ?? ''}`}
                    tone="positive"
                />
                <StatBox
                    label="Reservasi (Belum Bayar)"
                    value={`${pool.reservedQuantity} ${pool.product?.unit ?? ''}`}
                    tone="warning"
                />
                <StatBox
                    label="Total Nilai Pesanan"
                    value={formatRupiah(pool.totalOrderValue)}
                />
            </div>
        </section>
    );
}

export function ActionBanner({
    pool,
    onExtend,
}: {
    pool: PoolShowData;
    onExtend: () => void;
}) {
    if (pool.canLock) {
        return (
            <section className="flex flex-col gap-3 rounded-lg border border-savings-green bg-savings-bg p-4 lg:flex-row lg:items-center lg:justify-between lg:p-5">
                <div className="flex items-start gap-2.5">
                    <CheckCircle
                        className="mt-0.5 size-4 shrink-0 text-savings-green lg:size-5"
                        aria-hidden="true"
                    />
                    <div className="flex flex-col gap-0.5">
                        <span className="font-body text-label-lg text-savings-green">
                            MOQ Tercapai
                        </span>
                        <p className="font-body text-body-md text-warm-brown">
                            MOQ tercapai! Kamu bisa menutup pool kapan saja,
                            termasuk setelah deadline.
                        </p>
                    </div>
                </div>
                <Link
                    href={supplier.pools.lock.url(pool.id)}
                    method="post"
                    as="button"
                    className="w-full shrink-0 rounded bg-harvest-amber px-5 py-3 text-center font-body text-label-lg text-on-harvest-amber lg:w-auto"
                >
                    Tutup Pool
                </Link>
            </section>
        );
    }

    if (pool.canExtendDeadline) {
        return (
            <section className="flex flex-col gap-3 rounded-lg border border-amber-gold bg-pale-cream p-4 lg:flex-row lg:items-center lg:justify-between lg:p-5">
                <div className="flex items-start gap-2.5">
                    <Clock
                        className="mt-0.5 size-4 shrink-0 text-on-amber-gold lg:size-5"
                        aria-hidden="true"
                    />
                    <p className="font-body text-body-sm text-warm-brown">
                        Deadline terlewat sebelum MOQ. Perpanjang dalam 24 jam
                        atau semua dana peserta direfund otomatis.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onExtend}
                    className="w-full shrink-0 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber lg:w-auto"
                >
                    Perpanjang Deadline
                </button>
            </section>
        );
    }

    return null;
}

export function PoolActions({ pool }: { pool: PoolShowData }) {
    const links: Array<{ label: string; href: string }> = [];

    if (pool.canEdit) {
        links.push({
            label: 'Edit Pool',
            href: supplier.pools.edit.url(pool.id),
        });
    }
    if (pool.status === 'PROCESSING' || pool.status === 'LOCKED') {
        links.push({
            label: 'Kelola Pengiriman',
            href: supplier.deliveries.index.url(),
        });
    }
    if (pool.status === 'COMPLETED') {
        links.push({
            label: 'Lihat Payout',
            href: supplier.payouts.index.url(),
        });
    }

    if (links.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-wrap items-center gap-2">
            {links.map((link) => (
                <Link
                    key={link.label}
                    href={link.href}
                    className="rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-warm-brown"
                >
                    {link.label}
                </Link>
            ))}
        </section>
    );
}

export function ParticipantTable({
    participants,
}: {
    participants: Participant[];
}) {
    const [filter, setFilter] = useState('ALL');
    const visible = participants.filter((participant) =>
        filter === 'ALL' ? true : participant.status === filter,
    );

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    Peserta ({participants.length})
                </h2>
                <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    aria-label="Filter status peserta"
                    className="rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-warm-brown"
                >
                    <option value="ALL">Semua Status</option>
                    <option value="PENDING_PAYMENT">Menunggu Bayar</option>
                    <option value="PAID">Dibayar</option>
                    <option value="FULFILLING">Dikirim</option>
                    <option value="DELIVERY_ISSUE">Kendala Pengiriman</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="REFUNDED">Refunded</option>
                </select>
            </div>

            {visible.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Belum ada peserta yang bergabung.
                </p>
            ) : (
                <>
                    <ul className="flex flex-col gap-2 lg:hidden">
                        {visible.map((participant) => (
                            <li
                                key={participant.id}
                                className="flex flex-col gap-1.5 rounded-lg border border-card-border bg-pale-cream p-3.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-body text-label-lg text-warm-brown">
                                        {participant.customerName}
                                    </span>
                                    <Badge tone="neutral">
                                        {participant.status}
                                    </Badge>
                                </div>
                                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                    {participant.quantity} • {participant.city}{' '}
                                    • {formatRupiah(participant.totalAmount)}
                                </span>
                                <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                    {formatDateTime(participant.joinedAt)}
                                </span>
                            </li>
                        ))}
                    </ul>

                    <div className="hidden overflow-x-auto lg:block">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-card-border font-body text-label-sm text-light-on-surface-variant">
                                    <th className="py-2.5 pr-2 whitespace-nowrap">
                                        Customer
                                    </th>
                                    <th className="py-2.5 pr-2 whitespace-nowrap">
                                        Qty
                                    </th>
                                    <th className="py-2.5 pr-2 whitespace-nowrap">
                                        Kota
                                    </th>
                                    <th className="py-2.5 pr-2 whitespace-nowrap">
                                        Total Bayar
                                    </th>
                                    <th className="py-2.5 pr-2 whitespace-nowrap">
                                        Status
                                    </th>
                                    <th className="py-2.5 text-right whitespace-nowrap">
                                        Waktu Bayar
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-card-border font-body text-body-sm">
                                {visible.map((participant) => (
                                    <tr key={participant.id}>
                                        <td className="py-3 pr-2 font-body text-label-lg whitespace-nowrap text-warm-brown">
                                            {participant.customerName}
                                        </td>
                                        <td className="py-3 pr-2 whitespace-nowrap text-warm-brown tabular-nums">
                                            {participant.quantity}
                                        </td>
                                        <td className="py-3 pr-2 whitespace-nowrap text-light-on-surface-variant">
                                            {participant.city}
                                        </td>
                                        <td className="py-3 pr-2 whitespace-nowrap text-warm-brown tabular-nums">
                                            {formatRupiah(
                                                participant.totalAmount,
                                            )}
                                        </td>
                                        <td className="py-3 pr-2">
                                            <Badge tone="neutral">
                                                {participant.status}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right whitespace-nowrap text-light-on-surface-variant tabular-nums">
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
                <span className="font-body text-label-lg text-warm-brown tabular-nums">
                    {formatRupiah(summary.estimatedTotal)}
                </span>
            </div>
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Supplier ({percent}%) / Customer
                </span>
                <span className="font-body text-label-lg text-savings-green tabular-nums">
                    {formatRupiah(summary.supplierAmount)}
                </span>
            </div>
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Porsi Customer
                </span>
                <span className="font-body text-label-lg text-warm-brown tabular-nums">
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
