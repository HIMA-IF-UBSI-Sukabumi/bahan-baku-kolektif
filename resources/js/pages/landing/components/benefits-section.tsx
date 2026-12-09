import { Lock, RotateCcw, Tag, Truck } from 'lucide-react';

const BENEFITS = [
    {
        title: 'Harga lebih murah',
        description:
            'Beli dalam skala kecil namun tetap menikmati tarif grosir langsung dari supplier utama.',
        Icon: Tag,
        accent: false,
    },
    {
        title: 'Ongkir dibagi',
        description:
            'Biaya kirim dibagi rata antar peserta, dan supplier menanggung 0-100% ongkir sesuai kesepakatan pool.',
        Icon: Truck,
        accent: false,
    },
    {
        title: 'Pembayaran aman',
        description:
            'Dana disimpan di sistem escrow dan baru diteruskan ke supplier setelah barang terkonfirmasi tiba.',
        Icon: Lock,
        accent: false,
    },
    {
        title: 'Refund otomatis jika gagal kirim',
        description:
            'Apabila kuota MOQ tidak terpenuhi atau pengiriman batal, dana kembali otomatis tanpa potongan.',
        Icon: RotateCcw,
        accent: true,
    },
] as const;

export function BenefitsSection() {
    return (
        <section className="flex flex-col gap-6 bg-warm-cream px-4 py-10 md:py-12 lg:block lg:px-6 lg:py-16">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:gap-8">
                <div className="flex max-w-2xl flex-col gap-1.5 lg:gap-2">
                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                        Kenapa BahanBakuKolektif
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                        Dirancang untuk melindungi margin usaha kuliner harian
                        Anda.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                    {BENEFITS.map(({ title, description, Icon, accent }) => (
                        <article
                            key={title}
                            className="flex items-start gap-3 rounded-md border border-card-border bg-light-surface-container-lowest p-4 lg:h-full lg:flex-col lg:gap-3 lg:p-6"
                        >
                            <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream lg:h-10 lg:w-10 ${
                                    accent
                                        ? 'text-savings-green'
                                        : 'text-warm-brown'
                                }`}
                            >
                                <Icon
                                    className="h-4 w-4 lg:h-5 lg:w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <div className="flex flex-col gap-1 lg:gap-3">
                                <h3 className="font-body text-title-md text-warm-brown lg:text-label-lg">
                                    {title}
                                </h3>
                                <p className="font-body text-body-sm text-light-on-surface">
                                    {description}
                                </p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
