import { cn } from '@/lib/utils';
import type { PoolDetailProps } from '../types';
import { PoolJoinButton } from './pool-join-button';

interface PoolStickyBarProps {
    poolId: string;
    unit: string;
    purchase: PoolDetailProps['purchase'];
    quantity: number;
    subtotal: number;
    className?: string;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function PoolStickyBar({
    poolId,
    unit,
    purchase,
    quantity,
    subtotal,
    className,
}: PoolStickyBarProps) {
    return (
        <div
            className={cn(
                'fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-card-border bg-pale-cream px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-md lg:hidden',
                className,
            )}
        >
            <div className="flex flex-col">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                    Subtotal ({quantity} {unit})
                </span>
                <span className="font-headline text-title-lg text-warm-brown tabular-nums">
                    {currencyFormatter.format(subtotal)}
                </span>
            </div>

            <PoolJoinButton
                poolId={poolId}
                quantity={quantity}
                purchase={purchase}
                className="shrink-0"
            />
        </div>
    );
}
