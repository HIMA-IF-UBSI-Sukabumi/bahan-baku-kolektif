import { Link } from '@inertiajs/react';
import { Store } from 'lucide-react';
import { register } from '@/routes';

interface SupplierSectionProps {
    isAuthenticated: boolean;
    dashboardHref: string;
    authenticatedHref: string;
}

export function SupplierSection({
    isAuthenticated,
    dashboardHref,
    authenticatedHref,
}: SupplierSectionProps) {
    return (
        <section
            id="untuk-supplier"
            className="px-4 pb-10 md:pt-12 lg:px-6 lg:py-16"
        >
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-col gap-4 rounded-lg border border-card-border bg-pale-cream p-5 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:p-10">
                    <div className="flex flex-col gap-3 lg:col-span-8 lg:gap-4">
                        <span className="hidden font-body text-label-sm tracking-wider text-warm-brown uppercase lg:inline">
                            Kemitraan Supplier &amp; Produsen
                        </span>
                        <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                            <span className="lg:hidden">Untuk Supplier</span>
                            <span className="hidden lg:inline">
                                Untuk Supplier: Jual Volume Grosir Tanpa Repot
                                Cari Pembeli Satu-Satu
                            </span>
                        </h2>
                        <p className="max-w-prose font-body text-body-md text-light-on-surface">
                            <span className="lg:hidden">
                                Buat produk dan buka pool kolektif dengan MOQ
                                pilihan Anda. Jangkau puluhan UMKM kuliner dalam
                                satu pengiriman terjadwal.
                            </span>
                            <span className="hidden lg:inline">
                                Buat daftar produk, tentukan MOQ dan subsidi
                                ongkir (0–100%), lalu biarkan sistem kami
                                mengumpulkan order kolektif dari puluhan UMKM
                                kuliner sekaligus.
                            </span>
                        </p>
                    </div>
                    <div className="flex items-center lg:col-span-4 lg:justify-end">
                        <Link
                            href={
                                isAuthenticated ? dashboardHref : register.url()
                                isAuthenticated
                                    ? authenticatedHref
                                    : register.url()
                            }
                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber lg:w-auto lg:px-5"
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
