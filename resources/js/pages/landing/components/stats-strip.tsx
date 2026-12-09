import { BadgeCheck, Users, Wallet } from 'lucide-react';

export interface LandingSummary {
    activePoolsCount: number;
    verifiedSuppliersCount: number;
    activeProductsCount: number;
}

interface StatsStripProps {
    summary: LandingSummary;
}

export function StatsStrip({ summary }: StatsStripProps) {
    return (
        <section className="px-gutter-md border-y border-card-border bg-pale-cream py-6 lg:px-0 lg:py-8">
            <div className="lg:gap-gutter-lg lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex items-center gap-3.5 lg:gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-warm-brown lg:h-12 lg:w-12">
                        <Wallet
                            className="h-5 w-5 lg:h-6 lg:w-6"
                            aria-hidden="true"
                        />
                    </div>
                    <div>
                        <p className="font-body text-title-md text-warm-brown tabular-nums lg:text-title-lg">
                            Hemat hingga 30%
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Dibanding beli eceran harian
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3.5 lg:gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-warm-brown lg:h-12 lg:w-12">
                        <Users
                            className="h-5 w-5 lg:h-6 lg:w-6"
                            aria-hidden="true"
                        />
                    </div>
                    <div>
                        <p className="font-body text-title-md text-warm-brown tabular-nums lg:text-title-lg">
                            {summary.activePoolsCount} Pool Aktif
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            {summary.activeProductsCount} produk aktif tersedia
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3.5 lg:gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-savings-green lg:h-12 lg:w-12">
                        <BadgeCheck
                            className="h-5 w-5 lg:h-6 lg:w-6"
                            aria-hidden="true"
                        />
                    </div>
                    <div>
                        <p className="font-body text-title-md text-warm-brown tabular-nums lg:text-title-lg">
                            {summary.verifiedSuppliersCount} Supplier
                            Terverifikasi
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Distributor &amp; petani langsung
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
