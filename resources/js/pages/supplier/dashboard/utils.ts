/** Format a decimal string from NUMERIC(14,2) without converting it to float. */
export function formatRupiah(value: string | number): string {
    const [whole = '0', fraction] = String(value).split('.');
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `Rp ${grouped}${fraction ? `,${fraction.slice(0, 2)}` : ''}`;
}

/** Compact display value for stat cards; display-only, never persisted. */
export function formatCompactRupiah(value: string | number): string {
    const whole = String(value).split('.')[0] || '0';
    const amount = Number(whole);

    if (!Number.isFinite(amount)) {
        return `Rp ${whole}`;
    }

    if (amount >= 1_000_000_000) {
        return `Rp ${(amount / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
    }

    if (amount >= 1_000_000) {
        return `Rp ${(amount / 1_000_000).toFixed(1).replace('.', ',')} jt`;
    }

    if (amount >= 1_000) {
        return `Rp ${Math.round(amount / 1_000)} rb`;
    }

    return `Rp ${whole}`;
}

export function formatGrowth(value: string): string {
    const percent = Number(value);
    const formatted = Number.isFinite(percent)
        ? percent.toFixed(1).replace('.', ',')
        : '0,0';

    return `${percent >= 0 ? '+' : ''}${formatted}%`;
}

export function hoursUntil(iso: string): number {
    return Math.max(
        1,
        Math.ceil((new Date(iso).getTime() - Date.now()) / 3_600_000),
    );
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

export function formatQuantity(value: number, unit: string): string {
    return `${new Intl.NumberFormat('id-ID').format(value)} ${unit}`;
}
