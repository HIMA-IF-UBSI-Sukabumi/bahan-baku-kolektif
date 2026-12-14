import { BadgeCheck } from 'lucide-react';
import type { PoolDetailProps } from '../types';

interface PoolSupplierCardProps {
    supplier: PoolDetailProps['supplier'];
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

export function PoolSupplierCard({ supplier }: PoolSupplierCardProps) {
    return (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-5">
            <div className="flex min-w-0 items-center gap-3 lg:gap-4">
                {supplier.avatarUrl ? (
                    <img
                        src={supplier.avatarUrl}
                        alt={supplier.businessName}
                        className="size-11 shrink-0 rounded-md border border-card-border object-cover lg:size-14"
                    />
                ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-card-border bg-pale-cream font-headline text-title-md text-warm-brown lg:size-14 lg:text-title-lg">
                        {getInitials(supplier.businessName)}
                    </span>
                )}

                <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                        <h2 className="truncate font-body text-label-lg text-warm-brown lg:text-title-md">
                            {supplier.businessName}
                        </h2>
                        {supplier.isVerified ? (
                            <BadgeCheck
                                className="size-4 shrink-0 text-savings-green"
                                aria-hidden="true"
                            />
                        ) : null}
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {supplier.completedPoolCount} pool selesai
                    </p>
                </div>
            </div>

            {/* TODO: aktifkan setelah route profil publik supplier tersedia. */}
            <button
                type="button"
                disabled
                title="Profil supplier segera tersedia"
                className="shrink-0 cursor-not-allowed rounded border border-card-border bg-pale-cream px-3 py-2 font-body text-label-sm text-warm-brown opacity-80 lg:px-4 lg:text-label-lg"
            >
                Lihat Profil
            </button>
        </section>
    );
}
