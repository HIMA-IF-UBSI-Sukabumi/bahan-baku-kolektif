import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { BasketIcon, CheckCircleIcon, LockIcon } from '@/components/icons';
import { dashboard, home, login, register } from '@/routes';
import type { Auth } from '@/types';

interface LandingSummary {
    activePoolsCount: number;
    verifiedSuppliersCount: number;
    activeProductsCount: number;
}

interface LandingPageProps {
    appName: string;
    summary: LandingSummary;
    auth?: Auth;
}

const STEPS = [
    {
        number: '01',
        title: 'Pilih pool produk',
        description:
            'Cari bahan baku harian usahamu dan tentukan jumlah kuota yang ingin diambil.',
    },
    {
        number: '02',
        title: 'Bayar & amankan kuota',
        description:
            'Dana ditahan aman di rekening bersama hingga kuota minimum terpenuhi.',
    },
    {
        number: '03',
        title: 'Pool tercapai MOQ lalu ditutup supplier',
        description:
            'Saat MOQ tercapai, supplier mengunci harga grosir dan menyiapkan pengemasan.',
    },
    {
        number: '04',
        title: 'Bahan baku dikirim ke alamatmu',
        description:
            'Pesanan diantar langsung ke dapur usahamu dengan ongkir kolektif yang ringan.',
    },
] as const;

const SAMPLE_POOLS = [
    {
        title: 'Tepung Terigu Protein 25kg',
        supplier: 'CV Sumber Pangan Jaya',
        savings: 'Hemat 20%',
        poolPrice: 'Rp 235.000',
        retailPrice: 'Rp 294.000',
        progressPercent: 64,
        progressLabel: '64 / 100 kg, MOQ 50',
        deadlineLabel: 'Berakhir dalam 2 hari',
        categoryLabel: 'Tepung & Biji-bijian',
    },
    {
        title: 'Minyak Goreng Sawit 18L',
        supplier: 'PT Sawit Makmur Sentosa',
        savings: 'Hemat 18%',
        poolPrice: 'Rp 268.000',
        retailPrice: 'Rp 327.000',
        progressPercent: 78,
        progressLabel: '78 / 100 jrg, MOQ 60',
        deadlineLabel: 'Berakhir dalam 1 hari',
        categoryLabel: 'Minyak & Lemak',
    },
    {
        title: 'Bawang Merah Brebes Grade A',
        supplier: 'Koperasi Tani Brebes',
        savings: 'Hemat 24%',
        poolPrice: 'Rp 26.500/kg',
        retailPrice: 'Rp 35.000',
        progressPercent: 52,
        progressLabel: '52 / 100 kg, MOQ 40',
        deadlineLabel: 'Berakhir dalam 3 hari',
        categoryLabel: 'Bumbu Segar',
    },
    {
        title: 'Gula Pasir Kristal 50kg',
        supplier: 'UD Manis Nusantara',
        savings: 'Hemat 20%',
        poolPrice: 'Rp 680.000',
        retailPrice: 'Rp 850.000',
        progressPercent: 85,
        progressLabel: '85 / 100 sak, MOQ 50',
        deadlineLabel: 'Berakhir dalam 2 hari',
        categoryLabel: 'Pemanis & Bahan Kue',
    },
] as const;

const BENEFITS = [
    {
        title: 'Harga lebih murah',
        description:
            'Beli dalam skala kecil namun tetap menikmati tarif grosir langsung dari supplier utama.',
        accent: false,
    },
    {
        title: 'Ongkir dibagi',
        description:
            'Biaya kirim dialokasikan kolektif antar peserta, dan supplier menanggung 0–100% subsidi ongkir.',
        accent: false,
    },
    {
        title: 'Pembayaran aman',
        description:
            'Dana disimpan di sistem escrow dan baru diteruskan ke supplier setelah barang terkonfirmasi tiba.',
        accent: false,
    },
    {
        title: 'Refund otomatis jika gagal kirim',
        description:
            'Apabila kuota MOQ tidak terpenuhi atau pengiriman batal, dana kembali otomatis tanpa potongan.',
        accent: true,
    },
] as const;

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
        answer: 'Jika jumlah pesanan kolektif belum mencapai MOQ hingga batas waktu berakhir dan tidak diperpanjang dalam 24 jam, pool otomatis dibatalkan dan 100% dana Anda dikembalikan.',
        defaultOpen: true,
    },
    {
        question: 'Berapa minimal pembelian untuk ikut pool?',
        answer: 'Anda bisa ikut mulai dari 1 unit kemasan (misalnya 1 sak tepung 25kg atau 1 jerigen minyak 18L) tanpa harus memenuhi MOQ sendirian.',
        defaultOpen: false,
    },
    {
        question: 'Bagaimana pembagian ongkos kirimnya?',
        answer: 'Ongkir dihitung berdasarkan tarif kurir ke alamat masing-masing peserta, lalu dikurangi subsidi ongkir dari supplier sebesar 0% hingga 100%.',
        defaultOpen: false,
    },
    {
        question: 'Apakah kualitas bahan baku terjamin?',
        answer: 'Setiap supplier melewati proses verifikasi dokumen usaha sebelum dapat membuka pool. Jika barang bermasalah saat tiba, klaim refund diproses dari sistem escrow.',
        defaultOpen: false,
    },
] as const;

export default function LandingIndex({
    appName,
    summary,
    auth,
}: LandingPageProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const isAuthenticated = Boolean(auth?.user);
    const joinPoolHref = isAuthenticated ? dashboard.url() : register.url();

    return (
        <>
            <Head title="Belanja Bahan Baku Bareng, Harga Jadi Lebih Hemat" />

            <div className="flex min-h-screen flex-col bg-warm-cream font-body text-warm-brown antialiased">
                {/* 1. Sticky Navbar */}
                <header className="sticky top-0 z-40 border-b border-card-border bg-warm-cream/95 backdrop-blur-sm">
                    <div className="px-gutter-md lg:px-gutter-lg mx-auto flex h-16 max-w-7xl items-center justify-between gap-3">
                        <Link
                            href={home.url()}
                            className="flex min-w-0 shrink-0 items-center gap-2.5 text-warm-brown"
                        >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-card-border bg-pale-cream text-harvest-amber">
                                <BasketIcon className="h-5 w-5" />
                            </span>
                            <span className="truncate font-headline text-title-md text-warm-brown lg:text-title-lg">
                                {appName || 'BahanBakuKolektif'}
                            </span>
                        </Link>

                        <nav
                            className="hidden items-center gap-8 md:flex"
                            aria-label="Navigasi utama"
                        >
                            <a
                                href="#cara-kerja"
                                className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                            >
                                Cara Kerja
                            </a>
                            <a
                                href="#pool-aktif"
                                className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                            >
                                Pool Aktif
                            </a>
                            <a
                                href="#untuk-supplier"
                                className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                            >
                                Untuk Supplier
                            </a>
                        </nav>

                        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            {isAuthenticated ? (
                                <Link
                                    href={dashboard.url()}
                                    className="duration-state-change inline-flex items-center justify-center rounded-md bg-harvest-amber px-4 py-2 font-body text-label-sm text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber sm:px-5 sm:py-2.5 sm:text-label-lg"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login.url()}
                                        className="duration-state-change hidden items-center justify-center rounded-md border border-warm-brown bg-transparent px-5 py-2.5 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-brown sm:inline-flex"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={register.url()}
                                        className="duration-state-change inline-flex items-center justify-center rounded-md bg-harvest-amber px-3.5 py-2 font-body text-label-sm text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber sm:px-5 sm:py-2.5 sm:text-label-lg"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}

                            <button
                                type="button"
                                aria-label="Buka menu navigasi"
                                aria-expanded={mobileMenuOpen}
                                onClick={() =>
                                    setMobileMenuOpen((prev) => !prev)
                                }
                                className="duration-state-change inline-flex h-9 w-9 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-warm-brown transition-colors ease-state-change hover:bg-pale-cream md:hidden"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-5 w-5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    aria-hidden="true"
                                >
                                    {mobileMenuOpen ? (
                                        <path d="M6 6l12 12M18 6L6 18" />
                                    ) : (
                                        <path d="M4 7h16M4 12h16M4 17h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>

                    {mobileMenuOpen && (
                        <nav
                            className="px-gutter-md flex flex-col gap-3 border-t border-card-border bg-pale-cream pt-3 pb-4 md:hidden"
                            aria-label="Navigasi mobile"
                        >
                            <a
                                href="#cara-kerja"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 font-body text-label-lg text-warm-brown"
                            >
                                Cara Kerja
                            </a>
                            <a
                                href="#pool-aktif"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 font-body text-label-lg text-warm-brown"
                            >
                                Pool Aktif
                            </a>
                            <a
                                href="#untuk-supplier"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 font-body text-label-lg text-warm-brown"
                            >
                                Untuk Supplier
                            </a>
                            {!isAuthenticated && (
                                <Link
                                    href={login.url()}
                                    className="duration-state-change inline-flex w-full items-center justify-center rounded-md border border-warm-brown bg-transparent px-4 py-2 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-warm-cream"
                                >
                                    Masuk
                                </Link>
                            )}
                        </nav>
                    )}
                </header>

                <main className="flex-1">
                    {/* 2. Hero Section */}
                    <section className="bg-warm-cream py-8 lg:py-16">
                        <div className="gap-gutter-xl px-gutter-md lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
                            <div className="lg:gap-gutter-lg flex flex-col gap-5 lg:col-span-6">
                                <h1 className="font-display text-display-lg-mobile text-balance text-warm-brown lg:text-display-lg">
                                    Belanja Bahan Baku Bareng, Harga Jadi Lebih
                                    Hemat
                                </h1>

                                <p className="max-w-prose font-body text-body-md text-pretty text-light-on-surface lg:text-body-lg">
                                    Gabung pool pembelian kolektif bersama UMKM
                                    kuliner lain dan dapatkan harga grosir
                                    langsung dari supplier terverifikasi.
                                </p>

                                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                                    <Link
                                        href={joinPoolHref}
                                        className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded-md bg-harvest-amber px-6 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber sm:w-auto"
                                    >
                                        <BasketIcon className="h-5 w-5" />
                                        <span>Mulai Gabung Pool</span>
                                    </Link>

                                    {!isAuthenticated && (
                                        <Link
                                            href={login.url()}
                                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded-md border border-warm-brown bg-transparent px-5 py-3 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-brown sm:w-auto"
                                        >
                                            <span>Masuk ke Akun</span>
                                        </Link>
                                    )}
                                </div>
                            </div>

                            <div className="relative flex flex-col gap-4 lg:col-span-6 lg:pb-8 lg:pl-6">
                                <div className="overflow-hidden rounded-lg border border-card-border bg-pale-cream p-6 lg:p-8">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="rounded-md border border-card-border bg-light-surface-container-lowest p-4">
                                            <p className="font-body text-label-sm text-medium-brown">
                                                Tepung &amp; Gula
                                            </p>
                                            <p className="mt-1 font-headline text-title-lg text-warm-brown tabular-nums">
                                                -20%
                                            </p>
                                            <p className="mt-1 font-body text-body-sm text-medium-brown">
                                                Harga grosir kolektif
                                            </p>
                                        </div>
                                        <div className="rounded-md border border-card-border bg-light-surface-container-lowest p-4">
                                            <p className="font-body text-label-sm text-medium-brown">
                                                Minyak &amp; Bumbu
                                            </p>
                                            <p className="mt-1 font-headline text-title-lg text-savings-green tabular-nums">
                                                0–100%
                                            </p>
                                            <p className="mt-1 font-body text-body-sm text-medium-brown">
                                                Subsidi ongkir supplier
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex items-center gap-3 rounded-md border border-card-border bg-warm-cream/70 px-4 py-3">
                                        <CheckCircleIcon className="h-5 w-5 shrink-0 text-savings-green" />
                                        <p className="font-body text-body-sm text-warm-brown">
                                            Satu pool = satu produk dengan harga
                                            transparan &amp; proteksi escrow.
                                        </p>
                                    </div>
                                </div>

                                {/* Floating Pool Preview Card */}
                                <div className="flex flex-col gap-2.5 rounded-md border border-card-border bg-light-surface-container-lowest p-4 shadow-md lg:absolute lg:bottom-0 lg:left-0 lg:w-80">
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
                                        <p className="font-body text-label-lg text-warm-brown">
                                            Tepung Terigu Cakra 25kg
                                        </p>
                                        <span className="font-body text-label-lg text-pool-red tabular-nums">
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
                                            64 / 100 kg, MOQ 50
                                        </span>
                                        <span className="font-body text-label-sm text-medium-brown">
                                            18 UMKM bergabung
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 3. Stats Strip */}
                    <section className="border-y border-card-border bg-pale-cream py-8">
                        <div className="gap-gutter-lg px-gutter-md lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-3">
                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-warm-brown">
                                    <BasketIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-body text-title-lg text-warm-brown tabular-nums">
                                        Hemat hingga 30%
                                    </p>
                                    <p className="font-body text-body-sm text-light-on-surface-variant">
                                        Dibanding beli eceran harian
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-warm-brown">
                                    <LockIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-body text-title-lg text-warm-brown tabular-nums">
                                        {summary.activePoolsCount} Pool Aktif
                                    </p>
                                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                        Dari {summary.activeProductsCount}{' '}
                                        produk aktif tersedia
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest text-savings-green">
                                    <CheckCircleIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-body text-title-lg text-warm-brown tabular-nums">
                                        {summary.verifiedSuppliersCount}{' '}
                                        Supplier Terverifikasi
                                    </p>
                                    <p className="font-body text-body-sm text-light-on-surface-variant">
                                        Distributor &amp; petani langsung
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. Cara Kerja */}
                    <section
                        id="cara-kerja"
                        className="bg-warm-cream py-12 lg:py-16"
                    >
                        <div className="gap-gutter-xl px-gutter-md lg:px-gutter-lg mx-auto flex max-w-7xl flex-col">
                            <div className="flex max-w-2xl flex-col gap-2">
                                <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                                    Cara Kerja
                                </h2>
                                <p className="font-body text-body-md text-light-on-surface-variant">
                                    Empat langkah sederhana untuk mendapatkan
                                    harga grosir tanpa perlu stok berlebih.
                                </p>
                            </div>

                            <div className="gap-gutter-lg grid grid-cols-1 items-stretch md:grid-cols-2 lg:grid-cols-4">
                                {STEPS.map((step) => (
                                    <div
                                        key={step.number}
                                        className="flex h-full flex-col gap-3 rounded-md border border-card-border bg-light-surface-container-lowest p-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-card-border bg-pale-cream font-mono text-mono-md text-warm-brown tabular-nums">
                                                {step.number}
                                            </span>
                                        </div>
                                        <h3 className="font-body text-label-lg text-warm-brown">
                                            {step.title}
                                        </h3>
                                        <p className="font-body text-body-sm text-light-on-surface">
                                            {step.description}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="inline-flex items-center gap-2.5 self-start rounded-md border border-card-border bg-pale-cream px-4 py-3">
                                <CheckCircleIcon className="h-5 w-5 shrink-0 text-savings-green" />
                                <p className="font-body text-body-sm text-warm-brown">
                                    Jika pengiriman gagal, dana dikembalikan
                                    otomatis.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* 5. Pool Aktif */}
                    <section
                        id="pool-aktif"
                        className="border-y border-card-border bg-pale-cream py-12 lg:py-16"
                    >
                        <div className="gap-gutter-xl px-gutter-md lg:px-gutter-lg mx-auto flex max-w-7xl flex-col">
                            <div className="flex flex-wrap items-end justify-between gap-4">
                                <div className="flex flex-col gap-2">
                                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                                        Pool Aktif
                                    </h2>
                                    <p className="font-body text-body-md text-light-on-surface-variant">
                                        Gabung sebelum kuota penuh atau batas
                                        waktu berakhir.
                                    </p>
                                </div>
                                <Link
                                    href={joinPoolHref}
                                    className="inline-flex items-center gap-1 font-body text-label-lg text-warm-brown hover:underline"
                                >
                                    <span>Lihat semua pool</span>
                                    <span aria-hidden="true">-&gt;</span>
                                </Link>
                            </div>

                            <div className="gap-gutter-lg grid grid-cols-1 items-stretch md:grid-cols-2 lg:grid-cols-4">
                                {SAMPLE_POOLS.map((pool) => (
                                    <article
                                        key={pool.title}
                                        className="flex h-full flex-col justify-between overflow-hidden rounded-md border border-card-border bg-light-surface-container-lowest"
                                    >
                                        <div>
                                            <div className="relative flex h-36 items-end bg-warm-cream/70 p-4">
                                                <span
                                                    role="status"
                                                    className="absolute top-3 left-3 inline-flex items-center rounded-full bg-savings-bg px-2.5 py-0.5 font-body text-label-sm text-savings-green tabular-nums"
                                                >
                                                    {pool.savings}
                                                </span>
                                                <span className="font-body text-label-sm text-medium-brown">
                                                    {pool.categoryLabel}
                                                </span>
                                            </div>
                                            <div className="flex flex-col gap-3 p-5">
                                                <header className="flex flex-col gap-1">
                                                    <h3 className="font-body text-label-lg text-warm-brown">
                                                        {pool.title}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                                                        <CheckCircleIcon className="h-4 w-4 shrink-0 text-savings-green" />
                                                        <p className="font-body text-body-sm">
                                                            {pool.supplier}
                                                        </p>
                                                    </div>
                                                </header>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="font-body text-title-lg text-pool-red tabular-nums">
                                                        {pool.poolPrice}
                                                    </span>
                                                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums line-through">
                                                        {pool.retailPrice}
                                                    </span>
                                                </div>
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface-container">
                                                        <div
                                                            className="h-full rounded-full bg-harvest-amber"
                                                            style={{
                                                                width: `${pool.progressPercent}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                                        {pool.progressLabel}
                                                    </span>
                                                    <span className="font-body text-label-sm text-medium-brown">
                                                        {pool.deadlineLabel}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <footer className="px-5 pb-5">
                                            <Link
                                                href={joinPoolHref}
                                                className="duration-state-change inline-flex w-full items-center justify-center rounded-md bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber"
                                            >
                                                Gabung Pool
                                            </Link>
                                        </footer>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 6. Kenapa BahanBakuKolektif */}
                    <section className="bg-warm-cream py-12 lg:py-16">
                        <div className="gap-gutter-xl px-gutter-md lg:px-gutter-lg mx-auto flex max-w-7xl flex-col">
                            <div className="flex max-w-2xl flex-col gap-2">
                                <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                                    Kenapa BahanBakuKolektif
                                </h2>
                                <p className="font-body text-body-md text-light-on-surface-variant">
                                    Dirancang untuk melindungi margin usaha
                                    kuliner harian Anda.
                                </p>
                            </div>

                            <div className="gap-gutter-lg grid grid-cols-1 items-stretch md:grid-cols-2 lg:grid-cols-4">
                                {BENEFITS.map((benefit) => (
                                    <article
                                        key={benefit.title}
                                        className="flex h-full flex-col gap-3 rounded-md border border-card-border bg-light-surface-container-lowest p-6"
                                    >
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-md border border-card-border bg-pale-cream ${
                                                benefit.accent
                                                    ? 'text-savings-green'
                                                    : 'text-warm-brown'
                                            }`}
                                        >
                                            <CheckCircleIcon className="h-5 w-5" />
                                        </div>
                                        <h3 className="font-body text-label-lg text-warm-brown">
                                            {benefit.title}
                                        </h3>
                                        <p className="font-body text-body-sm text-light-on-surface">
                                            {benefit.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 7. Untuk Supplier */}
                    <section
                        id="untuk-supplier"
                        className="bg-warm-cream py-12 lg:py-16"
                    >
                        <div className="px-gutter-md lg:px-gutter-lg mx-auto max-w-7xl">
                            <div className="gap-gutter-xl grid grid-cols-1 items-center rounded-lg border border-card-border bg-pale-cream p-6 lg:grid-cols-12 lg:p-10">
                                <div className="flex flex-col gap-4 lg:col-span-8">
                                    <span className="font-body text-label-sm tracking-wider text-warm-brown uppercase">
                                        Kemitraan Supplier &amp; Produsen
                                    </span>
                                    <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                                        Untuk Supplier: Jual Volume Grosir Tanpa
                                        Repot Cari Pembeli Satu-Satu
                                    </h2>
                                    <p className="max-w-prose font-body text-body-md text-light-on-surface">
                                        Buat daftar produk, tentukan MOQ dan
                                        subsidi ongkir (0–100%), lalu biarkan
                                        sistem kami mengumpulkan order kolektif
                                        dari puluhan UMKM kuliner sekaligus.
                                    </p>
                                </div>
                                <div className="flex lg:col-span-4 lg:justify-end">
                                    <Link
                                        href={register.url()}
                                        className="duration-state-change inline-flex items-center justify-center gap-2 rounded-md bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover hover:text-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber"
                                    >
                                        <span>Daftar Sebagai Supplier</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 8. Testimonials & FAQ */}
                    <section className="border-t border-card-border bg-pale-cream py-12 lg:py-16">
                        <div className="gap-gutter-xl px-gutter-md lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 items-start lg:grid-cols-12">
                            <div className="flex flex-col gap-6 lg:col-span-6">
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

                            <div className="flex flex-col gap-6 lg:col-span-6">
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
                                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-body text-title-md text-warm-brown">
                                                <span>{faq.question}</span>
                                                <span
                                                    aria-hidden="true"
                                                    className="duration-state-change shrink-0 font-mono text-mono-md transition-transform ease-state-change group-open:rotate-180"
                                                >
                                                    v
                                                </span>
                                            </summary>
                                            <div className="border-t border-card-border px-5 pt-2 pb-5">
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

                    {/* 9. Final CTA Banner */}
                    <section className="bg-harvest-amber py-12 text-on-harvest-amber lg:py-14">
                        <div className="px-gutter-md lg:px-gutter-lg mx-auto flex max-w-7xl flex-col justify-between gap-6 lg:flex-row lg:items-center">
                            <div className="flex flex-col gap-2">
                                <h2 className="font-headline text-headline-lg-mobile text-on-harvest-amber lg:text-headline-lg">
                                    Siap hemat bahan baku usahamu?
                                </h2>
                                <p className="font-body text-body-md text-on-harvest-amber">
                                    Daftar gratis dan gabung pool pembelian
                                    kolektif minggu ini.
                                </p>
                            </div>
                            <Link
                                href={joinPoolHref}
                                className="duration-state-change inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-md bg-pale-cream px-6 py-3.5 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-light-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pale-cream lg:self-auto"
                            >
                                Mulai Gabung Pool
                            </Link>
                        </div>
                    </section>
                </main>

                {/* 10. Footer */}
                <footer className="bg-warm-brown py-12 text-on-warm-brown">
                    <div className="gap-gutter-xl px-gutter-md lg:px-gutter-lg mx-auto grid max-w-7xl grid-cols-1 border-b border-harvest-amber pb-8 lg:grid-cols-12">
                        <div className="flex flex-col gap-3 lg:col-span-5">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-harvest-amber text-on-harvest-amber">
                                    <BasketIcon className="h-4 w-4" />
                                </span>
                                <span className="font-headline text-title-lg text-on-warm-brown">
                                    {appName || 'BahanBakuKolektif'}
                                </span>
                            </div>
                            <p className="max-w-sm font-body text-body-sm text-pale-cream">
                                Platform belanja bahan baku kolektif untuk UMKM
                                kuliner Indonesia. Harga grosir langsung dari
                                supplier terverifikasi.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2.5 lg:col-span-3">
                            <h3 className="font-body text-label-lg text-on-warm-brown">
                                Navigasi
                            </h3>
                            <a
                                href="#cara-kerja"
                                className="font-body text-body-sm text-pale-cream hover:underline"
                            >
                                Cara Kerja
                            </a>
                            <a
                                href="#pool-aktif"
                                className="font-body text-body-sm text-pale-cream hover:underline"
                            >
                                Pool Aktif
                            </a>
                            <a
                                href="#untuk-supplier"
                                className="font-body text-body-sm text-pale-cream hover:underline"
                            >
                                Untuk Supplier
                            </a>
                        </div>

                        <div className="flex flex-col gap-2.5 lg:col-span-4">
                            <h3 className="font-body text-label-lg text-on-warm-brown">
                                Kontak
                            </h3>
                            <p className="font-body text-body-sm text-pale-cream">
                                halo@bahanbakukolektif.id
                            </p>
                            <p className="font-body text-body-sm text-pale-cream tabular-nums">
                                WhatsApp: +62 811-2345-6789
                            </p>
                            <p className="font-body text-body-sm text-pale-cream">
                                Jakarta Selatan, Indonesia
                            </p>
                        </div>
                    </div>

                    <div className="px-gutter-md lg:px-gutter-lg mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 pt-6 sm:flex-row sm:items-center">
                        <p className="font-body text-body-sm text-pale-cream">
                            &copy; 2026 {appName || 'BahanBakuKolektif'}.
                            Seluruh hak cipta dilindungi.
                        </p>
                        <p className="font-body text-body-sm text-pale-cream">
                            Syarat &amp; Ketentuan &middot; Kebijakan Privasi
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
