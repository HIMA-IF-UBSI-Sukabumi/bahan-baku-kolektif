import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/components/admin-layout';

export default function UsersIndex() {
    return (
        <>
            <Head title="Pengguna" />
            <div className="flex flex-col gap-6">
                <p className="font-body text-body-sm text-medium-brown">
                    Memuat pengguna…
                </p>
            </div>
        </>
    );
}

UsersIndex.layout = [[AdminLayout, { title: 'Pengguna' }]];
