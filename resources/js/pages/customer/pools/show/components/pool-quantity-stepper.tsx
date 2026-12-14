import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PoolQuantityStepperProps {
    value: number;
    max: number;
    onChange: (value: number) => void;
    disabled: boolean;
}

export function PoolQuantityStepper({
    value,
    max,
    onChange,
    disabled,
}: PoolQuantityStepperProps) {
    const buttonClass = cn(
        'flex size-11 items-center justify-center text-warm-brown transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
        disabled
            ? 'cursor-not-allowed opacity-50'
            : 'hover:bg-pale-cream',
    );

    return (
        <div className="inline-flex items-center rounded border border-card-border bg-light-surface-container-lowest">
            <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => onChange(value - 1)}
                disabled={disabled}
                className={buttonClass}
            >
                <Minus className="size-4" aria-hidden="true" />
            </button>
            <input
                type="number"
                min={1}
                max={max}
                value={value}
                inputMode="numeric"
                aria-label="Jumlah pesanan"
                disabled={disabled}
                onChange={(event) => {
                    const next = Number.parseInt(event.target.value, 10);
                    onChange(Number.isNaN(next) ? 1 : next);
                }}
                className="w-14 border-0 bg-transparent text-center font-body text-title-md text-warm-brown tabular-nums focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() => onChange(value + 1)}
                disabled={disabled}
                className={buttonClass}
            >
                <Plus className="size-4" aria-hidden="true" />
            </button>
        </div>
    );
}
