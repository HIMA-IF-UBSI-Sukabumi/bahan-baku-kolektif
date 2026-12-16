import { ShoppingBasket } from 'lucide-react';

interface LandingFooterProps {
    appName: string;
}

const FOOTER_LINKS = [
    { href: '#cara-kerja', label: 'Cara Kerja' },
    { href: '#pool-aktif', label: 'Pool Aktif' },
    { href: '#untuk-supplier', label: 'Untuk Supplier' },
] as const;

export function LandingFooter({ appName }: LandingFooterProps) {
    const brandName = appName || 'BahanBakuKolektif';

    return (
        <footer className="flex flex-col gap-6 bg-warm-brown px-4 py-8 text-on-warm-brown lg:block lg:px-6 lg:py-12">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 border-t border-harvest-amber pt-4 lg:grid-cols-12 lg:gap-8 lg:border-t-0 lg:border-b lg:pt-0 lg:pb-8">
                <div className="col-span-2 flex flex-col gap-3 lg:col-span-5">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded bg-harvest-amber text-on-harvest-amber lg:h-8 lg:w-8">
                            <ShoppingBasket
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <span className="font-headline text-title-md text-on-warm-brown lg:text-title-lg">
                            {brandName}
                        </span>
                    </div>
                    <p className="max-w-sm font-body text-body-sm text-pale-cream">
                        <span className="lg:hidden">
                            Belanja bahan baku kolektif langsung dari supplier
                            terverifikasi.
                        </span>
                        <span className="hidden lg:inline">
                            Platform belanja bahan baku kolektif untuk UMKM
                            kuliner Indonesia. Harga grosir langsung dari
                            supplier terverifikasi.
                        </span>
                    </p>
                </div>

                <div className="flex flex-col gap-2.5 lg:col-span-3">
                    <h3 className="font-body text-label-lg text-on-warm-brown">
                        Navigasi
                    </h3>
                    {FOOTER_LINKS.map(({ href, label }) => (
                        <a
                            key={href}
                            href={href}
                            className="font-body text-body-sm text-pale-cream hover:underline"
                        >
                            {label}
                        </a>
                    ))}
                </div>

                <div className="flex flex-col gap-2.5 lg:col-span-4">
                    <h3 className="font-body text-label-lg text-on-warm-brown">
                        Kontak
                    </h3>
                    <p className="font-body text-body-sm text-pale-cream overflow-auto whitespace-nowrap">
                        admin@bahanbakukolektif.id
                    </p>
                    <p className="font-body text-body-sm text-pale-cream tabular-nums">
                        <span className="lg:hidden">+62 811-2345-6789</span>
                        <span className="hidden lg:inline">
                            WhatsApp: +62 811-2345-6789
                        </span>
                    </p>
                    <p className="hidden font-body text-body-sm text-pale-cream lg:block">
                        Jakarta Selatan, Indonesia
                    </p>
                </div>
            </div>

            <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-harvest-amber pt-4 lg:flex-row lg:items-center lg:justify-between lg:border-t-0 lg:pt-6">
                <p className="font-body text-body-sm text-pale-cream">
                    &copy; 2026 {brandName}. Seluruh hak cipta dilindungi.
                </p>
                <p className="hidden font-body text-body-sm text-pale-cream lg:block">
                    Syarat &amp; Ketentuan &middot; Kebijakan Privasi
                </p>
            </div>
        </footer>
    );
}
