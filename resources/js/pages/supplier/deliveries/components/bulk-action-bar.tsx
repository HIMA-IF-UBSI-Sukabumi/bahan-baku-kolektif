import { router } from '@inertiajs/react';
import { useState } from 'react';
import supplier from '@/routes/supplier';
import type { CourierOption } from '../types';

interface BulkActionBarProps {
    selectedIds: string[];
    couriers: CourierOption[];
    onClear: () => void;
}

export function BulkActionBar({
    selectedIds,
    couriers,
    onClear,
}: BulkActionBarProps) {
    const [showCourier, setShowCourier] = useState(false);
    const [courierId, setCourierId] = useState('');

    if (selectedIds.length === 0) {
        return null;
    }

    const markReady = (): void => {
        router.post(
            supplier.deliveries.bulkReady.url(),
            { ids: selectedIds },
            {
                preserveState: true,
                onSuccess: onClear,
            },
        );
    };

    const assignCourier = (): void => {
        if (!courierId) {
            return;
        }

        router.patch(
            supplier.deliveries.bulkCourier.url(),
            { ids: selectedIds, courier_id: courierId },
            {
                preserveState: true,
                onSuccess: () => {
                    setShowCourier(false);
                    onClear();
                },
            },
        );
    };

    return (
        <section className="flex flex-col gap-2 rounded-lg border border-harvest-amber bg-light-primary-container px-3 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:px-5">
            <span className="font-body text-label-sm text-warm-brown tabular-nums lg:text-label-lg">
                {selectedIds.length} dipilih
            </span>

            <div className="flex flex-wrap items-center gap-1.5 lg:gap-2.5">
                <button
                    type="button"
                    onClick={() => setShowCourier((open) => !open)}
                    className="rounded border border-card-border bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-label-sm text-warm-brown lg:px-4 lg:py-2 lg:text-label-lg"
                >
                    Pilih Kurir
                </button>
                <button
                    type="button"
                    onClick={markReady}
                    className="rounded bg-harvest-amber px-2.5 py-1.5 font-body text-label-sm text-on-harvest-amber lg:px-5 lg:py-3 lg:text-label-lg"
                >
                    Tandai Siap Kirim
                </button>
            </div>

            {showCourier ? (
                <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
                    <select
                        value={courierId}
                        onChange={(event) => setCourierId(event.target.value)}
                        aria-label="Pilih kurir untuk terpilih"
                        className="min-w-0 flex-1 rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-warm-brown lg:w-56 lg:flex-none"
                    >
                        <option value="">Pilih kurir</option>
                        {couriers.map((courier) => (
                            <option key={courier.id} value={courier.id}>
                                {courier.name}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        onClick={assignCourier}
                        disabled={!courierId}
                        className="rounded bg-harvest-amber px-3 py-2 font-body text-label-sm text-on-harvest-amber disabled:opacity-50"
                    >
                        Simpan
                    </button>
                </div>
            ) : null}
        </section>
    );
}
