import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import supplier from '@/routes/supplier';
import type { RecentPool } from '../types';
import { formatDate, formatQuantity } from '../utils';
import { StatusBadge } from './status-badge';

interface RecentPoolsProps {
    pools: RecentPool[];
}

export function RecentPools({ pools }: RecentPoolsProps) {
    if (pools.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="font-headline text-title-lg text-warm-brown">
                    Pool Saya
                </h2>
                <Link
                    href={supplier.pools.index.url()}
                    className="inline-flex items-center gap-1 font-body text-label-lg text-harvest-amber hover:text-amber-hover"
                >
                    Lihat semua
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>

            <ul className="grid grid-cols-1 gap-3 md:hidden">
                {pools.map((pool) => (
                    <li
                        key={pool.id}
                        className="flex flex-col gap-2 rounded-xl border border-card-border bg-light-surface-container-lowest p-4"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <p className="font-body text-title-md text-warm-brown">
                                    {pool.title}
                                </p>
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    {pool.productName}
                                </p>
                            </div>
                            <StatusBadge status={pool.status} />
                        </div>
                        <p className="font-mono text-mono-md text-warm-brown tabular-nums">
                            {formatQuantity(pool.currentQuantity, pool.unit)} /{' '}
                            {formatQuantity(pool.targetQuantity, pool.unit)} ·
                            MOQ {formatQuantity(pool.minQuantity, pool.unit)}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                            <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                Batas {formatDate(pool.deadline)}
                            </p>
                            <Link
                                href={supplier.pools.show.url(pool.id)}
                                className="font-body text-label-lg text-harvest-amber"
                            >
                                Kelola
                            </Link>
                        </div>
                    </li>
                ))}
            </ul>

            <div className="hidden overflow-hidden rounded-xl border border-card-border bg-light-surface-container-lowest md:block">
                <table className="w-full text-left">
                    <thead className="border-b border-card-border bg-pale-cream">
                        <tr className="font-body text-label-sm text-light-on-surface-variant">
                            <th className="px-4 py-3 font-medium">Nama Pool</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 font-medium">
                                Progres MOQ / Target
                            </th>
                            <th className="px-4 py-3 font-medium">
                                Batas Waktu
                            </th>
                            <th className="px-4 py-3 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pools.map((pool) => (
                            <tr
                                key={pool.id}
                                className="border-b border-card-border/70 last:border-0"
                            >
                                <td className="px-4 py-3">
                                    <p className="font-body text-body-sm text-warm-brown">
                                        {pool.title}
                                    </p>
                                    <p className="font-body text-label-sm text-light-on-surface-variant">
                                        {pool.productName}
                                    </p>
                                </td>
                                <td className="px-4 py-3">
                                    <StatusBadge status={pool.status} />
                                </td>
                                <td className="px-4 py-3 font-mono text-mono-md text-warm-brown tabular-nums">
                                    {formatQuantity(
                                        pool.currentQuantity,
                                        pool.unit,
                                    )}{' '}
                                    /{' '}
                                    {formatQuantity(
                                        pool.targetQuantity,
                                        pool.unit,
                                    )}{' '}
                                    · MOQ{' '}
                                    {formatQuantity(
                                        pool.minQuantity,
                                        pool.unit,
                                    )}
                                </td>
                                <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                    {formatDate(pool.deadline)}
                                </td>
                                <td className="px-4 py-3">
                                    <Link
                                        href={supplier.pools.show.url(pool.id)}
                                        className="font-body text-label-lg text-harvest-amber"
                                    >
                                        Kelola
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
