import { Clock } from 'lucide-react';
import { formatCountdownLabel, useCountdown } from '@/hooks/use-countdown';

interface RetryCountdownCardProps {
    deadline: string | null;
    remainingPercent: number;
    isExpired: boolean;
}

export function RetryCountdownCard({
    deadline,
    remainingPercent,
    isExpired,
}: RetryCountdownCardProps) {
    const remainingMs = useCountdown(deadline);
    const urgent =
        !isExpired && remainingMs > 0 && remainingMs < 60 * 60 * 1000;
    const label =
        isExpired || remainingMs <= 0
            ? 'Waktu keputusan habis'
            : `Batas keputusan: sisa ${formatCountdownLabel(remainingMs)}`;

    return (
        <div
            className={`rounded-xl border bg-white p-4 sm:p-5 ${urgent ? 'border-danger-red/30' : 'border-card-border'}`}
        >
            <div className="flex items-start gap-3">
                <span
                    className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${urgent || isExpired ? 'bg-light-error-container text-danger-red' : 'bg-amber-50 text-amber-700'}`}
                >
                    <Clock size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <p
                        className={`font-heading text-title-sm ${urgent || isExpired ? 'text-danger-red' : 'text-warm-brown'}`}
                    >
                        {label}
                    </p>
                    <p className="text-muted-brown mt-1 font-body text-body-sm">
                        Jika lewat batas waktu tanpa keputusan, refund akan
                        diproses otomatis.
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-pale-cream">
                        <div
                            role="progressbar"
                            aria-label="Sisa waktu keputusan"
                            aria-valuenow={Math.max(
                                0,
                                Math.min(100, remainingPercent),
                            )}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className={`h-full rounded-full transition-all ${urgent || isExpired ? 'bg-danger-red' : 'bg-amber-500'}`}
                            style={{
                                width: `${Math.max(0, Math.min(100, remainingPercent))}%`,
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
