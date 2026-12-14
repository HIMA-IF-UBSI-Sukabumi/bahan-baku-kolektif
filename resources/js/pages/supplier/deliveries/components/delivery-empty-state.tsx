import { Package } from 'lucide-react';

export function DeliveryEmptyState() {
    return (
        <section className="flex flex-col items-center gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm lg:p-8">
            <span className="flex size-16 items-center justify-center rounded-lg border border-card-border bg-pale-cream text-harvest-amber">
                <Package className="size-8" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-title-md text-warm-brown">
                Belum ada pesanan yang perlu dikirim
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
                Pesanan akan muncul di sini setelah pool mencapai MOQ dan
                ditutup.
            </p>
        </section>
    );
}
