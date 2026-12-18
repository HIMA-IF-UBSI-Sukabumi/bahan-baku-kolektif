import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { RetryApprovalStatus } from '../types';

interface ApprovalStatusCardProps {
    approval: {
        customer: { status: RetryApprovalStatus; at: string | null };
        supplier: { status: RetryApprovalStatus; at: string | null };
    };
    supplierName: string;
}

function formatDate(value: string | null): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function StatusBadge({ status }: { status: RetryApprovalStatus }) {
    if (status === 'approved') {
        return (
            <span className="bg-light-success-container text-dark-green inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-body text-label-sm">
                <CheckCircle2 size={14} aria-hidden="true" />
                Menyetujui
            </span>
        );
    }
    if (status === 'rejected') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-light-error-container px-2.5 py-1 font-body text-label-sm text-danger-red">
                <XCircle size={14} aria-hidden="true" />
                Menolak
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 font-body text-label-sm text-amber-800">
            <Clock size={14} aria-hidden="true" />
            Belum memutuskan
        </span>
    );
}

function ApprovalItem({
    label,
    name,
    status,
    at,
}: {
    label: string;
    name: string;
    status: RetryApprovalStatus;
    at: string | null;
}) {
    return (
        <div className="rounded-lg border border-card-border bg-pale-cream p-4">
            <p className="text-muted-brown font-body text-label-sm tracking-wide uppercase">
                {label}
            </p>
            <p className="mt-1 font-body text-body-sm font-semibold text-warm-brown">
                {name}
            </p>
            <div className="mt-3">
                <StatusBadge status={status} />
            </div>
            <p className="text-caption text-muted-brown mt-2 font-body">
                {status === 'waiting'
                    ? 'Menunggu keputusan.'
                    : `Diperbarui: ${formatDate(at)}`}
            </p>
        </div>
    );
}

export function ApprovalStatusCard({
    approval,
    supplierName,
}: ApprovalStatusCardProps) {
    return (
        <div className="rounded-xl border border-card-border bg-white p-4 sm:p-5">
            <h2 className="font-heading text-title-sm text-warm-brown">
                Status persetujuan
            </h2>
            <p className="text-muted-brown mt-1 font-body text-body-sm">
                Kirim ulang hanya berjalan jika kamu dan supplier sama-sama
                menyetujui.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <ApprovalItem
                    label="Kamu"
                    name="Keputusan kamu"
                    status={approval.customer.status}
                    at={approval.customer.at}
                />
                <ApprovalItem
                    label="Supplier"
                    name={supplierName}
                    status={approval.supplier.status}
                    at={approval.supplier.at}
                />
            </div>
        </div>
    );
}
