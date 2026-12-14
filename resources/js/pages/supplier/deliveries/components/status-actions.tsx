import { router } from '@inertiajs/react';
import supplier from '@/routes/supplier';
import type { DeliveryDetail } from '../detail.types';

const actions = [
    { value: 'READY_TO_SHIP', label: 'Tandai Siap Kirim' },
    { value: 'SHIPPED', label: 'Tandai Dikirim' },
    { value: 'IN_TRANSIT', label: 'Tandai Dalam Perjalanan' },
    { value: 'DELIVERED', label: 'Tandai Diterima' },
] as const;

export function StatusActions({
    delivery,
    onFail,
}: {
    delivery: DeliveryDetail;
    onFail: () => void;
}) {
    const update = (status: string): void => {
        router.patch(
            supplier.deliveries.updateStatus.url(delivery.id),
            { status },
            { preserveState: true },
        );
    };

    return (
        <div className="flex flex-col gap-2">
            <span className="font-body text-label-lg text-warm-brown">
                Perbarui Status Pengiriman
            </span>
            <div className="flex flex-wrap gap-2">
                {actions.map((action) => {
                    const enabled = delivery.nextStatuses.includes(
                        action.value,
                    );

                    return (
                        <button
                            key={action.value}
                            type="button"
                            disabled={!enabled}
                            onClick={() => update(action.value)}
                            className={
                                enabled
                                    ? 'rounded bg-harvest-amber px-3 py-2 font-body text-label-sm text-on-harvest-amber'
                                    : 'cursor-not-allowed rounded bg-pale-cream px-3 py-2 font-body text-label-sm text-light-on-surface-variant opacity-60'
                            }
                        >
                            {action.label}
                        </button>
                    );
                })}

                {delivery.canFail ? (
                    <button
                        type="button"
                        onClick={onFail}
                        className="rounded border border-danger-red bg-light-surface-container-lowest px-3 py-2 font-body text-label-sm text-danger-red"
                    >
                        Tandai Gagal
                    </button>
                ) : null}
            </div>
        </div>
    );
}
