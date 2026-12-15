import { Truck } from 'lucide-react';

interface CourierEmptyStateProps {
    onAdd: () => void;
}

export function CourierEmptyState({ onAdd }: CourierEmptyStateProps) {
    return (
        <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm lg:p-6">
            <span className="flex size-16 items-center justify-center rounded-lg border border-card-border bg-pale-cream text-harvest-amber">
                <Truck className="size-8" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Belum ada kurir sendiri
                </h2>
                <p className="font-body text-body-sm text-medium-brown">
                    Tambahkan armada pengiriman internalmu agar dapat dipilih
                    saat memproses pesanan pool.
                </p>
            </div>
            <button
                type="button"
                onClick={onAdd}
                className="rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover"
            >
                Tambah Kurir
            </button>
        </section>
    );
}
