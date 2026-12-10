import { RefreshCw, ShoppingBasket } from 'lucide-react';

interface PoolEmptyStateProps {
    onReset: () => void;
}

export function PoolEmptyState({ onReset }: PoolEmptyStateProps) {
    return (
        <section className="flex flex-col items-center gap-4 rounded-lg border border-card-border bg-pale-cream p-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-harvest-amber">
                <ShoppingBasket className="size-8" aria-hidden="true" />
            </span>

            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-warm-brown">
                    Belum ada pool yang cocok
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Coba ubah kata kunci pencarian atau reset filter yang aktif.
                </p>
            </div>

            <button
                type="button"
                onClick={onReset}
                className="inline-flex cursor-pointer items-center gap-2 rounded bg-harvest-amber px-6 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors duration-state-change ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
            >
                <RefreshCw className="size-4" aria-hidden="true" />
                <span>Reset filter</span>
            </button>
        </section>
    );
}
