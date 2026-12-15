import type {
    PaymentMethodValue,
    PayoutStatusValue,
    VerificationValue,
} from './types';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function formatCurrency(amount: string): string {
    return currencyFormatter.format(Number(amount));
}

export function maskAccountIdentifier(
    identifier: string,
    method: PaymentMethodValue,
): string {
    if (method === 'QRIS') {
        return identifier;
    }

    const digits = identifier.replace(/\D/g, '');

    if (digits.length <= 4) {
        return digits;
    }

    if (method === 'E_WALLET') {
        return `${digits.slice(0, 4)} •••• ${digits.slice(-4)}`;
    }

    return `•••• •••• ${digits.slice(-4)}`;
}

export function paymentMethodLabel(method: PaymentMethodValue): string {
    if (method === 'BANK') {
        return 'Bank';
    }

    if (method === 'E_WALLET') {
        return 'E-Wallet';
    }

    return 'QRIS';
}

export function verificationLabel(status: VerificationValue): string {
    if (status === 'VERIFIED') {
        return 'Terverifikasi';
    }

    if (status === 'REJECTED') {
        return 'Ditolak';
    }

    return 'Menunggu';
}

export function payoutStatusLabel(status: PayoutStatusValue): string {
    if (status === 'PAID') {
        return 'Dibayar';
    }

    if (status === 'PROCESSING') {
        return 'Diproses';
    }

    if (status === 'FAILED') {
        return 'Gagal';
    }

    return 'Menunggu';
}

const fullDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});
const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
});

export function formatFullDate(value: string): string {
    if (!value) {
        return '-';
    }

    return fullDateFormatter.format(new Date(value));
}

export function formatShortDate(value: string): string {
    if (!value) {
        return '-';
    }

    return shortDateFormatter.format(new Date(value));
}
