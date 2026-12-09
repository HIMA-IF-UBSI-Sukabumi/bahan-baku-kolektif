import { ChevronDown } from 'lucide-react';

const TESTIMONIALS = [
    {
        quote: 'Sejak gabung pool tepung dan gula tiap minggu, HPP roti kami turun hampir 18%. Tidak perlu sewa gudang besar.',
        name: 'Sari Wulandari',
        initials: 'SW',
        business: 'Dapur Roti Sari, Bandung',
        desktopOnly: false,
    },
    {
        quote: 'Minyak goreng dan bawang merah datang serentak sesuai jadwal. Ongkirnya jauh lebih ringan karena patungan.',
        name: 'Budi Santoso',
        initials: 'BS',
        business: 'Katering Nusantara, Bekasi',
        desktopOnly: false,
    },
    {
        quote: 'Pernah satu kali pool rempah tidak tembus MOQ, dananya langsung balik ke rekening dalam hitungan jam. Sangat aman.',
        name: 'Dian Permata',
        initials: 'DP',
        business: 'Warung Sambal Ibu, Surabaya',
        desktopOnly: true,
    },
] as const;

const FAQS = [
    {
        question: 'Bagaimana jika kuota MOQ tidak tercapai?',
        answer: 'Jika jumlah pesanan kolektif belum mencapai MOQ hingga batas waktu berakhir, pool otomatis dibatalkan dan 100% dana Anda dikembalikan otomatis.',
        defaultOpen: true,
        desktopOnly: false,
    },
    {
        question: 'Berapa minimal pembelian untuk ikut pool?',
        answer: 'Anda bisa ikut mulai dari 1 unit kemasan (misalnya 1 sak tepung 25kg atau 1 jerigen minyak 18L) tanpa harus memenuhi MOQ sendirian.',
        defaultOpen: false,
        desktopOnly: true,
    },
    {
        question: 'Bagaimana pembagian ongkos kirimnya?',
        answer: 'Ongkir dihitung secara kolektif per rute pengiriman sehingga jauh lebih murah, dan banyak supplier menanggung 50% hingga 100% ongkir saat target penuh.',
        defaultOpen: false,
        desktopOnly: false,
    },
    {
        question: 'Apakah kualitas bahan baku terjamin?',
        answer: 'Setiap supplier melewati proses verifikasi dokumen usaha dan sampel produk. Jika barang rusak saat tiba, klaim refund diproses langsung dari sistem escrow.',
        defaultOpen: false,
        desktopOnly: true,
    },
] as const;

export function TestimonialsFaqSection() {
    return (
        <section className="flex flex-col gap-8 border-t border-card-border bg-pale-cream px-4 py-10 md:py-12 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-6 lg:py-16">
            <div className="flex flex-col gap-4 lg:col-span-6 lg:gap-6">
                <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                    Kata Pemilik UMKM
                </h2>
                <div className="flex flex-col gap-4">
                    {TESTIMONIALS.map((item) => (
                        <article
                            key={item.name}
                            className={`${item.desktopOnly ? 'hidden lg:flex' : 'flex'} flex-col gap-3 rounded-md border border-card-border bg-light-surface-container-lowest p-4 lg:p-5`}
                        >
                            <p className="font-body text-body-sm text-pretty text-light-on-surface lg:text-body-md">
                                &ldquo;{item.quote}&rdquo;
                            </p>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-card-border bg-warm-cream font-body text-label-sm text-warm-brown lg:h-10 lg:w-10">
                                    {item.initials}
                                </span>
                                <div className="min-w-0">
                                    <p className="font-body text-label-lg text-warm-brown">
                                        {item.name}
                                    </p>
                                    <p className="font-body text-body-sm text-light-on-surface-variant">
                                        {item.business}
                                    </p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-6 lg:gap-6">
                <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                    Pertanyaan Umum
                </h2>
                <div className="flex flex-col gap-2.5 lg:gap-3">
                    {FAQS.map((faq) => (
                        <details
                            key={faq.question}
                            open={faq.defaultOpen}
                            className={`group rounded-md border border-card-border bg-light-surface-container-lowest ${faq.desktopOnly ? 'hidden lg:block' : ''}`}
                        >
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-body text-title-md text-warm-brown lg:gap-4 lg:p-5">
                                <span>{faq.question}</span>
                                <ChevronDown
                                    className="duration-state-change h-5 w-5 shrink-0 text-warm-brown transition-transform ease-state-change group-open:rotate-180"
                                    aria-hidden="true"
                                />
                            </summary>
                            <div className="border-t border-card-border px-4 pt-2 pb-4 lg:px-5 lg:pb-5">
                                <p className="font-body text-body-sm text-light-on-surface lg:text-body-md">
                                    {faq.answer}
                                </p>
                            </div>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
