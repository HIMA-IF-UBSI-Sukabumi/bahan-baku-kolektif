import type { BadgeTone } from '@/components/badge';
import type { DeliveryStatusValue } from './types';

export function formatRupiah(value: string): string {
    const whole = String(value).split('.')[0] || '0';
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `Rp ${grouped}`;
}

export function formatDateTime(iso: string): string {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    }).format(date);
}

const statusInfo: Record<
    DeliveryStatusValue,
    { label: string; tone: BadgeTone }
> = {
    PENDING: { label: 'Perlu Diproses', tone: 'warning' },
    READY_TO_SHIP: { label: 'Siap Kirim', tone: 'info' },
    SHIPPED: { label: 'Dikirim', tone: 'info' },
    IN_TRANSIT: { label: 'Dalam Perjalanan', tone: 'info' },
    DELIVERED: { label: 'Diterima', tone: 'positive' },
    FAILED: { label: 'Gagal', tone: 'negative' },
};

export function deliveryStatusInfo(status: DeliveryStatusValue): {
    label: string;
    tone: BadgeTone;
} {
    return statusInfo[status] ?? { label: status, tone: 'neutral' };
}
