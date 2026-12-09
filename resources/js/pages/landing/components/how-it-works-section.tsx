import { Package, Search, ShieldCheck, Truck, Wallet } from 'lucide-react';

const STEPS = [
    {
        number: '01',
        title: 'Pilih pool produk',
        description:
            'Cari bahan baku harian usahamu dan tentukan jumlah kuota yang ingin diambil.',
        Icon: Search,
    },
    {
        number: '02',
        title: 'Bayar & amankan kuota',
        description:
            'Dana ditahan aman di rekening bersama hingga kuota minimum terpenuhi.',
        Icon: Wallet,
    },
    {
        number: '03',
        title: 'Pool tercapai MOQ lalu ditutup supplier',
        description:
            'Saat MOQ tercapai, supplier mengunci harga grosir dan menyiapkan pengemasan.',
        Icon: Package,
    },
    {
        number: '04',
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
            className="px-gutter-md bg-warm-cream py-10 lg:px-0 lg:py-16"
        >
            <div className="lg:gap-gutter-xl lg:px-gutter-lg mx-auto flex max-w-7xl flex-col gap-6">
                <div className="flex max-w-2xl flex-col gap-1.5 lg:gap-2">
                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                        Cara Kerja
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                        Empat langkah sederhana untuk mendapatkan harga grosir
                        tanpa perlu stok berlebih.
                    </p>
                </div>

                <div className="lg:gap-gutter-lg grid grid-cols-1 items-stretch gap-3.5 md:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map(({ number, title, description, Icon }) => (
                        <div
                            key={number}
                            className="flex h-full flex-col gap-2.5 rounded-md border border-card-border bg-light-surface-container-lowest p-5 lg:gap-3 lg:p-6"
                        >
                            <div className="flex items-center justify-between">
                                <span className="flex h-9 w-9 items-center justify-center rounded border border-card-border bg-pale-cream text-warm-brown lg:h-10 lg:w-10">
                                    <Icon
                                        className="h-4 w-4 lg:h-5 lg:w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                    {number}
                                </span>
                            </div>
                            <h3 className="font-body text-label-lg text-warm-brown">
                                {title}
                            </h3>
                            <p className="font-body text-body-sm text-light-on-surface">
                                {description}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="inline-flex items-center gap-2.5 self-start rounded border border-card-border bg-pale-cream px-4 py-3">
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
