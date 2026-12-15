import { CheckCircle2, Clock, RotateCcw, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { PayoutSummary } from '../types';
import { formatCurrency } from '../utils';

interface SummaryTabProps {
    summary: PayoutSummary;
    onRequest: () => void;
}

interface StatCardProps {
    label: string;
    amount: string;
    note: string;
    icon: ReactNode;
    iconClass: string;
    amountClass?: string;
    action?: ReactNode;
}

function StatCard({
    label,
    amount,
    note,
    icon,
    iconClass,
    amountClass,
    action,
}: StatCardProps) {
    return (
        <article className="flex flex-col gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-3.5 shadow-sm lg:p-4">
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-medium-brown">
                    {label}
                </span>
                <span
                    className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded border border-card-border',
                        iconClass,
                    )}
                >
                    {icon}
                </span>
            </div>
            <span
                className={cn(
                    'font-headline text-title-md tabular-nums lg:text-title-lg',
                    amountClass ?? 'text-warm-brown',
                )}
            >
                {formatCurrency(amount)}
            </span>
            <span className="font-body text-body-sm text-medium-brown tabular-nums">
                {note}
            </span>
            {action}
        </article>
    );
}

export function SummaryTab({ summary, onRequest }: SummaryTabProps) {
    const hasReadyAmount = Number(summary.readyAmount) > 0;

    return (
        <section className="flex flex-col gap-3 lg:gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    Ringkasan Dana
                </h2>
                <span className="font-body text-body-sm text-medium-brown">
                    Perhitungan otomatis dari pesanan terkirim
                </span>
            </div>

            {/*
              Definisi metrik ringkasan dana:
              - Dana Ditahan Platform = total subtotal pesanan pada pool yang
                masih berjalan (belum COMPLETED / EXPIRED / CANCELED) dan belum
                direfund.
              - Siap Dicairkan = subtotal pesanan COMPLETED dengan pengiriman
                DELIVERED pada pool COMPLETED yang belum punya payout.
              - Sudah Dicairkan = total payout berstatus PAID.
              - Direfund ke Customer = total refund atas pesanan supplier ini.
            */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                <StatCard
                    label="Dana Ditahan Platform"
                    amount={summary.heldAmount}
                    note={`Dari ${summary.heldOrders} pesanan dalam proses`}
                    icon={<Clock className="size-4" aria-hidden="true" />}
                    iconClass="bg-light-primary-container text-warm-brown"
                />
                <StatCard
                    label="Siap Dicairkan"
                    amount={summary.readyAmount}
                    note={`${summary.readyOrders} pesanan selesai diterima`}
                    icon={<Wallet className="size-4" aria-hidden="true" />}
                    iconClass="bg-savings-bg text-savings-green"
                    amountClass="text-savings-green"
                    action={
                        hasReadyAmount ? (
                            <button
                                type="button"
                                onClick={onRequest}
                                className="mt-auto w-full rounded bg-harvest-amber px-3 py-2 font-body text-label-sm text-on-harvest-amber hover:bg-amber-hover lg:text-label-lg"
                            >
                                Ajukan Payout
                            </button>
                        ) : null
                    }
                />
                <StatCard
                    label="Sudah Dicairkan"
                    amount={summary.paidAmount}
                    note={`Total ${summary.paidCount} pencairan berhasil`}
                    icon={
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                    }
                    iconClass="bg-pale-cream text-warm-brown"
                />
                <StatCard
                    label="Direfund ke Customer"
                    amount={summary.refundedAmount}
                    note={`${summary.refundedOrders} pesanan gagal kirim`}
                    icon={<RotateCcw className="size-4" aria-hidden="true" />}
                    iconClass="bg-light-error-container text-danger-red"
                    amountClass="text-danger-red"
                />
            </div>

            <div
                role="note"
                className="flex items-start gap-2.5 rounded-lg border border-info-blue bg-pale-cream p-3.5 lg:items-center lg:p-4"
            >
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-info-blue font-body text-label-sm text-light-on-primary lg:mt-0 lg:size-5">
                    i
                </span>
                <p className="font-body text-body-sm text-warm-brown">
                    Dana ditahan sampai hasil pengiriman pool terselesaikan.
                    Pesanan yang direfund tidak dihitung sebagai penjualan.
                </p>
            </div>
        </section>
    );
}
