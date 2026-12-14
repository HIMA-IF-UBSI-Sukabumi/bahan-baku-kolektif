import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import supplier from '@/routes/supplier';
import { cn } from '@/lib/utils';

const inputClass =
    'rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-warm-brown';

export function TrackingUpdateForm({ deliveryId }: { deliveryId: string }) {
    const form = useForm({
        status_label: '',
        location: '',
        description: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(supplier.deliveries.addTracking.url(deliveryId), {
            preserveState: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <form
            onSubmit={submit}
            className="flex flex-col gap-3 rounded-lg border border-card-border bg-pale-cream p-4"
        >
            <span className="font-body text-label-lg text-warm-brown">
                + Tambah Update Tracking
            </span>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                <input
                    type="text"
                    value={form.data.status_label}
                    onChange={(event) =>
                        form.setData('status_label', event.target.value)
                    }
                    placeholder="Status (mis. Tiba di Hub)"
                    aria-label="Status update tracking"
                    className={inputClass}
                />
                <input
                    type="text"
                    value={form.data.location}
                    onChange={(event) =>
                        form.setData('location', event.target.value)
                    }
                    placeholder="Lokasi (mis. Serpong)"
                    aria-label="Lokasi update tracking"
                    className={inputClass}
                />
            </div>
            <div className="flex flex-col gap-2.5 lg:flex-row">
                <input
                    type="text"
                    value={form.data.description}
                    onChange={(event) =>
                        form.setData('description', event.target.value)
                    }
                    placeholder="Deskripsi update..."
                    aria-label="Deskripsi update tracking"
                    className={cn(inputClass, 'w-full lg:flex-1')}
                />
                <button
                    type="submit"
                    disabled={form.processing}
                    className="w-full shrink-0 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber disabled:opacity-50 lg:w-auto"
                >
                    Simpan Update
                </button>
            </div>
        </form>
    );
}
