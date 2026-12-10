import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as accountIndex } from '@/routes/customer/account';
import { AccountEmptyState } from './components/account-empty-state';
import { AccountTabs } from './components/account-tabs';
import { AddressCard } from './components/address-card';
import { PasswordForm } from './components/password-form';
import { ProfilePanel } from './components/profile-panel';
import type { AccountPageProps, AccountTab } from './types';

const alamatHref = accountIndex.url({ query: { tab: 'alamat' } });
const profilHref = accountIndex.url();

export default function Account({
    tab,
    profile,
    addresses,
    notificationCount,
}: AccountPageProps) {
    const activeHref = tab === 'alamat' ? alamatHref : profilHref;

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
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover"
                                >
                                    <Plus className="size-4" aria-hidden="true" />
                                    <span>Tambah Alamat</span>
                                </button>
                            </div>

                            {addresses.length === 0 ? (
                                <AccountEmptyState />
                            ) : (
                                addresses.map((address) => (
                                    <AddressCard
                                        key={address.id}
                                        address={address}
                                    />
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </CustomerLayout>
    );
}
