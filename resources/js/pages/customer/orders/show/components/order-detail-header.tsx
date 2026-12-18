import { OrderStatusBadge } from '../../components/order-status-badge';
import type { OrderDetail } from '../types';

interface OrderDetailHeaderProps {
    order: OrderDetail;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatJoinedAt(value: string | null): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return dateFormatter.format(date);
}

export function OrderDetailHeader({ order }: OrderDetailHeaderProps) {
    return (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm">
            <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-headline text-headline-md text-warm-brown tabular-nums">
                        {order.transactionCode ?? 'Kode TRX belum tersedia'}
                    </h1>
                    <OrderStatusBadge
                        state={order.state}
                        label={order.statusLabel}
                    />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Dipesan pada {formatJoinedAt(order.joinedAt)}
                </p>
            </div>
        </section>
    );
}
