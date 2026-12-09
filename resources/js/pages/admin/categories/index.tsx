import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/components/admin-layout';

export default function CategoriesIndex() {
    return (
        <>
            <Head title="Kategori Produk" />
            <div className="flex flex-col gap-6">
                <p className="font-body text-body-sm text-medium-brown">
                    Memuat kategori produk…
                </p>
            </div>
        </>
    );
}

CategoriesIndex.layout = [
    [AdminLayout, { title: 'Kategori Produk', showSearch: false }],
];
