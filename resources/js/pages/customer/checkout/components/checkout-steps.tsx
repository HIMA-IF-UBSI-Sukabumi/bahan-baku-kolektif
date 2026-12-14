import { cn } from '@/lib/utils';

const STEPS = ['Rincian Pesanan', 'Pembayaran', 'Selesai'];

interface CheckoutStepsProps {
    currentStep?: number;
    className?: string;
}

export function CheckoutSteps({
    currentStep = 1,
    className,
}: CheckoutStepsProps) {
    return (
        <ol
            aria-label="Langkah checkout"
            className={cn('flex items-center gap-2 sm:gap-3', className)}
        >
            {STEPS.map((label, index) => {
                const step = index + 1;
                const isActive = step === currentStep;
                const isComplete = step < currentStep;

                return (
                    <li key={label} className="flex min-w-0 items-center gap-2">
                        <span
                            aria-current={isActive ? 'step' : undefined}
                            className={cn(
                                'flex size-7 shrink-0 items-center justify-center rounded-full border font-body text-label-sm tabular-nums',
                                isActive || isComplete
                                    ? 'border-harvest-amber bg-harvest-amber text-on-harvest-amber'
                                    : 'border-card-border bg-light-surface-container-lowest text-light-on-surface-variant',
                            )}
                        >
                            {step}
                        </span>
                        <span
                            className={cn(
                                'truncate font-body text-label-sm sm:text-label-lg',
                                isActive
                                    ? 'text-warm-brown'
                                    : 'text-light-on-surface-variant',
                            )}
                        >
                            {label}
                        </span>
                        {step < STEPS.length ? (
                            <span
                                aria-hidden="true"
                                className="mx-1 h-px w-3 shrink-0 bg-card-border sm:w-6"
                            />
                        ) : null}
                    </li>
                );
            })}
        </ol>
    );
}
