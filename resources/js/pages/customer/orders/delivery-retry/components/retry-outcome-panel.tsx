import { Link } from '@inertiajs/react';
import { CheckCircle2, Clock, Info } from 'lucide-react';
import type { RetryDecisionState } from '../types';

interface RetryOutcomePanelProps {
    state: RetryDecisionState;
    newDeliveryUrl: string | null;
    refund: { refundCode: string; url: string | null } | null;
    fallbackDetailUrl: string;
}

export function RetryOutcomePanel({
    state,
    newDeliveryUrl,
    refund,
    fallbackDetailUrl,
}: RetryOutcomePanelProps) {
    if (state === 'awaiting_customer') {
        return null;
    }

    if (state === 'customer_approved') {
        return (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                    <Clock
                        size={20}
                        className="mt-0.5 shrink-0 text-amber-700"
                        aria-hidden="true"
                    />
                    <div>
                        <p className="font-heading text-title-sm text-warm-brown">
                            Kamu sudah menyetujui.
                        </p>
                        <p className="mt-1 font-body text-body-sm text-medium-brown">
                            Menunggu keputusan supplier. Halaman ini akan
                            diperbarui saat ada perubahan.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (state === 'approved_both') {
        return (
            <div className="border-primary-green/20 bg-light-success-container rounded-xl border p-4 sm:p-5">
                <div className="flex items-start gap-3">
                    <CheckCircle2
                        size={20}
                        className="text-primary-green mt-0.5 shrink-0"
                        aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="font-heading text-title-sm text-dark-green">
                            Kirim ulang disetujui.
                        </p>
                        <p className="mt-1 font-body text-body-sm text-medium-brown">
                            Supplier akan mengirim ulang pesananmu. Kamu bisa
                            memantau pengiriman baru dari detail pesanan.
                        </p>
                        <Link
                            href={newDeliveryUrl ?? fallbackDetailUrl}
                            className="bg-primary-green hover:bg-dark-green mt-4 inline-flex items-center justify-center rounded-lg px-5 py-2.5 font-body text-label-lg text-white transition-colors"
                        >
                            Lacak Pengiriman Baru
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-cream rounded-xl border border-card-border p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <Info
                    size={20}
                    className="mt-0.5 shrink-0 text-warm-brown"
                    aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                    <p className="font-heading text-title-sm text-warm-brown">
                        Refund sedang diproses.
                    </p>
                    <p className="mt-1 font-body text-body-sm text-medium-brown">
                        Pengiriman ulang tidak dilanjutkan. Dana akan
                        dikembalikan sesuai estimasi.
                    </p>
                    {refund && (
                        <p className="mt-2 font-body text-body-sm text-warm-brown">
                            Kode refund:{' '}
                            <span className="font-semibold">
                                {refund.refundCode}
                            </span>
                        </p>
                    )}
                    {refund?.url ? (
                        <Link
                            href={refund.url}
                            className="mt-4 inline-flex items-center justify-center rounded-lg border border-card-border bg-pale-cream px-5 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream"
                        >
                            Lihat Status Refund
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            title="Halaman status refund segera tersedia"
                            className="text-muted-brown mt-4 inline-flex cursor-not-allowed items-center justify-center rounded-lg border border-card-border bg-pale-cream px-5 py-2.5 font-body text-label-lg opacity-70"
                        >
                            Lihat Status Refund
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
