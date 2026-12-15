import { Info, Loader2 } from 'lucide-react';

interface DecisionPanelProps {
    processing: 'approve' | 'reject' | null;
    error?: string;
    onApprove: () => void;
    onReject: () => void;
}

export function DecisionPanel({ processing, error, onApprove, onReject }: DecisionPanelProps) {
    const busy = processing !== null;

    return (
        <div className="rounded-xl border border-card-border bg-white p-4 sm:p-5">
            <h2 className="font-heading text-title-sm text-warm-brown">Keputusan kamu</h2>
            <p className="mt-1 font-body text-body-sm text-muted-brown">
                Pilih salah satu. Keputusan tidak dapat diubah setelah dikirim.
            </p>

            {error && (
                <p role="alert" className="mt-3 rounded-lg border border-danger-red/20 bg-light-error-container px-3 py-2 font-body text-body-sm text-danger-red">
                    {error}
                </p>
            )}

            <div className="mt-4 hidden flex-col gap-3 lg:flex lg:flex-row">
                <button
                    type="button"
                    onClick={onApprove}
                    disabled={busy}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-green px-5 py-3 font-body text-label-lg text-white transition-colors hover:bg-dark-green disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing === 'approve' && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                    Setuju Kirim Ulang
                </button>
                <button
                    type="button"
                    onClick={onReject}
                    disabled={busy}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-danger-red/40 bg-white px-5 py-3 font-body text-label-lg text-danger-red transition-colors hover:bg-light-error-container disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing === 'reject' && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                    Tolak dan Minta Refund
                </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg bg-cream px-3 py-3">
                <Info size={16} className="mt-0.5 shrink-0 text-muted-brown" aria-hidden="true" />
                <p className="font-body text-caption text-medium-brown">
                    Detail biaya kirim ulang akan dikonfirmasi oleh supplier. Jika salah satu pihak menolak atau waktu habis, refund diproses otomatis.
                </p>
            </div>
        </div>
    );
}
