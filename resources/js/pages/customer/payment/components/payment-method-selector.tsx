import { Landmark, QrCode, Wallet } from 'lucide-react';
import { Badge } from '@/components/badge';
import { cn } from '@/lib/utils';
import type { PaymentMethod } from '../types';

interface PaymentMethodOption {
    value: PaymentMethod;
    label: string;
    description: string;
    icon: typeof Landmark;
}

const OPTIONS: PaymentMethodOption[] = [
    {
        value: 'BANK_TRANSFER',
        label: 'Transfer Bank (Virtual Account)',
        description: 'BCA, Mandiri, BNI, BRI',
        icon: Landmark,
    },
    {
        value: 'EWALLET',
        label: 'E-Wallet',
        description: 'GoPay, OVO, DANA',
        icon: Wallet,
    },
    {
        value: 'QRIS',
        label: 'QRIS',
        description: 'Scan dari aplikasi bank atau e-wallet mana saja',
        icon: QrCode,
    },
];

interface PaymentMethodSelectorProps {
    value: PaymentMethod;
    onChange: (method: PaymentMethod) => void;
    disabled?: boolean;
}

export function PaymentMethodSelector({
    value,
    onChange,
    disabled = false,
}: PaymentMethodSelectorProps) {
    return (
        <section className="rounded-lg border border-card-border bg-light-surface-container-lowest p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Pilih Metode Pembayaran
                </h2>
                <Badge tone="warning">Mode simulasi</Badge>
            </div>

            <div
                role="radiogroup"
                aria-label="Metode pembayaran"
                className="mt-4 flex flex-col gap-3"
            >
                {OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = option.value === value;

                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={disabled}
                            onClick={() => onChange(option.value)}
                            className={cn(
                                'flex cursor-pointer items-center gap-3 rounded-md p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                                isSelected
                                    ? 'border-2 border-harvest-amber bg-pale-cream'
                                    : 'border border-card-border bg-light-surface-container-lowest hover:bg-pale-cream/60',
                            )}
                        >
                            <span
                                className={cn(
                                    'flex size-10 shrink-0 items-center justify-center rounded-full',
                                    isSelected
                                        ? 'bg-harvest-amber/15 text-harvest-amber'
                                        : 'bg-pale-cream text-light-on-surface-variant',
                                )}
                            >
                                <Icon className="size-5" aria-hidden="true" />
                            </span>
                            <span className="flex min-w-0 flex-col gap-0.5">
                                <span className="font-body text-label-lg text-warm-brown">
                                    {option.label}
                                </span>
                                <span className="font-body text-body-sm text-light-on-surface-variant">
                                    {option.description}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
