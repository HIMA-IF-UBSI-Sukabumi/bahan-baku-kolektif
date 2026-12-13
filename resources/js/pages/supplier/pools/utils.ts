import type { BadgeTone } from '@/components/badge';
import type { PoolStatus } from './types';

export function poolImageUrl(path: string | null): string {
    if (!path) {
        return '';
    }

    return path.startsWith('http') ? path : `/storage/${path}`;
}

export function formatRemaining(iso: string): string {
    if (!iso) {
        return '-';
    }

    const diff = new Date(iso).getTime() - Date.now();

    if (diff <= 0) {
        return 'Berakhir';
    }

    const days = Math.floor(diff / 86_400_000);
    const hours = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);

    if (days > 0) {
        return `Sisa ${days} hari ${hours} jam`;
    }

    if (hours > 0) {
        return `Sisa ${hours} jam ${minutes} menit`;
    }

    return `Sisa ${minutes} menit`;
}

export function formatRupiah(value: string | number): string {
    const whole = String(value).split('.')[0] || '0';
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `Rp ${grouped}`;
}

export function formatDate(iso: string): string {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    }).format(date);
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

const statusInfo: Record<PoolStatus, { label: string; tone: BadgeTone }> = {
    DRAFT: { label: 'Draft', tone: 'neutral' },
    OPEN: { label: 'Aktif', tone: 'neutral' },
    MOQ_REACHED: { label: 'MOQ Tercapai', tone: 'positive' },
    LOCKED: { label: 'Ditutup', tone: 'info' },
    PROCESSING: { label: 'Diproses', tone: 'info' },
    COMPLETED: { label: 'Selesai', tone: 'positive' },
    EXPIRED: { label: 'Berakhir', tone: 'negative' },
    CANCELED: { label: 'Dibatalkan', tone: 'negative' },
};

export function poolStatusInfo(status: PoolStatus): {
    label: string;
    tone: BadgeTone;
} {
    return statusInfo[status] ?? { label: status, tone: 'neutral' };
}
