import { router } from '@inertiajs/react';
import { Trash2, Truck } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { toggleActive as toggleCourierActive } from '@/actions/App/Http/Controllers/Supplier/CourierController';
import { CourierDeleteDialog } from './courier-delete-dialog';
import type { SupplierCourier } from '../types';

interface CourierCardProps {
    courier: SupplierCourier;
    onEdit: (courier: SupplierCourier) => void;
}

export function CourierCard({ courier, onEdit }: CourierCardProps) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    const toggle = (): void => {
        router.patch(toggleCourierActive.url(courier.id), undefined, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <article className="flex h-full flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-5">
            <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                    {courier.logoUrl ? (
                        <img
                            src={courier.logoUrl}
                            alt={courier.courierName}
                            className="size-10 shrink-0 rounded-lg border border-card-border object-cover lg:size-12"
                        />
                    ) : (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-card-border bg-light-primary-container text-warm-brown lg:size-12">
                            <Truck
                                className={cn(
                                    'size-4 lg:size-5',
                                    !courier.isActive && 'text-medium-brown',
                                )}
                                aria-hidden="true"
                            />
                        </span>
                    )}
                    <div className="flex min-w-0 flex-col">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-headline text-title-md text-warm-brown">
                                {courier.courierName}
                            </h3>
                            <span className="shrink-0 rounded-full border border-card-border bg-light-primary-container px-2 py-0.5 font-body text-label-sm text-warm-brown">
                                Supplier
                            </span>
                        </div>
                        <span className="font-mono text-mono-md text-medium-brown">
                            {courier.courierCode ?? '-'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between gap-2">
                <span
                    className={cn(
                        'font-body text-label-sm',
                        courier.isActive
                            ? 'text-savings-green'
                            : 'text-medium-brown',
                    )}
                >
                    {courier.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
                <button
                    type="button"
                    role="switch"
                    aria-checked={courier.isActive}
                    aria-label={`${courier.isActive ? 'Nonaktifkan' : 'Aktifkan'} ${courier.courierName}`}
                    onClick={toggle}
                    className={cn(
                        'inline-flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors',
                        courier.isActive
                            ? 'bg-savings-green'
                            : 'bg-card-border',
                    )}
                >
                    <span
                        className={cn(
                            'size-5 rounded-full bg-light-surface-container-lowest transition-transform',
                            courier.isActive && 'translate-x-4',
                        )}
                    />
                </button>
            </div>

            {courier.description ? (
                <p
                    className={cn(
                        'font-body text-body-sm',
                        courier.isActive
                            ? 'text-warm-brown'
                            : 'text-medium-brown',
                    )}
                >
                    {courier.description}
                </p>
            ) : (
                <p className="font-body text-body-sm text-medium-brown">
                    Belum ada deskripsi kurir.
                </p>
            )}

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-card-border pt-3">
                <div className="flex flex-col gap-0.5">
                    {!courier.isActive ? (
                        <span className="font-body text-label-sm text-medium-brown">
                            Sedang dinonaktifkan
                        </span>
                    ) : null}
                    <span className="font-body text-label-sm text-medium-brown tabular-nums">
                        {courier.activeDeliveryCount === 0
                            ? 'Tidak ada pengiriman aktif'
                            : `Dipakai di ${courier.activeDeliveryCount} pengiriman aktif`}
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onEdit(courier)}
                        className="rounded border border-card-border bg-pale-cream px-3 py-2 font-body text-label-lg whitespace-nowrap text-warm-brown lg:px-3.5"
                    >
                        Ubah
                    </button>
                    {courier.canDelete ? (
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded border border-danger-red bg-light-surface-container-lowest px-3 py-2 font-body text-label-lg whitespace-nowrap text-danger-red lg:px-3.5"
                        >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Hapus
                        </button>
                    ) : courier.isActive ? (
                        <button
                            type="button"
                            onClick={toggle}
                            className="rounded border border-danger-red bg-light-surface-container-lowest px-3 py-2 font-body text-label-lg whitespace-nowrap text-danger-red lg:px-3.5"
                        >
                            Nonaktifkan
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={toggle}
                            className="rounded bg-savings-green px-3 py-2 font-body text-label-lg whitespace-nowrap text-light-on-primary lg:px-3.5"
                        >
                            Aktifkan
                        </button>
                    )}
                </div>
            </div>

            {deleteOpen ? (
                <CourierDeleteDialog
                    courier={courier}
                    onClose={() => setDeleteOpen(false)}
                />
            ) : null}
        </article>
    );
}
