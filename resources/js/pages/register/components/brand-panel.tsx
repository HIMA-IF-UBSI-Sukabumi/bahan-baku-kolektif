import { ShoppingBasket } from 'lucide-react';

const backgroundImage = '/images/auth-sidebar-background.jpg';

export function BrandPanel({ isSupplier }: { isSupplier: boolean }) {
    return (
        <section className="relative hidden flex-col justify-between overflow-hidden bg-warm-brown p-12 text-on-warm-brown lg:flex">
            <img
                src={backgroundImage}
                alt="Bahan baku kuliner segar di dapur UMKM"
                className="absolute inset-0 h-full w-full object-cover"
            />
            <div
                className="absolute inset-0 bg-gradient-to-br from-amber-hover/90 to-warm-brown/95"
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
                    Gabung dan hemat bersama
                </h1>
                <p className="font-body text-body-lg text-pretty text-pale-cream">
                    Mulai belanja bahan baku kolektif bersama ribuan UMKM
                    kuliner atau buka pool grosir sebagai supplier
                    terverifikasi.
                </p>
            </div>

            <div className="relative z-10">
                <p className="font-body text-body-sm text-pale-cream">
                    {isSupplier
                        ? 'Jangkau puluhan pembeli grosir sekaligus dalam satu jadwal pengiriman terpadu.'
                        : 'Harga grosir transparan, ongkir patungan, dan refund otomatis jika MOQ tidak tercapai.'}
                </p>
            </div>
        </section>
    );
}
