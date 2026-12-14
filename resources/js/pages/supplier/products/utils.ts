export function productImageUrl(path: string): string {
    return path.startsWith('http') ? path : `/storage/${path}`;
}

/** Display-only compact price label. */
export function formatPrice(value: string): string {
    const amount = Number(value.split('.')[0] || '0');

    if (!Number.isFinite(amount)) {
        return `Rp ${value}`;
    }

    return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}
