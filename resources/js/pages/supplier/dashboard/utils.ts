/** Format a decimal string from NUMERIC(14,2) without converting it to float. */
export function formatRupiah(value: string | number): string {
    const [whole = '0', fraction] = String(value).split('.');
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `Rp ${grouped}${fraction ? `,${fraction.slice(0, 2)}` : ''}`;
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
