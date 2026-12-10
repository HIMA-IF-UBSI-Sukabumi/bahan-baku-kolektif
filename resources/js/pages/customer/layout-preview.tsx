import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import type { CustomerNavItem } from '@/config/customer-navigation';

const PREVIEW_META: Record<string, { title: string; description: string }> = {
    '#jelajah-pool': {
        title: 'Jelajah Pool',
        description: 'Temukan pool pembelian kolektif yang sedang berjalan.',
    },
    '#pesanan-saya': {
        title: 'Pesanan Saya',
        description: 'Pantau status keikutsertaan pool dan pengiriman Anda.',
    },
    '#profil': {
        title: 'Profil',
        description: 'Kelola informasi akun dan bisnis Anda.',
    },
    '#alamat-saya': {
        title: 'Alamat Saya',
        description: 'Atur alamat pengiriman bahan baku Anda.',
    },
};

export default function CustomerLayoutPreview() {
    const [activeHref, setActiveHref] = useState('#jelajah-pool');
    const current = PREVIEW_META[activeHref] ?? PREVIEW_META['#jelajah-pool'];

    const handlePlaceholderNavigate = (item: CustomerNavItem): void => {
        setActiveHref(item.href);
    };

    return (
        <>
            <Head title={`Preview Customer Layout — ${current.title}`} />

            <CustomerLayout
                title={current.title}
                description={current.description}
                notificationCount={3}
                activeHref={activeHref}
                onPlaceholderNavigate={handlePlaceholderNavigate}
            >
                <section className="rounded-lg border border-card-border bg-light-surface-container-lowest p-6 shadow-sm">
                    <h2 className="font-headline text-title-md text-warm-brown">
                        Area Konten: {current.title}
                    </h2>
                    <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                        Klik menu di navbar (atau di dalam dropdown akun pada
                        tampilan mobile) untuk melihat state aktif navigasi
                        secara langsung.
                    </p>
                </section>
            </CustomerLayout>
        </>
    );
}
