import { Head, router } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import { AdminLayout } from '@/components/admin-layout';
import { BarChartWidget } from '@/components/bar-chart-widget';
import { ChartCard } from '@/components/chart-card';
import { DataTable } from '@/components/data-table';
import { LineChartWidget } from '@/components/line-chart-widget';
import { PieChartWidget } from '@/components/pie-chart-widget';
import { StatCard } from '@/components/stat-card';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { activityColumns, attentionColumns } from './components/dashboard-columns';
import { statIcons } from './dashboard-icons';
import type { DashboardProps, DashboardRange } from './dashboard.types';

const dateRanges: ReadonlyArray<{ label: string; value: DashboardRange }> = [
    { label: '7 hari', value: '7d' },
    { label: '30 hari', value: '30d' },
    { label: 'Bulan ini', value: 'month' },
];

const numberFormatter = new Intl.NumberFormat('id-ID');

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

                    <div
                        role="group"
                        aria-label="Rentang waktu"
                        className="inline-flex gap-1 rounded-lg border border-card-border bg-light-surface-container-lowest p-1 shadow-sm"
                    >
                        {dateRanges.map((option) => {
                            const isActive = range === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => changeRange(option.value)}
                                    aria-pressed={isActive}
                                    className={cn(
                                        'cursor-pointer rounded px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors',
                                        isActive
                                            ? 'bg-harvest-amber text-on-harvest-amber'
                                            : 'bg-pale-cream text-warm-brown hover:bg-light-surface-container-high',
                                    )}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <section
                    aria-label="Metrik Utama Platform"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                    {statCards.map(({ iconKey, ...card }) => (
                        <StatCard
                            key={card.title}
                            {...card}
                            icon={statIcons[iconKey]}
                        />
                    ))}
                </section>

                <ChartCard
                    title="Perlu Perhatian"
                    icon={TriangleAlert}
                    iconTone="danger"
                    action={
                        <span className="rounded-full bg-light-error-container px-2.5 py-0.5 font-body text-label-sm text-danger-red tabular-nums">
                            {attentionItems.length} item
                        </span>
                    }
                >
                    <DataTable
                        columns={attentionColumns}
                        rows={attentionItems}
                        rowKey={(item) => item.id}
                        emptyMessage="Tidak ada item yang perlu perhatian."
                    />
                </ChartCard>

                <section
                    aria-label="Grafik Transaksi dan Status Pool"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <ChartCard
                        title="Nilai Transaksi"
                        subtitle={`${rangeLabel} (dalam juta Rp)`}
                        className="lg:col-span-7"
                    >
                        <LineChartWidget
                            data={transactionTrend}
                            valueFormatter={(value) =>
                                `${numberFormatter.format(value)} jt`
                            }
                        />
                    </ChartCard>

                    <ChartCard
                        title="Pool per Status"
                        subtitle={`Total ${numberFormatter.format(poolStatusTotal)} pool`}
                        className="lg:col-span-5"
                    >
                        <BarChartWidget data={poolStatus} />
                    </ChartCard>
                </section>

                <section
                    aria-label="Distribusi Pesanan dan Aktivitas Terbaru"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <ChartCard
                        title="Distribusi Status Pesanan"
                        className="lg:col-span-5"
                    >
                        <PieChartWidget
                            data={orderDistribution}
                            centerValue={numberFormatter.format(
                                orderDistributionTotal,
                            )}
                            centerLabel="Pesanan"
                            emptyMessage="Belum ada pesanan pada periode ini."
                        />
                    </ChartCard>

                    <ChartCard
                        title="Aktivitas Terbaru"
                        className="lg:col-span-7"
                    >
                        <DataTable
                            columns={activityColumns}
                            rows={recentActivities}
                            rowKey={(item) => item.id}
                            emptyMessage="Belum ada aktivitas."
                        />
                    </ChartCard>
                </section>
            </AdminLayout>
        </>
    );
}
