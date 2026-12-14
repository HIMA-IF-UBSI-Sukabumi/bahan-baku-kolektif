import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import supplier from '@/routes/supplier';
import type { CourierOption } from '../detail.types';

interface CourierResiFormProps {
    id: string;
    courierId: string;
    couriers: CourierOption[];
    trackingNumber: string | null;
    estimatedArrival: string;
}

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown lg:px-3.5';

export function CourierResiForm({
    id,
    courierId,
    couriers,
    trackingNumber,
    estimatedArrival,
}: CourierResiFormProps) {
    const form = useForm({
        courier_id: courierId,
        tracking_number: trackingNumber ?? '',
        estimated_arrival: estimatedArrival,
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.patch(supplier.deliveries.updateDetails.url(id), {
            preserveState: true,
        });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="font-body text-label-lg text-warm-brown">
                        Kurir
                    </label>
                    <select
                        value={form.data.courier_id}
                        onChange={(event) =>
                            form.setData('courier_id', event.target.value)
                        }
                        className={inputClass}
                    >
                        {couriers.map((courier) => (
                            <option key={courier.id} value={courier.id}>
                                {courier.name} (
                                {courier.type === 'SUPPLIER'
                                    ? 'Kurir Saya'
                                    : 'Platform'}
                                )
                            </option>
                        ))}
                    </select>
                    {form.errors.courier_id ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {form.errors.courier_id}
                        </p>
                    ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="font-body text-label-lg text-warm-brown">
                        Nomor Resi
                    </label>
                    <input
                        type="text"
                        value={form.data.tracking_number}
                        onChange={(event) =>
                            form.setData('tracking_number', event.target.value)
                        }
                        className={`${inputClass} font-mono text-mono-md tabular-nums`}
                    />
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label className="font-body text-label-lg text-warm-brown">
                    Estimasi Tiba
                </label>
                <input
                    type="date"
                    value={form.data.estimated_arrival}
                    onChange={(event) =>
                        form.setData('estimated_arrival', event.target.value)
                    }
                    className={`${inputClass} tabular-nums`}
                />
            </div>

            <button
                type="submit"
                disabled={form.processing}
                className="self-start rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber disabled:opacity-50"
            >
                Simpan Detail
            </button>
        </form>
    );
}
