import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import {
    index as ordersIndex,
    payment as paymentRoute,
} from '@/routes/customer/orders';
import { checkout as checkoutRoute } from '@/routes/customer/pools';
import type { PoolDetailProps, PoolDisabledReason } from '../types';

interface PoolJoinButtonProps {
    poolId: string;
    quantity: number;
    purchase: PoolDetailProps['purchase'];
    className?: string;
}

const disabledLabels: Record<PoolDisabledReason, string> = {
    FULL: 'Kuota Penuh',
    EXPIRED: 'Pool Berakhir',
    CLOSED: 'Pool Ditutup',
    FINISHED: 'Pool Selesai',
    CANCELED: 'Pool Dibatalkan',
    JOINED: 'Sudah Bergabung',
};

const baseClass =
    'inline-flex items-center justify-center rounded px-6 py-3 font-body text-label-lg transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber';

export function PoolJoinButton({
    poolId,
    quantity,
    purchase,
    className,
}: PoolJoinButtonProps) {
    if (purchase.hasJoined && purchase.activeParticipantId !== null) {
        const isPendingPayment =
            purchase.activeParticipantStatus === 'PENDING_PAYMENT';

        return (
            <Link
                href={
                    isPendingPayment
                        ? paymentRoute.url({
                              participant: purchase.activeParticipantId,
                          })
                        : ordersIndex.url()
                }
                className={cn(
                    baseClass,
                    'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover',
                    className,
                )}
            >
                {isPendingPayment ? 'Lanjutkan Pembayaran' : 'Sudah Bergabung'}
            </Link>
        );
    }

    if (purchase.hasJoined) {
        return (
            <Link
                href={ordersIndex.url()}
                className={cn(
                    baseClass,
                    'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover',
                    className,
                )}
            >
                Sudah Bergabung
            </Link>
        );
    }

    if (purchase.disabledReason !== null) {
        return (
            <button
                type="button"
                disabled
                className={cn(
                    baseClass,
                    'cursor-not-allowed bg-light-secondary-container text-light-on-surface-variant',
                    className,
                )}
            >
                {disabledLabels[purchase.disabledReason]}
            </button>
        );
    }

    return (
        <Link
            href={checkoutRoute.url({ pool: poolId }, { query: { quantity } })}
            className={cn(
                baseClass,
                'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover',
                className,
            )}
        >
            Gabung Pool
        </Link>
    );
}
