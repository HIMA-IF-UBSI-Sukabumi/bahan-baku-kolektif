import { Head, usePage } from '@inertiajs/react';
import { SupplierLayout } from '../components/supplier-layout';
import { ActionRequiredSection } from './components/action-required-section';
import { LatestPayouts } from './components/latest-payouts';
import { PoolsReadyToLock } from './components/pools-ready-to-lock';
import { RecentActivities } from './components/recent-activities';
import { RecentPools } from './components/recent-pools';
import { StatsGrid } from './components/stats-grid';
import { VerificationBanner } from './components/verification-banner';
import type { DashboardProps } from './types';

export default function Dashboard({
    title = 'Dashboard Supplier',
    supplier,
    metrics,
    poolsReadyToLock,
    recentPools,
    latestPayouts,
    recentActivities,
}: DashboardProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                description={supplier.businessName}
                businessName={supplier.businessName}
                unreadNotificationsCount={unreadNotificationsCount}
            >
                <VerificationBanner supplier={supplier} />
                <StatsGrid metrics={metrics} />
                <ActionRequiredSection
                    metrics={metrics}
                    poolsReadyToLock={poolsReadyToLock}
                />
                <PoolsReadyToLock pools={poolsReadyToLock} />
                <RecentPools pools={recentPools} />
                <LatestPayouts payouts={latestPayouts} />
                <RecentActivities activities={recentActivities} />
            </SupplierLayout>
        </>
    );
}
