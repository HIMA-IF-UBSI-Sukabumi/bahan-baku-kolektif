import type { DecisionValue } from './types';

export interface Countdown {
    text: string;
    urgent: boolean;
    expired: boolean;
}

/** Hitung sisa waktu keputusan dari retry_decision_deadline. */
export function formatCountdown(
    deadline: string | null,
    now: number,
): Countdown {
    if (!deadline) {
        return {
            text: 'Batas waktu tidak tersedia',
            urgent: false,
            expired: true,
        };
    }

    const remaining = new Date(deadline).getTime() - now;
    if (remaining <= 0) {
        return { text: 'Waktu habis', urgent: true, expired: true };
    }

    const hours = Math.floor(remaining / 3_600_000);
    const minutes = Math.max(1, Math.floor((remaining % 3_600_000) / 60_000));

    return {
        text:
            hours > 0
                ? `Sisa ${hours} jam ${minutes} menit`
                : `Sisa ${minutes} menit`,
        urgent: remaining < 3_600_000,
        expired: false,
    };
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const trackingFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
});

export function formatFailedDate(value: string): string {
    if (!value) {
        return '';
    }

    return dateFormatter.format(new Date(value));
}

export function formatTrackingTime(value: string): string {
    if (!value) {
        return '';
    }

    return trackingFormatter.format(new Date(value));
}

export function decisionLabel(
    decision: DecisionValue,
    role: 'supplier' | 'customer',
): string {
    if (decision === 'APPROVED') {
        return 'Menyetujui';
    }

    if (decision === 'REJECTED') {
        return 'Menolak';
    }

    return role === 'supplier' ? 'Belum memutuskan' : 'Menunggu';
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function formatCurrency(amount: string): string {
    return currencyFormatter.format(Number(amount));
}
