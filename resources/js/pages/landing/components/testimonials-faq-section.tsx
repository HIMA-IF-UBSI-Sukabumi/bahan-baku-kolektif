import { ChevronDown } from 'lucide-react';

const TESTIMONIALS = [
    {
        quote: 'Sejak gabung pool tepung dan gula tiap minggu, HPP roti kami turun hampir 18%. Tidak perlu sewa gudang besar.',
        name: 'Sari Wulandari',
        initials: 'SW',
        business: 'Dapur Roti Sari, Bandung',
    },
    {
        quote: 'Minyak goreng dan bawang merah datang serentak sesuai jadwal. Ongkirnya jauh lebih ringan karena patungan.',
        name: 'Budi Santoso',
        initials: 'BS',
        business: 'Katering Nusantara, Bekasi',
    },
    {
        quote: 'Pernah satu kali pool rempah tidak tembus MOQ, dananya langsung balik ke rekening dalam hitungan jam. Sangat aman.',
        name: 'Dian Permata',
        initials: 'DP',
        business: 'Warung Sambal Ibu, Surabaya',
    },
] as const;

const FAQS = [
    {
        question: 'Bagaimana jika kuota MOQ tidak tercapai?',
        answer: 'Jika jumlah pesanan kolektif belum mencapai MOQ hingga batas waktu berakhir, pool otomatis dibatalkan dan 100% dana Anda dikembalikan otomatis.',
        defaultOpen: true,
    },
    {
        question: 'Berapa minimal pembelian untuk ikut pool?',
        answer: 'Anda bisa ikut mulai dari 1 unit kemasan (misalnya 1 sak tepung 25kg atau 1 jerigen minyak 18L) tanpa harus memenuhi MOQ sendirian.',
        defaultOpen: false,
    },
    {
        question: 'Bagaimana pembagian ongkos kirimnya?',
        answer: 'Ongkir dihitung secara kolektif per rute pengiriman sehingga jauh lebih murah, dan banyak supplier menanggung 50% hingga 100% ongkir saat target penuh.',
        defaultOpen: false,
    },
    {
        question: 'Apakah kualitas bahan baku terjamin?',
        answer: 'Setiap supplier melewati proses verifikasi dokumen usaha dan sampel produk. Jika barang rusak saat tiba, klaim refund diproses langsung dari sistem escrow.',
        defaultOpen: false,
    },
] as const;

export function TestimonialsFaqSection() {
    return (
        <section className="px-gutter-md border-t border-card-border bg-pale-cream py-10 lg:px-0 lg:py-16">
            <div className="lg:gap-gutter-xl lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-12">
                {/* Testimonials */}
                <div className="flex flex-col gap-4 lg:col-span-6 lg:gap-6">
                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                        Kata Pemilik UMKM
                    </h2>
                    <div className="flex flex-col gap-4">
                        {TESTIMONIALS.map((item) => (
                            <article
                                key={item.name}
                                className="flex flex-col gap-3 rounded-md border border-card-border bg-light-surface-container-lowest p-5"
                            >
                                <p className="font-body text-body-md text-pretty text-light-on-surface">
                                    &ldquo;{item.quote}&rdquo;
                                </p>
                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-card-border bg-warm-cream font-body text-label-sm text-warm-brown">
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

                {/* FAQ Accordion */}
                <div className="flex flex-col gap-4 lg:col-span-6 lg:gap-6">
                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                        Pertanyaan Umum
                    </h2>
                    <div className="flex flex-col gap-3">
                        {FAQS.map((faq) => (
                            <details
                                key={faq.question}
                                open={faq.defaultOpen}
                                className="group rounded-md border border-card-border bg-light-surface-container-lowest"
                            >
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-body text-title-md text-warm-brown lg:p-5">
                                    <span>{faq.question}</span>
                                    <ChevronDown
                                        className="duration-state-change h-5 w-5 shrink-0 text-warm-brown transition-transform ease-state-change group-open:rotate-180"
                                        aria-hidden="true"
                                    />
                                </summary>
                                <div className="border-t border-card-border px-4 pt-2 pb-4 lg:px-5 lg:pb-5">
                                    <p className="font-body text-body-md text-light-on-surface">
                                        {faq.answer}
                                    </p>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
