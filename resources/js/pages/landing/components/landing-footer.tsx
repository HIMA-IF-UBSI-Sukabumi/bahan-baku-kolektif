import { ShoppingBasket } from 'lucide-react';

interface LandingFooterProps {
    appName: string;
}

export function LandingFooter({ appName }: LandingFooterProps) {
    const brandName = appName || 'BahanBakuKolektif';

    return (
        <footer className="px-gutter-md bg-warm-brown py-10 text-on-warm-brown lg:px-0 lg:py-12">
            <div className="lg:gap-gutter-xl lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 gap-6 border-b border-harvest-amber pb-8 lg:grid-cols-12">
                <div className="flex flex-col gap-3 lg:col-span-5">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded bg-harvest-amber text-on-harvest-amber">
                            <ShoppingBasket
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <span className="font-headline text-title-lg text-on-warm-brown">
                            {brandName}
                        </span>
                    </div>
                    <p className="max-w-sm font-body text-body-sm text-pale-cream">
                        Platform belanja bahan baku kolektif untuk UMKM kuliner
                        Indonesia. Harga grosir langsung dari supplier
                        terverifikasi.
                    </p>
                </div>

                <div className="flex flex-col gap-2.5 lg:col-span-3">
                    <h3 className="font-body text-label-lg text-on-warm-brown">
                        Navigasi
                    </h3>
                    <a
                        href="#cara-kerja"
                        className="font-body text-body-sm text-pale-cream hover:underline"
                    >
                        Cara Kerja
                    </a>
                    <a
                        href="#pool-aktif"
                        className="font-body text-body-sm text-pale-cream hover:underline"
                    >
                        Pool Aktif
                    </a>
                    <a
                        href="#untuk-supplier"
                        className="font-body text-body-sm text-pale-cream hover:underline"
                    >
                        Untuk Supplier
                    </a>
                </div>

                <div className="flex flex-col gap-2.5 lg:col-span-4">
                    <h3 className="font-body text-label-lg text-on-warm-brown">
                        Kontak
                    </h3>
                    <p className="font-body text-body-sm text-pale-cream">
                        halo@bahanbakukolektif.id
                    </p>
                    <p className="font-body text-body-sm text-pale-cream tabular-nums">
                        WhatsApp: +62 811-2345-6789
                    </p>
                    <p className="font-body text-body-sm text-pale-cream">
                        Jakarta Selatan, Indonesia
                    </p>
                </div>
            </div>

            <div className="lg:px-gutter-lg mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 pt-6 sm:flex-row sm:items-center">
                <p className="font-body text-body-sm text-pale-cream">
                    &copy; 2026 {brandName}. Seluruh hak cipta dilindungi.
                </p>
                <p className="font-body text-body-sm text-pale-cream">
                    Syarat &amp; Ketentuan &middot; Kebijakan Privasi
                </p>
            </div>
        </footer>
    );
}
