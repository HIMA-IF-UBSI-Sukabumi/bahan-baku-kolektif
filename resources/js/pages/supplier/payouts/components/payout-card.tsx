import { cn } from '@/lib/utils';
import type { PayoutItem } from '../types';
import {
    formatCurrency,
    formatShortDate,
    maskAccountIdentifier,
    payoutStatusLabel,
} from '../utils';

interface PayoutCardProps {
    payout: PayoutItem;
    selected: boolean;
    onOpen: (payout: PayoutItem) => void;
}

export function PayoutCard({ payout, selected, onOpen }: PayoutCardProps) {
    return (
        <article
            role="button"
            tabIndex={0}
            aria-label={`Lihat detail payout ${payout.code}`}
            onClick={() => onOpen(payout)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen(payout);
                }
            }}
            className={cn(
                'flex cursor-pointer flex-col gap-2.5 rounded-lg bg-light-surface-container-lowest p-4 shadow-sm',
                selected
                    ? 'border-2 border-harvest-amber'
                    : 'border border-card-border',
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                    {payout.code}
                </span>
                <span
                    className={cn(
                        'rounded-full px-2 py-0.5 font-body text-label-sm whitespace-nowrap',
                        payout.status === 'PAID'
                            ? 'bg-savings-bg text-savings-green'
                            : payout.status === 'FAILED'
                              ? 'bg-light-error-container text-danger-red'
                              : 'border border-card-border bg-light-primary-container text-warm-brown',
                    )}
                >
                    {payoutStatusLabel(payout.status)}
                </span>
            </div>

            <span className="font-body text-body-sm text-warm-brown">
                {payout.poolTitle} • {payout.destination.provider}{' '}
                {maskAccountIdentifier(
                    payout.destination.accountIdentifier,
                    payout.destination.method,
                )}
            </span>

            <div className="flex items-center justify-between gap-2 border-t border-card-border pt-2">
                <span className="font-headline text-title-md text-warm-brown tabular-nums">
                    {formatCurrency(payout.amount)}
                </span>
                <span className="rounded-full border border-card-border bg-light-primary-container px-2 py-0.5 font-body text-label-sm whitespace-nowrap text-warm-brown tabular-nums">
                    {/* {payout.sequenceLabel} •{' '} */}
                    {formatShortDate(payout.requestedAt)}
                </span>
            </div>
        </article>
    );
}
