import { Head, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { FlashNotice } from '@/components/flash-notice';
import { SupplierLayout } from '../components/supplier-layout';
import { AccountTabs } from './components/account-tabs';
import { BusinessProfilePanel } from './components/business-profile-panel';
import { PasswordForm } from './components/password-form';
import { ProfilePanel } from './components/profile-panel';
import type { SupplierAccountPageProps, SupplierAccountTab } from './types';

export default function SupplierAccountIndex({
    title,
    businessName,
    tab,
    profile,
    businessProfile,
    notificationCount,
}: SupplierAccountPageProps) {
    const { props } = usePage();
    const [activeTab, setActiveTab] = useState<SupplierAccountTab>(tab);

    useEffect(() => {
        setActiveTab(tab);
    }, [tab]);

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={notificationCount}
            >
                <FlashNotice message={props.flash?.success} tone="success" />
                <FlashNotice message={props.flash?.info} tone="info" />

                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
                    <div className="lg:col-span-3">
                        <AccountTabs
                            activeTab={activeTab}
                            onTabChange={setActiveTab}
                        />
                    </div>

                    <div className="flex flex-col gap-4 lg:col-span-9 lg:gap-6">
                        {activeTab === 'profil' ? (
                            <>
                                <ProfilePanel profile={profile} />
                                <PasswordForm />
                            </>
                        ) : (
                            <BusinessProfilePanel business={businessProfile} />
                        )}
                    </div>
                </div>
            </SupplierLayout>
        </>
    );
}
