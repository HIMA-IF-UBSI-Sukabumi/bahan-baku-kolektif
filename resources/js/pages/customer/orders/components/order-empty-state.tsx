import { Link } from '@inertiajs/react';
import { PackageSearch, RefreshCw, ShoppingBasket } from 'lucide-react';
import { index as poolsIndex } from '@/routes/customer/pools';

interface OrderEmptyStateProps {
    hasAnyOrders: boolean;
    onReset: () => void;
}

export function OrderEmptyState({
    hasAnyOrders,
    onReset,
}: OrderEmptyStateProps) {
    if (hasAnyOrders) {
        return (
            <section className="flex flex-col items-center gap-4 rounded-lg border border-card-border bg-pale-cream p-6 text-center sm:p-8">
                <span className="flex size-16 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-harvest-amber">
                    <PackageSearch className="size-8" aria-hidden="true" />
                </span>

                <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-title-md text-warm-brown sm:text-title-lg">
                        Pesanan tidak ditemukan
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Coba ubah kata kunci pencarian, status, atau rentang
                        tanggal yang dipilih.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onReset}
                    className="duration-state-change inline-flex cursor-pointer items-center gap-2 rounded bg-harvest-amber px-6 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    <span>Reset filter</span>
                </button>
            </section>
        );
    }

    return (
        <section className="flex flex-col items-center gap-4 rounded-lg border border-card-border bg-pale-cream p-6 text-center sm:p-8">
            <span className="flex size-16 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-harvest-amber">
                <ShoppingBasket className="size-8" aria-hidden="true" />
            </span>

            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-md text-warm-brown sm:text-title-lg">
                    Belum ada pesanan
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Mulai ikut pool pembelian kolektif untuk mendapatkan harga
                    bahan baku yang lebih hemat.
                </p>
            </div>

            <Link
                href={poolsIndex.url()}
                className="duration-state-change inline-flex items-center gap-2 rounded bg-harvest-amber px-6 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
            >
                <ShoppingBasket className="size-4" aria-hidden="true" />
                <span>Jelajah Pool</span>
            </Link>
        </section>
    );
}
