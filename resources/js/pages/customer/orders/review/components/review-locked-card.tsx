import { Lock } from 'lucide-react';

export function ReviewLockedCard() {
    return (
        <section className="flex items-center gap-3 rounded-lg border border-card-border bg-pale-cream p-4 shadow-sm sm:p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-light-on-surface-variant">
                <Lock className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-0.5">
                <p className="font-body text-body-md text-warm-brown">
                    Ulasan dapat ditulis setelah pesanan diterima.
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Selesaikan penerimaan pesanan terlebih dahulu.
                </p>
            </div>
        </section>
    );
}
