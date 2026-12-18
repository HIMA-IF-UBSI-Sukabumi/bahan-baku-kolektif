import { Link } from '@inertiajs/react';
import { Badge } from '@/components/badge';
import supplier from '@/routes/supplier';
import type { PoolListItem } from '../types';
import { formatDate, poolStatusInfo } from '../utils';

interface PoolTableProps {
    pools: PoolListItem[];
}

export function PoolTable({ pools }: PoolTableProps) {
    return (
        <section className="hidden overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm lg:block">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-card-border font-body text-label-sm text-light-on-surface-variant">
                            <th className="py-2.5 pr-3 whitespace-nowrap">
                                Nama Pool
                            </th>
                            <th className="py-2.5 pr-3 whitespace-nowrap">
                                Status
                            </th>
                            <th className="py-2.5 pr-3 whitespace-nowrap">
                                Progres Terbayar / Target
                            </th>
                            <th className="py-2.5 pr-3 whitespace-nowrap">
                                Batas Waktu
                            </th>
                            <th className="py-2.5 text-right whitespace-nowrap">
                                Aksi
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border font-body text-body-sm">
                        {pools.map((pool) => {
                            const status = poolStatusInfo(pool.status);

                            return (
                                <tr key={pool.id}>
                                    <td className="py-3.5 pr-3">
                                        <p className="font-body text-label-lg text-warm-brown">
                                            {pool.title}
                                        </p>
                                        <p className="font-body text-label-sm text-light-on-surface-variant">
                                            {pool.product?.name ?? '-'}
                                        </p>
                                    </td>
                                    <td className="py-3.5 pr-3">
                                        <Badge tone={status.tone}>
                                            {status.label}
                                        </Badge>
                                    </td>
                                    <td className="py-3.5 pr-3 font-mono text-mono-md text-warm-brown tabular-nums">
                                        {pool.paid_quantity} /{' '}
                                        {pool.target_quantity}{' '}
                                        {pool.product?.unit ?? ''} (MOQ{' '}
                                        {pool.min_quantity})
                                    </td>
                                    <td className="py-3.5 pr-3 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                        {formatDate(pool.deadline)}
                                    </td>
                                    <td className="py-3.5 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1">
                                            <Link
                                                href={supplier.pools.show.url(
                                                    pool.id,
                                                )}
                                                className="rounded border border-card-border bg-pale-cream px-3 py-1.5 font-body text-label-sm text-warm-brown"
                                            >
                                                Ubah
                                            </Link>
                                            <Link
                                                href={supplier.pools.edit.url(
                                                    pool.id,
                                                )}
                                                className="rounded border border-card-border px-3 py-1.5 font-body text-label-sm text-amber-hover"
                                            >
                                                Edit
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
