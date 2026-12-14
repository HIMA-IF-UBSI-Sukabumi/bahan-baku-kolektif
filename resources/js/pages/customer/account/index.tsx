import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as accountIndex } from '@/routes/customer/account';
import {
    destroy as destroyAddress,
    makeDefault as makeDefaultAddress,
} from '@/routes/customer/account/addresses';
import { AccountEmptyState } from './components/account-empty-state';
import { AccountTabs } from './components/account-tabs';
import { AddressCard } from './components/address-card';
import {
    AddressFormModal,
    type AddressFormMode,
} from './components/address-form-modal';
import { DeleteAddressDialog } from './components/delete-address-dialog';
import { PasswordForm } from './components/password-form';
import { ProfilePanel } from './components/profile-panel';
import type { AccountAddress, AccountPageProps, AccountTab } from './types';

const alamatHref = accountIndex.url({ query: { tab: 'alamat' } });
const profilHref = accountIndex.url();

interface AddressFormState {
    mode: AddressFormMode;
    address: AccountAddress | null;
}

export default function Account({
    tab,
    profile,
    addresses,
    notificationCount,
}: AccountPageProps) {
    const activeHref = tab === 'alamat' ? alamatHref : profilHref;
    const [formState, setFormState] = useState<AddressFormState | null>(null);
    const [deletingAddress, setDeletingAddress] =
        useState<AccountAddress | null>(null);
    const [makingDefaultId, setMakingDefaultId] = useState<string | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const handleTabChange = (nextTab: AccountTab): void => {
        if (nextTab === tab) {
            return;
        }

        router.get(
            nextTab === 'alamat' ? alamatHref : profilHref,
            {},
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const openCreate = (): void => {
        setFormState({ mode: 'create', address: null });
    };

    const openEdit = (address: AccountAddress): void => {
        setFormState({ mode: 'edit', address });
    };

    const closeForm = (): void => {
        setFormState(null);
    };

    const handleMakeDefault = (address: AccountAddress): void => {
        router.patch(
            makeDefaultAddress.url({ address: address.id }),
            {},
            {
                preserveScroll: true,
                onStart: () => setMakingDefaultId(address.id),
                onFinish: () => setMakingDefaultId(null),
            },
        );
    };

    const handleDelete = (): void => {
        if (!deletingAddress) {
            return;
        }

        router.delete(destroyAddress.url({ address: deletingAddress.id }), {
            preserveScroll: true,
            onStart: () => setProcessingDelete(true),
            onSuccess: () => setDeletingAddress(null),
            onFinish: () => setProcessingDelete(false),
        });
    };

    const formKey = formState
        ? `${formState.mode}-${formState.address?.id ?? 'new'}`
        : 'closed';

    return (
        <CustomerLayout
            title="Akun Saya"
            description="Kelola profil usaha, keamanan kata sandi, dan daftar alamat pengirimanmu."
            notificationCount={notificationCount}
            activeHref={activeHref}
        >
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="lg:col-span-3">
                    <AccountTabs
                        activeTab={tab}
                        notificationCount={notificationCount}
                        onTabChange={handleTabChange}
                    />
                </div>

                <div className="flex flex-col gap-4 sm:gap-6 lg:col-span-9">
                    {tab === 'profil' ? (
                        <div className="flex flex-col gap-4 sm:gap-6">
                            <ProfilePanel profile={profile} />
                            <PasswordForm />
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 className="font-headline text-title-lg text-warm-brown sm:text-headline-md">
                                    Alamat Pengiriman
                                </h2>
                                <button
                                    type="button"
                                    onClick={openCreate}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover"
                                >
                                    <Plus
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span>Tambah Alamat</span>
                                </button>
                            </div>

                            {addresses.length === 0 ? (
                                <AccountEmptyState onAdd={openCreate} />
                            ) : (
                                addresses.map((address) => (
                                    <AddressCard
                                        key={address.id}
                                        address={address}
                                        onEdit={openEdit}
                                        onDelete={setDeletingAddress}
                                        onMakeDefault={handleMakeDefault}
                                        makingDefault={
                                            makingDefaultId === address.id
                                        }
                                    />
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            <AddressFormModal
                key={formKey}
                open={formState !== null}
                mode={formState?.mode ?? 'create'}
                address={formState?.address ?? null}
                onClose={closeForm}
            />

            <DeleteAddressDialog
                address={deletingAddress}
                processing={processingDelete}
                onConfirm={handleDelete}
                onClose={() => setDeletingAddress(null)}
            />
        </CustomerLayout>
    );
}
