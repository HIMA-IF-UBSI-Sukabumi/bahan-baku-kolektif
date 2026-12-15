import { Head, usePage } from '@inertiajs/react';
import { Info, Lock, Plus } from 'lucide-react';
import { useState } from 'react';
import { FlashNotice } from '@/components/flash-notice';
import { SupplierLayout } from '../components/supplier-layout';
import { CourierCard } from './components/courier-card';
import { CourierEmptyState } from './components/courier-empty-state';
import { CourierFormModal } from './components/courier-form-modal';
import { PlatformCourierCard } from './components/platform-courier-card';
import type { CouriersIndexProps, SupplierCourier } from './types';

interface ModalState {
    mode: 'create' | 'edit';
    courier: SupplierCourier | null;
}

export default function CouriersIndex({
    title,
    businessName,
    platformCouriers,
    couriers,
}: CouriersIndexProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const [modal, setModal] = useState<ModalState | null>(null);

    const openCreate = (): void => setModal({ mode: 'create', courier: null });
    const openEdit = (courier: SupplierCourier): void =>
        setModal({ mode: 'edit', courier });

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
            >
                <FlashNotice message={props.flash?.success} tone="success" />
                <FlashNotice message={props.flash?.info} tone="info" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-body text-body-sm text-medium-brown">
                        Kelola kurir internal usahamu
                    </span>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber hover:bg-amber-hover"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        Tambah Kurir
                    </button>
                </div>

                <section className="flex flex-col gap-2.5 lg:gap-3">
                    <div className="flex flex-col gap-0.5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-2">
                        <div className="flex items-center gap-2">
                            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                                Kurir Platform
                            </h2>
                            <span className="inline-flex items-center gap-1 rounded-full border border-card-border bg-light-primary-container px-2 py-0.5 font-body text-label-sm text-medium-brown lg:px-2.5">
                                <Lock className="size-3.5" aria-hidden="true" />
                                <span className="lg:hidden">Platform</span>
                                <span className="hidden lg:inline">
                                    Read-only
                                </span>
                            </span>
                        </div>
                        <p className="font-body text-body-sm text-medium-brown">
                            Disediakan platform dan tidak dapat diubah
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3 lg:gap-4">
                        {platformCouriers.map((courier, index) => (
                            <PlatformCourierCard
                                key={courier.id}
                                courier={courier}
                                index={index}
                            />
                        ))}
                    </div>
                </section>

                <div
                    role="note"
                    className="flex items-start gap-2.5 rounded-lg border border-info-blue bg-pale-cream p-3.5 lg:items-center lg:p-4"
                >
                    <Info
                        className="mt-0.5 size-4 shrink-0 text-info-blue lg:mt-0 lg:size-5"
                        aria-hidden="true"
                    />
                    <p className="font-body text-body-sm text-warm-brown">
                        Kurir yang sedang dipakai pada pengiriman berjalan tidak
                        dapat dihapus, hanya dinonaktifkan.
                    </p>
                </div>

                <section className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                            Kurir Milikku
                        </h2>
                        <span className="font-body text-body-sm text-medium-brown tabular-nums">
                            {couriers.length} kurir terdaftar
                        </span>
                    </div>

                    {couriers.length === 0 ? (
                        <CourierEmptyState onAdd={openCreate} />
                    ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-4">
                            {couriers.map((courier) => (
                                <CourierCard
                                    key={courier.id}
                                    courier={courier}
                                    onEdit={openEdit}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </SupplierLayout>

            {modal ? (
                <CourierFormModal
                    key={`${modal.mode}-${modal.courier?.id ?? 'new'}`}
                    open
                    mode={modal.mode}
                    courier={modal.courier}
                    onClose={() => setModal(null)}
                />
            ) : null}
        </>
    );
}
