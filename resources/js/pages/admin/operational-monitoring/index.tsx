import { Head, router, setLayoutProps } from '@inertiajs/react';
import { CircleAlert, CircleCheck, CircleX, Layers, Zap } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { AdminLayout } from '@/components/admin-layout';
import type { DataTableColumn } from '@/components/data-table';
import { StatCard } from '@/components/stat-card';
import {
    exportMethod as monitoringExport,
    index as operationalMonitoringIndex,
} from '@/routes/admin/operational-monitoring';
import { MonitoringFilters } from './components/monitoring-filters';
import {
    getStatusLabel,
    MonitoringSection,
    MonitoringStatus,
} from './components/monitoring-section';
import type {
    DeliveryRecord,
    DeliveryStatus,
    MonitoringFilters as MonitoringFiltersData,
    OperationalMonitoringPageComponent,
    PayoutRecord,
    PayoutStatus,
    PaymentStatus,
    PoolRecord,
    PoolStatus,
    RefundRecord,
    RefundStatus,
    StatusOption,
    TransactionRecord,
} from './types';

const poolStatuses: PoolStatus[] = [
    'OPEN',
    'MOQ_REACHED',
    'LOCKED',
    'PROCESSING',
    'COMPLETED',
    'EXPIRED',
    'CANCELED',
];

const transactionStatuses: PaymentStatus[] = [
    'PENDING',
    'PAID',
    'FAILED',
    'EXPIRED',
];

const deliveryStatuses: DeliveryStatus[] = [
    'PENDING',
    'READY_TO_SHIP',
    'SHIPPED',
    'IN_TRANSIT',
    'DELIVERED',
    'FAILED',
];

const refundStatuses: RefundStatus[] = [
    'PENDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED',
];

const payoutStatuses: PayoutStatus[] = [
    'PENDING',
    'PROCESSING',
    'PAID',
    'FAILED',
];

function optionsForStatuses(statuses: string[]): StatusOption[] {
    return statuses.map((value) => ({
        value,
        label: getStatusLabel(value),
    }));
}

function formatDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleDateString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function formatCount(value: number): string {
    return new Intl.NumberFormat('id-ID').format(value);
}

function filtersToQuery(
    filters: MonitoringFiltersData,
): Record<string, string> {
    const query: Record<string, string> = {};

    if (filters.search) {
        query.search = filters.search;
    }

    if (filters.dateFrom) {
        query.date_from = filters.dateFrom;
    }

    if (filters.dateTo) {
        query.date_to = filters.dateTo;
    }

    if (filters.poolStatus) {
        query.pool_status = filters.poolStatus;
    }

    if (filters.transactionStatus) {
        query.transaction_status = filters.transactionStatus;
    }

    if (filters.deliveryStatus) {
        query.delivery_status = filters.deliveryStatus;
    }

    if (filters.refundStatus) {
        query.refund_status = filters.refundStatus;
    }

    if (filters.payoutStatus) {
        query.payout_status = filters.payoutStatus;
    }

    return query;
}

const poolColumns: DataTableColumn<PoolRecord>[] = [
    {
        key: 'pool',
        header: 'Pool & Produk',
        className: 'min-w-60',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (pool) => {
            const progress = Math.min(
                Math.round(
                    (pool.currentQuantity / Math.max(pool.targetQuantity, 1)) *
                        100,
                ),
                100,
            );

            return (
                <div className="flex min-w-52 flex-col gap-1">
                    <span className="font-body text-label-lg text-warm-brown">
                        {pool.title}
                    </span>
                    <span className="text-medium-brown">
                        {pool.productName}
                    </span>
                    <div
                        className="mt-1 h-1.5 overflow-hidden rounded-full bg-warm-cream"
                        role="progressbar"
                        aria-label={`Progres ${pool.title}`}
                        aria-valuemin={0}
                        aria-valuemax={pool.targetQuantity}
                        aria-valuenow={pool.currentQuantity}
                    >
                        <span
                            className="block h-full rounded-full bg-harvest-amber"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            );
        },
    },
    {
        key: 'supplier',
        header: 'Supplier',
        className: 'min-w-44 text-warm-brown',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (pool) => pool.supplierName,
    },
    {
        key: 'progress',
        header: 'Progres MOQ / Target',
        className: 'min-w-44 tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (pool) => (
            <span className="whitespace-nowrap">
                {formatCount(pool.currentQuantity)} /{' '}
                {formatCount(pool.targetQuantity)} {pool.unit}{' '}
                <span className="text-medium-brown">
                    (MOQ {formatCount(pool.minQuantity)})
                </span>
            </span>
        ),
    },
    {
        key: 'deadline',
        header: 'Deadline',
        className: 'min-w-32 whitespace-nowrap tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (pool) => formatDate(pool.deadline),
    },
    {
        key: 'status',
        header: 'Status',
        className: 'min-w-36',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (pool) => <MonitoringStatus status={pool.status} />,
    },
];

const transactionColumns: DataTableColumn<TransactionRecord>[] = [
    {
        key: 'code',
        header: 'Kode Transaksi',
        className: 'min-w-52 font-mono text-mono-md tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (transaction) => transaction.code,
    },
    {
        key: 'customer',
        header: 'Customer & Pool',
        className: 'min-w-52',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (transaction) => (
            <>
                {transaction.customerName}
                <span className="block text-medium-brown">
                    {transaction.poolTitle} •{' '}
                    {formatDate(transaction.occurredAt)}
                </span>
            </>
        ),
    },
    {
        key: 'attempt',
        header: 'Percobaan',
        className: 'whitespace-nowrap tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (transaction) => `Ke-${transaction.attemptNumber}`,
    },
    {
        key: 'method',
        header: 'Metode',
        className: 'whitespace-nowrap',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (transaction) => transaction.paymentMethod,
    },
    {
        key: 'amount',
        header: 'Jumlah',
        className: 'whitespace-nowrap font-body text-label-lg tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (transaction) => transaction.amountLabel,
    },
    {
        key: 'status',
        header: 'Status',
        className: 'min-w-32',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (transaction) => <MonitoringStatus status={transaction.status} />,
    },
];

const deliveryColumns: DataTableColumn<DeliveryRecord>[] = [
    {
        key: 'customer',
        header: 'Customer & Pool',
        className: 'min-w-52',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (delivery) => (
            <>
                <span className="font-mono text-mono-md text-warm-brown">
                    {delivery.customerName}
                </span>
                <span className="block text-medium-brown">
                    {delivery.poolTitle}
                </span>
            </>
        ),
    },
    {
        key: 'courier',
        header: 'Kurir & Resi',
        className: 'min-w-48',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (delivery) => (
            <>
                <span>{delivery.courierName}</span>
                <span className="block font-mono text-mono-md text-medium-brown">
                    {delivery.trackingNumber ?? 'Belum ada resi'}
                </span>
            </>
        ),
    },
    {
        key: 'attempt',
        header: 'Pengiriman',
        className: 'min-w-32 tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (delivery) => (
            <>
                <span>Ke-{delivery.attemptNumber}</span>
                {delivery.failedAt ? (
                    <span className="block text-danger-red">
                        Gagal {formatDate(delivery.failedAt)}
                    </span>
                ) : null}
            </>
        ),
    },
    {
        key: 'status',
        header: 'Status & Batas Kirim Ulang',
        className: 'min-w-52',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (delivery) => (
            <div className="flex flex-col items-start gap-1.5">
                <MonitoringStatus status={delivery.status} />
                {delivery.retryDecisionDeadline ? (
                    <span className="font-body text-label-sm text-danger-red tabular-nums">
                        Batas keputusan kirim ulang{' '}
                        {formatDate(delivery.retryDecisionDeadline)}
                    </span>
                ) : null}
            </div>
        ),
    },
];

const refundColumns: DataTableColumn<RefundRecord>[] = [
    {
        key: 'code',
        header: 'Kode Refund',
        className: 'min-w-48 font-mono text-mono-md',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (refund) => (
            <span
                className={
                    refund.status === 'FAILED'
                        ? 'text-danger-red'
                        : 'text-warm-brown'
                }
            >
                {refund.code}
            </span>
        ),
    },
    {
        key: 'customer',
        header: 'Customer & Pool',
        className: 'min-w-52',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (refund) => (
            <>
                <span>{refund.customerName}</span>
                <span className="block text-medium-brown">
                    {refund.poolTitle} • {formatDate(refund.requestedAt)}
                </span>
            </>
        ),
    },
    {
        key: 'subtotal',
        header: 'Subtotal Produk',
        className: 'min-w-36 whitespace-nowrap tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (refund) => refund.refundSubtotalLabel,
    },
    {
        key: 'shipping',
        header: 'Ongkir Dikembalikan',
        className: 'min-w-32 whitespace-nowrap tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (refund) => refund.refundShippingAmountLabel,
    },
    {
        key: 'amount',
        header: 'Total Refund',
        className:
            'min-w-36 whitespace-nowrap font-body text-label-lg tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (refund) => refund.refundAmountLabel,
    },
    {
        key: 'status',
        header: 'Status',
        className: 'min-w-32',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (refund) => <MonitoringStatus status={refund.status} />,
    },
];

const payoutColumns: DataTableColumn<PayoutRecord>[] = [
    {
        key: 'code',
        header: 'Kode Payout',
        className: 'min-w-48 font-mono text-mono-md tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (payout) => payout.code,
    },
    {
        key: 'supplier',
        header: 'Supplier & Pool',
        className: 'min-w-52',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (payout) => (
            <>
                <span>{payout.supplierName}</span>
                <span className="block text-medium-brown">
                    {payout.poolTitle}
                </span>
            </>
        ),
    },
    {
        key: 'destination',
        header: 'Tujuan (Snapshot)',
        className: 'min-w-40 whitespace-nowrap',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (payout) => (
            <span className="whitespace-nowrap">
                {payout.providerName} • {payout.accountIdentifier}
            </span>
        ),
    },
    {
        key: 'amount',
        header: 'Jumlah',
        className:
            'min-w-36 whitespace-nowrap font-body text-label-lg tabular-nums',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (payout) => payout.amountLabel,
    },
    {
        key: 'status',
        header: 'Status',
        className: 'min-w-32',
        headerClassName:
            'px-3 py-2.5 bg-pale-cream font-body text-label-sm text-warm-brown',
        cell: (payout) => <MonitoringStatus status={payout.status} />,
    },
];

const sections = [
    { id: 'pool', label: 'Pool' },
    { id: 'transaksi', label: 'Transaksi' },
    { id: 'pengiriman', label: 'Pengiriman' },
    { id: 'refund', label: 'Refund' },
    { id: 'payout', label: 'Payout' },
] as const;

type MonitoringTab = (typeof sections)[number]['id'];

const defaultTab: MonitoringTab = 'pool';

/**
 * Per-variant presentation, mirroring `.stitch-design/monitoring_operasional_desktop`.
 * Variant 1 (Pool) owns the KPI strip; variants 2-5 are table-focused and carry
 * their own contextual note instead.
 */
const variantMeta: Record<
    MonitoringTab,
    { label: string; searchPlaceholder: string }
> = {
    pool: {
        label: 'Pool',
        searchPlaceholder: 'Cari judul pool atau supplier...',
    },
    transaksi: {
        label: 'Transaksi',
        searchPlaceholder: 'Cari kode transaksi atau customer...',
    },
    pengiriman: {
        label: 'Pengiriman',
        searchPlaceholder: 'Cari resi, kurir, atau customer...',
    },
    refund: {
        label: 'Refund',
        searchPlaceholder: 'Cari kode refund atau customer...',
    },
    payout: {
        label: 'Payout',
        searchPlaceholder: 'Cari kode payout atau supplier...',
    },
};

function isMonitoringTab(value: string): value is MonitoringTab {
    return sections.some((section) => section.id === value);
}

const OperationalMonitoring: OperationalMonitoringPageComponent = ({
    pools,
    transactions,
    deliveries,
    refunds,
    payouts,
    filters,
    poolStats,
    anomalies,
    notificationCount,
    pendingSupplierCount,
    errors,
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<MonitoringTab>(() => {
        if (typeof window === 'undefined') {
            return defaultTab;
        }

        const requestedTab = new URLSearchParams(window.location.search).get(
            'tab',
        );

        return requestedTab && isMonitoringTab(requestedTab)
            ? requestedTab
            : defaultTab;
    });

    setLayoutProps({
        title: 'Monitoring Operasional',
        notificationCount,
        pendingSupplierCount,
        showSearch: false,
    });

    const errorMessages = Object.values(errors).filter(Boolean);

    const selectTab = (tab: MonitoringTab): void => {
        setActiveTab(tab);

        if (typeof window === 'undefined') {
            return;
        }

        const url = new URL(window.location.href);

        if (tab === defaultTab) {
            url.searchParams.delete('tab');
        } else {
            url.searchParams.set('tab', tab);
        }

        window.history.replaceState(window.history.state, '', url);
    };

    const handleTabKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ): void => {
        const step =
            event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

        if (step === 0) {
            return;
        }

        event.preventDefault();

        const nextIndex = (index + step + sections.length) % sections.length;
        const nextTab = sections[nextIndex].id;

        selectTab(nextTab);
        document.getElementById(`tab-${nextTab}`)?.focus();
    };

    const applyFilters = (
        nextFilters: Partial<MonitoringFiltersData>,
    ): void => {
        const updatedFilters = { ...filters, ...nextFilters };

        router.get(
            operationalMonitoringIndex.url(),
            filtersToQuery(updatedFilters),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
            },
        );
    };

    const resetFilters = (): void => {
        applyFilters({
            search: '',
            dateFrom: '',
            dateTo: '',
            poolStatus: '',
            transactionStatus: '',
            deliveryStatus: '',
            refundStatus: '',
            payoutStatus: '',
        });
    };

    const exportUrl = (section: string): string =>
        monitoringExport.url({ section }, { query: filtersToQuery(filters) });

    const anomalyItems: {
        label: string;
        count: number;
        section: MonitoringTab;
    }[] = [
        {
            label: 'Transaksi gagal',
            count: anomalies.failedTransactions,
            section: 'transaksi',
        },
        {
            label: 'Pengiriman gagal',
            count: anomalies.failedDeliveries,
            section: 'pengiriman',
        },
        {
            label: 'Refund gagal',
            count: anomalies.failedRefunds,
            section: 'refund',
        },
        {
            label: 'Payout gagal',
            count: anomalies.failedPayouts,
            section: 'payout',
        },
    ];
    const activeAnomalies = anomalyItems.filter((item) => item.count > 0);

    return (
        <>
            <Head title="Monitoring Operasional" />

            <div className="flex flex-col gap-6">
                <div
                    role="tablist"
                    aria-label="Area monitoring"
                    className="flex flex-wrap gap-2 self-start rounded-lg border border-card-border bg-light-surface-container-lowest p-2 shadow-sm"
                >
                    {sections.map((section, index) => {
                        const isActive = section.id === activeTab;

                        return (
                            <button
                                key={section.id}
                                type="button"
                                role="tab"
                                id={`tab-${section.id}`}
                                aria-selected={isActive}
                                aria-controls={`panel-${section.id}`}
                                tabIndex={isActive ? 0 : -1}
                                onClick={() => selectTab(section.id)}
                                onKeyDown={(event) =>
                                    handleTabKeyDown(event, index)
                                }
                                className={`duration-state-change cursor-pointer rounded px-3.5 py-2 font-body text-label-sm whitespace-nowrap transition-colors ease-state-change focus-visible:outline-2 focus-visible:outline-harvest-amber ${
                                    isActive
                                        ? 'bg-harvest-amber text-on-harvest-amber'
                                        : 'bg-pale-cream text-warm-brown hover:bg-light-primary-container'
                                }`}
                            >
                                {section.label}
                            </button>
                        );
                    })}
                </div>

                {errorMessages.length > 0 ? (
                    <div
                        role="alert"
                        aria-labelledby="monitoring-error-heading"
                        className="rounded-lg border border-danger-red bg-light-error-container p-4 text-danger-red"
                    >
                        <h2
                            id="monitoring-error-heading"
                            className="font-body text-label-lg"
                        >
                            Filter perlu diperiksa
                        </h2>
                        <ul className="mt-2 list-disc pl-5 font-body text-body-sm">
                            {errorMessages.map((message, index) => (
                                <li key={`${message}-${index}`}>{message}</li>
                            ))}
                        </ul>
                    </div>
                ) : null}

                {activeAnomalies.length > 0 ? (
                    <section
                        aria-label="Peringatan operasional"
                        role="status"
                        className="flex flex-col gap-3 rounded-lg border border-light-tertiary bg-light-error-container/50 p-4"
                    >
                        <div className="flex items-center gap-2">
                            <CircleAlert
                                size={18}
                                aria-hidden="true"
                                className="text-danger-red"
                            />
                            <h2 className="font-headline text-title-md text-warm-brown">
                                Perlu perhatian
                            </h2>
                        </div>
                        <ul className="flex flex-wrap gap-x-6 gap-y-2">
                            {activeAnomalies.map((item) => (
                                <li key={item.section}>
                                    <button
                                        type="button"
                                        onClick={() => selectTab(item.section)}
                                        className="cursor-pointer font-body text-body-sm text-danger-red underline decoration-danger-red/40 underline-offset-2"
                                    >
                                        {item.label}: {formatCount(item.count)}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}

                {isLoading ? (
                    <p
                        role="status"
                        aria-live="polite"
                        className="font-body text-body-sm text-medium-brown"
                    >
                        Memuat data monitoring…
                    </p>
                ) : null}

                <div
                    role="tabpanel"
                    id="panel-pool"
                    aria-labelledby="tab-pool"
                    hidden={activeTab !== 'pool'}
                    className="flex flex-col gap-4"
                >
                    <section
                        aria-label="Ringkasan pool"
                        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
                    >
                        <StatCard
                            title="Total pool"
                            value={formatCount(poolStats.total)}
                            icon={Layers}
                        />
                        <StatCard
                            title="Aktif"
                            value={formatCount(poolStats.active)}
                            icon={Zap}
                        />
                        <StatCard
                            title="MOQ tercapai"
                            value={formatCount(poolStats.moqReached)}
                            icon={CircleCheck}
                            iconTone="positive"
                        />
                        <StatCard
                            title="Berakhir / batal"
                            value={formatCount(poolStats.endedOrCanceled)}
                            icon={CircleX}
                            iconTone="negative"
                        />
                    </section>

                    <MonitoringFilters
                        sectionLabel={variantMeta.pool.label}
                        searchPlaceholder={variantMeta.pool.searchPlaceholder}
                        filters={filters}
                        errors={errors}
                        processing={isLoading}
                        onApply={applyFilters}
                        onReset={resetFilters}
                        status={filters.poolStatus}
                        statusOptions={optionsForStatuses(poolStatuses)}
                        statusError={errors.pool_status}
                        onStatusChange={(poolStatus) =>
                            applyFilters({ poolStatus })
                        }
                    />

                    <MonitoringSection
                        sectionId="pool"
                        title="Monitoring Pool"
                        records={pools}
                        columns={poolColumns}
                        exportUrl={exportUrl('pools')}
                        emptyMessage="Belum ada pool yang cocok dengan filter."
                        isLoading={isLoading}
                    />
                </div>

                <div
                    role="tabpanel"
                    id="panel-transaksi"
                    aria-labelledby="tab-transaksi"
                    hidden={activeTab !== 'transaksi'}
                    className="flex flex-col gap-4"
                >
                    <MonitoringFilters
                        sectionLabel={variantMeta.transaksi.label}
                        searchPlaceholder={
                            variantMeta.transaksi.searchPlaceholder
                        }
                        filters={filters}
                        errors={errors}
                        processing={isLoading}
                        onApply={applyFilters}
                        onReset={resetFilters}
                        status={filters.transactionStatus}
                        statusOptions={optionsForStatuses(transactionStatuses)}
                        statusError={errors.transaction_status}
                        onStatusChange={(transactionStatus) =>
                            applyFilters({ transactionStatus })
                        }
                    />

                    <MonitoringSection
                        sectionId="transaksi"
                        title="Monitoring Transaksi"
                        records={transactions}
                        columns={transactionColumns}
                        exportUrl={exportUrl('transactions')}
                        emptyMessage="Belum ada transaksi yang cocok dengan filter."
                        isLoading={isLoading}
                    />
                </div>

                <div
                    role="tabpanel"
                    id="panel-pengiriman"
                    aria-labelledby="tab-pengiriman"
                    hidden={activeTab !== 'pengiriman'}
                    className="flex flex-col gap-4"
                >
                    <MonitoringFilters
                        sectionLabel={variantMeta.pengiriman.label}
                        searchPlaceholder={
                            variantMeta.pengiriman.searchPlaceholder
                        }
                        filters={filters}
                        errors={errors}
                        processing={isLoading}
                        onApply={applyFilters}
                        onReset={resetFilters}
                        status={filters.deliveryStatus}
                        statusOptions={optionsForStatuses(deliveryStatuses)}
                        statusError={errors.delivery_status}
                        onStatusChange={(deliveryStatus) =>
                            applyFilters({ deliveryStatus })
                        }
                    />

                    <MonitoringSection
                        sectionId="pengiriman"
                        title="Monitoring Pengiriman"
                        records={deliveries}
                        columns={deliveryColumns}
                        exportUrl={exportUrl('deliveries')}
                        emptyMessage="Belum ada pengiriman yang cocok dengan filter."
                        isLoading={isLoading}
                    />
                </div>

                <div
                    role="tabpanel"
                    id="panel-refund"
                    aria-labelledby="tab-refund"
                    hidden={activeTab !== 'refund'}
                    className="flex flex-col gap-4"
                >
                    <MonitoringFilters
                        sectionLabel={variantMeta.refund.label}
                        searchPlaceholder={variantMeta.refund.searchPlaceholder}
                        filters={filters}
                        errors={errors}
                        processing={isLoading}
                        onApply={applyFilters}
                        onReset={resetFilters}
                        status={filters.refundStatus}
                        statusOptions={optionsForStatuses(refundStatuses)}
                        statusError={errors.refund_status}
                        onStatusChange={(refundStatus) =>
                            applyFilters({ refundStatus })
                        }
                    />

                    <MonitoringSection
                        sectionId="refund"
                        title="Monitoring Refund"
                        records={refunds}
                        columns={refundColumns}
                        exportUrl={exportUrl('refunds')}
                        emptyMessage="Belum ada refund yang cocok dengan filter."
                        isLoading={isLoading}
                    />

                    <div
                        role="note"
                        className="flex items-center gap-2.5 rounded-lg border border-info-blue bg-pale-cream p-3.5"
                    >
                        <CircleAlert
                            size={18}
                            aria-hidden="true"
                            className="shrink-0 text-info-blue"
                        />
                        <p className="font-body text-body-sm text-warm-brown">
                            Ongkir yang ditanggung supplier tidak dikembalikan.
                        </p>
                    </div>
                </div>

                <div
                    role="tabpanel"
                    id="panel-payout"
                    aria-labelledby="tab-payout"
                    hidden={activeTab !== 'payout'}
                    className="flex flex-col gap-4"
                >
                    <MonitoringFilters
                        sectionLabel={variantMeta.payout.label}
                        searchPlaceholder={variantMeta.payout.searchPlaceholder}
                        filters={filters}
                        errors={errors}
                        processing={isLoading}
                        onApply={applyFilters}
                        onReset={resetFilters}
                        status={filters.payoutStatus}
                        statusOptions={optionsForStatuses(payoutStatuses)}
                        statusError={errors.payout_status}
                        onStatusChange={(payoutStatus) =>
                            applyFilters({ payoutStatus })
                        }
                    />

                    <MonitoringSection
                        sectionId="payout"
                        title="Monitoring Payout"
                        records={payouts}
                        columns={payoutColumns}
                        exportUrl={exportUrl('payouts')}
                        emptyMessage="Belum ada payout yang cocok dengan filter."
                        isLoading={isLoading}
                    />
                </div>
            </div>
        </>
    );
};

OperationalMonitoring.layout = [
    [AdminLayout, { title: 'Monitoring Operasional', showSearch: false }],
];

export default OperationalMonitoring;
