import { Link } from '@inertiajs/react';
import { Store } from 'lucide-react';
import { dashboard, register } from '@/routes';

interface SupplierSectionProps {
    isAuthenticated: boolean;
}

export function SupplierSection({ isAuthenticated }: SupplierSectionProps) {
    return (
        <section
            id="untuk-supplier"
            className="px-gutter-md bg-warm-cream py-10 lg:px-0 lg:py-16"
        >
            <div className="lg:px-gutter-lg mx-auto max-w-7xl">
                <div className="lg:gap-gutter-xl grid grid-cols-1 items-center gap-6 rounded-lg border border-card-border bg-pale-cream p-6 lg:grid-cols-12 lg:p-10">
                    <div className="flex flex-col gap-3 lg:col-span-8 lg:gap-4">
                        <span className="font-body text-label-sm tracking-wider text-warm-brown uppercase">
                            Kemitraan Supplier &amp; Produsen
                        </span>
                        <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                            Untuk Supplier: Jual Volume Grosir Tanpa Repot Cari
                            Pembeli Satu-Satu
                        </h2>
                        <p className="max-w-prose font-body text-body-md text-light-on-surface">
                            Buat daftar produk, tentukan MOQ dan subsidi ongkir
                            (0–100%), lalu biarkan sistem kami mengumpulkan
                            order kolektif dari puluhan UMKM kuliner sekaligus.
                        </p>
                    </div>
                    <div className="flex lg:col-span-4 lg:justify-end">
                        <Link
                            href={
                                isAuthenticated
                                    ? dashboard.url()
                                    : register.url()
                            }
                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber sm:w-auto lg:py-2.5"
                        >
                            <Store className="h-4 w-4" aria-hidden="true" />
                            <span>Daftar Sebagai Supplier</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
