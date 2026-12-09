import { Package, Search, ShieldCheck, Truck, Wallet } from 'lucide-react';

const STEPS = [
    {
        number: 1,
        title: 'Pilih pool produk',
        description:
            'Cari bahan baku harian usahamu dan tentukan jumlah kuota yang ingin diambil.',
        Icon: Search,
    },
    {
        number: 2,
        title: 'Bayar & amankan kuota',
        description:
            'Dana ditahan aman di rekening bersama hingga kuota minimum terpenuhi.',
        Icon: Wallet,
    },
    {
        number: 3,
        title: 'Pool tercapai MOQ lalu ditutup supplier',
        description:
            'Saat MOQ tercapai, supplier mengunci harga grosir dan menyiapkan pengemasan.',
        Icon: Package,
    },
    {
        number: 4,
        title: 'Bahan baku dikirim ke alamatmu',
        description:
            'Pesanan diantar langsung ke dapur usahamu dengan ongkir kolektif yang ringan.',
        Icon: Truck,
    },
] as const;

export function HowItWorksSection() {
    return (
        <section
            id="cara-kerja"
            className="flex flex-col gap-6 bg-warm-cream px-4 py-10 md:py-12 lg:block lg:px-6 lg:py-16"
        >
            <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:gap-8">
                <div className="flex max-w-2xl flex-col gap-1.5 lg:gap-2">
                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                        Cara Kerja
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                        Empat langkah sederhana untuk mendapatkan harga grosir
                        tanpa perlu stok berlebih.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                    {STEPS.map(({ number, title, description, Icon }) => (
                        <div
                            key={number}
                            className="flex items-start gap-3 rounded-md border border-card-border bg-light-surface-container-lowest p-4 lg:h-full lg:flex-col lg:gap-3 lg:p-6"
                        >
                            <div className="flex items-start gap-3 lg:w-full lg:items-center lg:justify-between">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-warm-brown lg:h-10 lg:w-10">
                                    <Icon
                                        className="h-4 w-4 lg:h-5 lg:w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="hidden font-mono text-mono-md text-warm-brown tabular-nums lg:inline">
                                    {String(number).padStart(2, '0')}
                                </span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <h3 className="font-body text-title-md text-warm-brown lg:text-label-lg">
                                    <span className="lg:hidden">
                                        {number}.{' '}
                                    </span>
                                    {title}
                                </h3>
                                <p className="font-body text-body-sm text-light-on-surface">
                                    {description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="inline-flex items-center gap-2.5 self-start rounded border border-card-border bg-pale-cream px-3.5 py-2.5 lg:px-4 lg:py-3">
                    <ShieldCheck
                        className="h-4 w-4 shrink-0 text-savings-green"
                        aria-hidden="true"
                    />
                    <p className="font-body text-body-sm text-warm-brown">
                        Jika pengiriman gagal, dana dikembalikan otomatis.
                    </p>
                </div>
            </div>
        </section>
    );
}
