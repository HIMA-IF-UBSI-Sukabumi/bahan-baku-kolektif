import { CheckCircle2, RotateCcw, ShieldCheck, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PoolDetailProps } from '../types';
import type { PoolQuantityState } from '../use-pool-quantity';
import { PoolCountdown } from './pool-countdown';
import { PoolJoinButton } from './pool-join-button';
import { PoolProgress } from './pool-progress';
import { PoolQuantityStepper } from './pool-quantity-stepper';

interface PoolPurchaseCardProps {
    poolId: string;
    price: PoolDetailProps['price'];
    progress: PoolDetailProps['progress'];
    pool: PoolDetailProps['pool'];
    purchase: PoolDetailProps['purchase'];
    quantity: PoolQuantityState;
    showJoinButton: boolean;
    className?: string;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function PoolPurchaseCard({
    poolId,
    price,
    progress,
    pool,
    purchase,
    quantity,
    showJoinButton,
    className,
}: PoolPurchaseCardProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-6 shadow-md',
                className,
            )}
        >
            {progress.isMoqReached ? (
                <div className="flex items-center gap-2 rounded-lg border border-savings-green/25 bg-savings-bg p-3.5 text-savings-green">
                    <CheckCircle2
                        className="size-4 shrink-0"
                        aria-hidden="true"
                    />
                    <p className="font-body text-label-sm">
                        MOQ tercapai! Pool akan segera ditutup supplier
                    </p>
                </div>
            ) : null}

            <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                    <span className="font-headline text-headline-md text-pool-red tabular-nums">
                        {currencyFormatter.format(price.poolPrice)}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                        / {pool.unit}
                    </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-savings-bg px-2.5 py-1 font-body text-label-sm text-savings-green">
                    <Tag className="size-3.5" aria-hidden="true" />
                    <span>Hemat {price.savingsPercent}%</span>
                </span>
            </div>

            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums line-through">
                Harga normal {currencyFormatter.format(price.retailPrice)} /{' '}
                {pool.unit}
            </p>

            <div className="pt-1">
                <PoolProgress progress={progress} unit={pool.unit} />
            </div>

            <PoolCountdown
                deadline={pool.deadline}
                isExpired={pool.isExpired}
                fallbackLabel={pool.remainingLabel}
            />

            <div className="flex items-center justify-between gap-4 pt-1">
                <div>
                    <span className="block font-body text-label-lg text-warm-brown">
                        Jumlah ({pool.unit})
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        Sisa kuota {purchase.maxOrderableQuantity} {pool.unit}
                    </span>
                </div>
                <PoolQuantityStepper
                    value={quantity.quantity}
                    max={purchase.maxOrderableQuantity}
                    onChange={quantity.setQuantity}
                    disabled={!quantity.canAdjust}
                />
            </div>

            <div className="flex flex-col gap-1 border-t border-card-border pt-4">
                <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-warm-brown">
                        Subtotal produk
                    </span>
                    <span className="font-headline text-title-lg text-warm-brown tabular-nums">
                        {currencyFormatter.format(quantity.subtotal)}
                    </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Ongkir dihitung di langkah berikutnya
                </p>
            </div>

            {showJoinButton ? (
                <PoolJoinButton
                    poolId={poolId}
                    quantity={quantity.quantity}
                    purchase={purchase}
                    className="w-full"
                />
            ) : null}

            <div className="flex items-center justify-center gap-6 pt-1 text-warm-brown">
                <span className="inline-flex items-center gap-1.5 font-body text-body-sm">
                    <ShieldCheck
                        className="size-4 text-savings-green"
                        aria-hidden="true"
                    />
                    <span>Pembayaran aman</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-body text-body-sm">
                    <RotateCcw
                        className="size-4 text-savings-green"
                        aria-hidden="true"
                    />
                    <span>Refund otomatis</span>
                </span>
            </div>
        </div>
    );
}
