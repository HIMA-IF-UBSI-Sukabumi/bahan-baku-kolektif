import { ShoppingBasket } from 'lucide-react';

const backgroundImage = '/images/auth-sidebar-background.jpg';

export function BrandPanel() {
    return (
        <section className="relative hidden flex-col justify-between overflow-hidden bg-warm-brown p-12 text-on-warm-brown lg:flex">
            <img
                src={backgroundImage}
                alt="Bahan baku kuliner segar di dapur UMKM"
                className="absolute inset-0 h-full w-full object-cover"
            />
            <div
                className="absolute inset-0 bg-gradient-to-br from-harvest-amber/85 to-warm-brown/95"
                aria-hidden="true"
            />

            <div className="relative z-10 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-harvest-amber">
                    <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-headline text-title-lg text-light-on-primary">
                    BahanBakuKolektif
                </span>
            </div>

            <div className="relative z-10 my-auto flex max-w-md flex-col gap-4">
                <h1 className="font-display text-display-lg text-balance text-light-on-primary">
                    Selamat datang kembali
                </h1>
                <p className="font-body text-body-lg text-pretty text-pale-cream">
                    Lanjutkan belanja bahan baku kolektifmu.
                </p>
            </div>

            <div className="relative z-10">
                <p className="font-body text-body-sm text-pale-cream">
                    Harga grosir langsung dari supplier terverifikasi untuk UMKM
                    kuliner Indonesia.
                </p>
            </div>
        </section>
    );
}
