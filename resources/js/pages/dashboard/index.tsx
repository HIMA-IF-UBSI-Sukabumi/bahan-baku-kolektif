import { Head, router, usePage } from '@inertiajs/react';
import { AdminLayout } from '@/components/admin-layout';
import { FlashNotice } from '@/components/flash-notice';
import { dashboard } from '@/routes';
import { AttentionTable } from './components/attention-table';
import { DateRangeFilter } from './components/date-range-filter';
import { MetricCards } from './components/metric-cards';
import { OrderDistributionChart } from './components/order-distribution-chart';
import { PoolStatusChart } from './components/pool-status-chart';
import { RecentActivities } from './components/recent-activities';
import { TransactionChart } from './components/transaction-chart';
import type { DashboardProps, DashboardRange } from './dashboard.types';

export default function Dashboard({
    range,
    rangeLabel,
    notificationCount,
    statCards,
    transactionTrend,
    poolStatus,
    poolStatusTotal,
    orderDistribution,
    orderDistributionTotal,
    attentionItems,
    recentActivities,
}: DashboardProps) {
    const { props } = usePage();

    const changeRange = (value: DashboardRange): void => {
        router.get(
            dashboard.url(),
            { range: value },
            {
                preserveState: true,
                preserveScroll: true,
                only: [
                    'range',
                    'rangeLabel',
                    'statCards',
                    'transactionTrend',
                    'orderDistribution',
                    'orderDistributionTotal',
                ],
            },
        );
    };

    return (
        <>
            <Head title="Dashboard Admin" />

            <AdminLayout
                title="Dashboard Admin"
                notificationCount={notificationCount}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-body text-body-sm text-medium-brown">
                        Ringkasan operasional platform
                    </span>

                    <DateRangeFilter range={range} onChange={changeRange} />
                </div>

                <FlashNotice message={props.flash?.success} tone="success" />

                <MetricCards cards={statCards} />

                <AttentionTable items={attentionItems} />

                <section
                    aria-label="Grafik Transaksi dan Status Pool"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <TransactionChart
                        rangeLabel={rangeLabel}
                        data={transactionTrend}
                    />
                    <PoolStatusChart
                        data={poolStatus}
                        total={poolStatusTotal}
                    />
                </section>

                <section
                    aria-label="Distribusi Pesanan dan Aktivitas Terbaru"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <OrderDistributionChart
                        data={orderDistribution}
                        total={orderDistributionTotal}
                    />
                    <RecentActivities activities={recentActivities} />
                </section>
            </AdminLayout>
        </>
    );
}
