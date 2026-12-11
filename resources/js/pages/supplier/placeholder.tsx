import { Head } from '@inertiajs/react';

interface Props {
    title: string;
}

export default function SupplierPlaceholder({ title }: Props) {
    return (
        <>
            <Head title={title} />
            <main className="min-h-screen bg-warm-cream px-4 py-10 text-warm-brown sm:px-6">
                <section className="mx-auto max-w-3xl rounded-2xl border border-[#FDE68A] bg-white p-6 shadow-sm sm:p-8">
                    <p className="text-sm font-semibold text-pool-red">
                        Dashboard Supplier
                    </p>
                    <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
                    <p className="mt-3 text-sm leading-6 text-warm-brown/75">
                        Halaman ini sedang disiapkan. Navigasi dan akses
                        supplier sudah tersedia.
                    </p>
                </section>
            </main>
        </>
    );
}
