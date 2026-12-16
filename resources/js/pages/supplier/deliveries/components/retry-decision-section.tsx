import { Link } from '@inertiajs/react';
import { ArrowRight, Clock, RotateCcw, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { RetryDecisionSnapshot } from '../detail.types';

interface RetryDecisionSectionProps {
    deliveryId: string;
    retry: RetryDecisionSnapshot;
}

const decisionLabels = {
    PENDING: 'Menunggu',
    APPROVED: 'Menyetujui',
    REJECTED: 'Menolak',
};

const decisionTones = {
    PENDING: 'text-amber-hover',
    APPROVED: 'text-savings-green',
    REJECTED: 'text-danger-red',
};

function decisionLabel(
    value: RetryDecisionSnapshot['supplierDecision'],
): string {
    return decisionLabels[value];
}

function formatDate(value: string | null): string {
    if (!value) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));
}

export function RetryDecisionSection({
    deliveryId,
    retry,
}: RetryDecisionSectionProps) {
    const expired =
        retry.deadline !== null && new Date(retry.deadline) <= new Date();

    return (
        <section className="flex flex-col gap-3 border-t border-card-border pt-4">
            <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Keputusan Kirim Ulang
                </h2>
                {retry.deadline ? (
                    <span
                        className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-label-sm',
                            expired
                                ? 'bg-light-error-container text-danger-red'
                                : 'bg-light-primary-container text-amber-hover',
                        )}
                    >
                        <Clock className="size-3.5" aria-hidden="true" />
                        {expired
                            ? 'Batas waktu habis'
                            : `Sampai ${formatDate(retry.deadline)}`}
                    </span>
                ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg border border-card-border bg-pale-cream p-3">
                <div className="flex flex-col gap-0.5">
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                        Supplier (Kamu)
                    </span>
                    <span
                        className={cn(
                            'font-body text-label-lg',
                            decisionTones[retry.supplierDecision],
                        )}
                    >
                        {decisionLabel(retry.supplierDecision)}
                    </span>
                </div>
                <div className="flex flex-col gap-0.5">
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                        Customer
                    </span>
                    <span
                        className={cn(
                            'font-body text-label-lg',
                            decisionTones[retry.customerDecision],
                        )}
                    >
                        {decisionLabel(retry.customerDecision)}
                    </span>
                </div>
            </div>

            {retry.canDecide ? (
                <Link
                    href={supplier.retryDecisions.index.url({
                        query: { delivery: deliveryId },
                    })}
                    className="inline-flex w-fit items-center gap-1.5 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover"
                >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Putuskan Kirim Ulang
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            ) : null}

            {retry.refund ? (
                <div className="flex flex-col gap-1 rounded-lg border border-card-border bg-light-error-container p-3">
                    <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-danger-red">
                        <Wallet className="size-3.5" aria-hidden="true" />
                        Pengiriman gagal dan sudah direfund otomatis
                    </span>
                    <span className="font-headline text-title-md text-danger-red tabular-nums">
                        {formatCurrency(retry.refund.amount)}
                    </span>
                    <span className="font-mono text-mono-md text-danger-red">
                        {retry.refund.code} • {retry.refund.status}
                    </span>
                </div>
            ) : null}

            {retry.retryDeliveryId ? (
                <Link
                    href={supplier.deliveries.show.url(retry.retryDeliveryId)}
                    className="inline-flex w-fit items-center gap-1.5 font-body text-label-lg text-amber-hover hover:underline"
                >
                    Lihat pengiriman ulang
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            ) : null}
        </section>
    );
}
