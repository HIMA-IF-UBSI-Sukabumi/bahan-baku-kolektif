import { Link } from '@inertiajs/react';
import { Package } from 'lucide-react';
import supplier from '@/routes/supplier';

export function ProductEmptyState() {
    return (
        <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm lg:p-8">
            <span className="flex size-20 items-center justify-center rounded-lg border border-card-border bg-pale-cream text-harvest-amber lg:size-24">
                <Package className="size-8 lg:size-10" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                Belum ada produk
            </h2>
            <p className="hidden font-body text-body-sm text-light-on-surface-variant lg:block">
                Tambahkan katalog bahan baku pertamamu untuk mulai membuka pool
                kolektif.
            </p>
            <Link
                href={supplier.products.create.url()}
                className="duration-state-change inline-flex w-full items-center justify-center rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover lg:w-auto"
            >
                Tambah Produk Pertama
            </Link>
        </section>
    );
}
