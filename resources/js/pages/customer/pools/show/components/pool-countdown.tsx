import { Clock } from 'lucide-react';
import { formatCountdownLabel, useCountdown } from '@/hooks/use-countdown';

interface PoolCountdownProps {
    deadline: string | null;
    isExpired: boolean;
    fallbackLabel: string;
}

export function PoolCountdown({
    deadline,
    isExpired,
    fallbackLabel,
}: PoolCountdownProps) {
    const remainingMs = useCountdown(deadline);
    const label =
        isExpired || (deadline !== null && remainingMs <= 0)
            ? 'Pool berakhir'
            : deadline === null
              ? fallbackLabel
              : formatCountdownLabel(remainingMs);

    return (
        <div
            role="timer"
            className="inline-flex items-center gap-2 rounded-md border border-card-border bg-pale-cream px-3 py-2 text-warm-brown"
        >
            <Clock className="size-4 text-warm-brown" aria-hidden="true" />
            <span className="font-body text-label-lg tabular-nums">
                {label}
            </span>
        </div>
    );
}
