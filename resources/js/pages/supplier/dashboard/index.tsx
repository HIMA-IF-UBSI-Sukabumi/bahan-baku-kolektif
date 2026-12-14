import { Head, usePage } from '@inertiajs/react';
import supplier from '@/routes/supplier';
import { SupplierLayout } from '../components/supplier-layout';
import { ActionRequiredSection } from './components/action-required-section';
import { LatestPayouts } from './components/latest-payouts';
import { RecentPools } from './components/recent-pools';
import { SalesChart } from './components/sales-chart';
import { StatsGrid } from './components/stats-grid';
import { VerificationBanner } from './components/verification-banner';
import type { DashboardProps } from './types';

export default function Dashboard({
    title = 'Dashboard Supplier',
    supplier: supplierData,
    metrics,
    sales,
    poolsReadyToLock,
    recentPools,
    latestPayouts,
}: DashboardProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const lockHref =
        poolsReadyToLock[0] && metrics.moqReachedPools > 0
            ? supplier.pools.lock.url(poolsReadyToLock[0].id)
            : supplier.pools.index.url();

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={supplierData.businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                retryDecisionCount={metrics.pendingRetryDecisions}
            >
                <VerificationBanner supplier={supplierData} />
                <StatsGrid metrics={metrics} lockHref={lockHref} />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                    <div className="lg:col-span-7">
                        <ActionRequiredSection
                            metrics={metrics}
                            poolsReadyToLock={poolsReadyToLock}
                        />
                    </div>
                    <div className="lg:col-span-5">
                        <SalesChart sales={sales} />
                    </div>
                </div>

                <RecentPools pools={recentPools} />
                <LatestPayouts payouts={latestPayouts} />
            </SupplierLayout>
        </>
    );
}
