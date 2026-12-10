import { Link } from '@inertiajs/react';
import {
    CircleAlert,
    CircleCheck,
    CircleX,
    Clock3,
    Download,
    Layers,
    PackageCheck,
    Truck,
} from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/badge';
import { DataTable, type DataTableColumn } from '@/components/data-table';
import type { PaginatedData } from '../types';

interface MonitoringSectionProps<Row extends { id: string }> {
    sectionId: string;
    title: string;
    records: PaginatedData<Row>;
    columns: DataTableColumn<Row>[];
    exportUrl: string;
    emptyMessage: string;
    isLoading: boolean;
}

const statusPresentation: Record<
    string,
    { label: string; tone: BadgeTone; Icon: typeof Clock3 }
> = {
    OPEN: { label: 'Aktif', tone: 'warning', Icon: Layers },
    MOQ_REACHED: { label: 'MOQ tercapai', tone: 'positive', Icon: CircleCheck },
    LOCKED: { label: 'Dikunci', tone: 'info', Icon: Clock3 },
    PROCESSING: { label: 'Diproses', tone: 'info', Icon: Clock3 },
    COMPLETED: { label: 'Selesai', tone: 'positive', Icon: CircleCheck },
    EXPIRED: { label: 'Berakhir', tone: 'negative', Icon: Clock3 },
    CANCELED: { label: 'Dibatalkan', tone: 'negative', Icon: CircleX },
    PENDING: { label: 'Menunggu', tone: 'warning', Icon: Clock3 },
    PAID: { label: 'Dibayar', tone: 'positive', Icon: CircleCheck },
    FAILED: { label: 'Gagal', tone: 'negative', Icon: CircleAlert },
    PENDING_PAYMENT: {
        label: 'Menunggu pembayaran',
        tone: 'warning',
        Icon: Clock3,
    },
    FULFILLING: { label: 'Dipenuhi', tone: 'info', Icon: PackageCheck },
    DELIVERY_ISSUE: {
        label: 'Kendala pengiriman',
        tone: 'negative',
        Icon: Truck,
    },
    REFUND_PENDING: { label: 'Refund diproses', tone: 'warning', Icon: Clock3 },
    REFUNDED: { label: 'Direfund', tone: 'positive', Icon: CircleCheck },
    CANCELLED: { label: 'Dibatalkan', tone: 'negative', Icon: CircleX },
    READY_TO_SHIP: {
        label: 'Siap dikirim',
        tone: 'warning',
        Icon: PackageCheck,
    },
    SHIPPED: { label: 'Dikirim', tone: 'info', Icon: Truck },
    IN_TRANSIT: { label: 'Dalam perjalanan', tone: 'info', Icon: Truck },
    DELIVERED: { label: 'Diterima', tone: 'positive', Icon: CircleCheck },
};

export function getStatusLabel(status: string): string {
    return statusPresentation[status]?.label ?? status;
}

export function MonitoringStatus({ status }: { status: string }) {
    const presentation = statusPresentation[status] ?? {
        label: status,
        tone: 'neutral' as const,
        Icon: CircleAlert,
    };
    const { Icon } = presentation;

    return (
        <Badge tone={presentation.tone}>
            <Icon size={14} aria-hidden="true" />
            {presentation.label}
        </Badge>
    );
}

function paginationLabel(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}

function Pagination({ links }: { links: PaginatedData<unknown>['links'] }) {
    if (links.length < 2) {
        return null;
    }

    return (
        <nav
            aria-label="Halaman data operasional"
            className="flex flex-wrap items-center justify-center gap-1.5"
        >
            {links.map((link, index) =>
                link.url ? (
                    <Link
                        key={`${link.label}-${index}`}
                        href={link.url}
                        preserveState
                        preserveScroll
                        aria-current={link.active ? 'page' : undefined}
                        className={`duration-state-change min-w-9 rounded px-3 py-2 text-center font-body text-label-sm transition-colors ease-state-change ${
                            link.active
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream'
                        }`}
                    >
                        {paginationLabel(link.label)}
                    </Link>
                ) : (
                    <span
                        key={`${link.label}-${index}`}
                        aria-disabled="true"
                        className="min-w-9 rounded border border-card-border bg-pale-cream px-3 py-2 text-center font-body text-label-sm text-medium-brown/60"
                    >
                        {paginationLabel(link.label)}
                    </span>
                ),
            )}
        </nav>
    );
}

export function MonitoringSection<Row extends { id: string }>({
    sectionId,
    title,
    records,
    columns,
    exportUrl,
    emptyMessage,
    isLoading,
}: MonitoringSectionProps<Row>) {
    return (
        <section
            id={sectionId}
            aria-labelledby={`${sectionId}-heading`}
            className="flex flex-col gap-4"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                    id={`${sectionId}-heading`}
                    className="font-headline text-title-lg text-warm-brown"
                >
                    {title}
                </h2>
                <a
                    href={exportUrl}
                    download
                    className="duration-state-change inline-flex items-center gap-2 rounded border border-card-border bg-light-surface-container-lowest px-4 py-2 font-body text-label-sm whitespace-nowrap text-warm-brown transition-colors ease-state-change hover:bg-pale-cream"
                >
                    <Download size={17} aria-hidden="true" />
                    Ekspor CSV
                </a>
            </div>

            {isLoading ? (
                <p
                    role="status"
                    aria-live="polite"
                    className="font-body text-label-sm text-medium-brown"
                >
                    Memuat data terbaru…
                </p>
            ) : null}

            <div className="overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm">
                <DataTable
                    columns={columns}
                    rows={records.data}
                    rowKey={(record) => record.id}
                    emptyMessage={emptyMessage}
                    className="px-3 sm:px-4"
                />
                <div className="flex flex-col items-center justify-between gap-3 border-t border-card-border bg-pale-cream px-4 py-3 text-center font-body text-label-sm text-medium-brown sm:flex-row sm:text-left">
                    <span>
                        {records.total === 0
                            ? 'Belum ada data untuk filter ini'
                            : `Menampilkan ${records.from ?? 0}–${records.to ?? 0} dari ${records.total} data`}
                    </span>
                    <Pagination links={records.links} />
                </div>
            </div>
        </section>
    );
}
