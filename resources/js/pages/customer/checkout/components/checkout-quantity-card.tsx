import { AlertCircle, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckoutQuantityCardProps {
    value: number;
    max: number;
    unit: string;
    onChange: (value: number) => void;
    error?: string;
}

export function CheckoutQuantityCard({
    value,
    max,
    unit,
    onChange,
    error,
}: CheckoutQuantityCardProps) {
    const canDecrease = value > 1;
    const canIncrease = value < max;

    const buttonClass = cn(
        'duration-state-change flex size-11 items-center justify-center text-warm-brown transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
        'hover:bg-pale-cream disabled:cursor-not-allowed disabled:opacity-50',
    );

    return (
        <section className="rounded-lg border border-card-border bg-light-surface-container-lowest p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Jumlah
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    Sisa kuota <span className="tabular-nums">{max}</span>{' '}
                    {unit} (minimal 1 {unit})
                </span>
            </div>

            <div className="mt-4 flex justify-end">
                <div className="inline-flex items-center rounded border border-card-border bg-light-surface-container-lowest">
                    <button
                        type="button"
                        aria-label="Kurangi jumlah"
                        onClick={() => onChange(value - 1)}
                        disabled={!canDecrease}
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
                        aria-label={`Jumlah pesanan (${unit})`}
                        aria-invalid={Boolean(error)}
                        onChange={(event) => {
                            const next = Number.parseInt(
                                event.target.value,
                                10,
                            );
                            onChange(Number.isNaN(next) ? 1 : next);
                        }}
                        className="w-16 border-0 bg-transparent text-center font-body text-title-md text-warm-brown tabular-nums focus:ring-0"
                    />
                    <button
                        type="button"
                        aria-label="Tambah jumlah"
                        onClick={() => onChange(value + 1)}
                        disabled={!canIncrease}
                        className={buttonClass}
                    >
                        <Plus className="size-4" aria-hidden="true" />
                    </button>
                </div>
            </div>

            {error ? (
                <p
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-danger-red/25 bg-light-error-container px-3.5 py-2.5 font-body text-body-sm text-danger-red"
                >
                    <AlertCircle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                    />
                    <span>{error}</span>
                </p>
            ) : null}
        </section>
    );
}
