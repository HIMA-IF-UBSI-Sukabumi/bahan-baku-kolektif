import { ShoppingBasket } from 'lucide-react';

export function HeroSection() {
    return (
        <section className="px-gutter-md bg-warm-cream py-8 lg:px-0 lg:py-16">
            <div className="lg:gap-gutter-xl lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="lg:gap-gutter-lg flex flex-col gap-4 lg:col-span-6">
                    <h1 className="font-display text-display-lg-mobile text-balance text-warm-brown lg:text-display-lg">
                        Belanja Bahan Baku Bareng, Harga Jadi Lebih Hemat
                    </h1>

                    <p className="max-w-prose font-body text-body-md text-pretty text-light-on-surface lg:text-body-lg">
                        Gabung pool pembelian kolektif bersama UMKM kuliner lain
                        dan dapatkan harga grosir langsung dari supplier.
                    </p>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:pt-2">
                        <a
                            href="#pool-aktif"
                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-warm-brown hover:text-on-warm-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber sm:w-auto lg:px-6"
                        >
                            <ShoppingBasket
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            <span>Mulai Gabung Pool</span>
                        </a>

                        <a
                            href="#untuk-supplier"
                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded border border-warm-brown bg-transparent px-5 py-3 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-brown sm:w-auto lg:py-2.5"
                        >
                            <span>Jadi Supplier</span>
                        </a>
                    </div>
                </div>

                <div className="relative flex flex-col gap-3 lg:col-span-6 lg:gap-4 lg:pb-8 lg:pl-6">
                    <div className="overflow-hidden rounded-lg border border-card-border bg-pale-cream">
                        <img
                            src="/images/auth-sidebar-background.jpg"
                            alt="Kolase bahan baku kuliner segar: tepung terigu, minyak goreng, rempah, dan sayuran"
                            className="h-56 w-full object-cover lg:h-96"
                        />
                    </div>

                    {/* Floating Pool Preview Card */}
                    <div className="flex flex-col gap-2 rounded-md border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:absolute lg:bottom-0 lg:left-0 lg:w-80 lg:gap-2.5 lg:shadow-md">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-body text-label-sm text-warm-brown">
                                Pool Berlangsung
                            </span>
                            <span
                                role="status"
                                className="inline-flex items-center rounded-full bg-savings-bg px-2.5 py-0.5 font-body text-label-sm text-savings-green tabular-nums"
                            >
                                Hemat 20%
                            </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                            <p className="font-body text-title-md text-warm-brown lg:text-label-lg">
                                Tepung Terigu Cakra 25kg
                            </p>
                            <span className="font-body text-title-md text-pool-red tabular-nums lg:text-label-lg">
                                Rp 235rb
                            </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface-container">
                            <div
                                className="h-full rounded-full bg-harvest-amber"
                                style={{ width: '64%' }}
                            />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                64 / 100 kg
                            </span>
                            <span className="font-body text-label-sm text-warm-brown">
                                18 UMKM bergabung
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
