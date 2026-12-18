import { Check, Clock, Package, Truck, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StepperStage } from '../types';

interface OrderStepperProps {
    stages: StepperStage[];
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatStageDate(value: string | null): string {
    if (!value) {
        return 'Belum ada update';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Belum ada update';
    }

    return dateFormatter.format(date);
}

function iconForKey(key: string) {
    if (key === 'paid') {
        return Clock;
    }

    if (key === 'pool_closed') {
        return Users;
    }

    if (key === 'supplier_processing') {
        return Package;
    }

    if (key === 'shipped') {
        return Truck;
    }

    return Package;
}

export function OrderStepper({ stages }: OrderStepperProps) {
    return (
        <section
            aria-label="Progres Pesanan"
            className="rounded-lg border border-card-border bg-pale-cream p-4 shadow-sm sm:p-5"
        >
            <ol className="flex flex-col gap-3 lg:grid lg:grid-cols-5 lg:gap-4">
                {stages.map((stage) => {
                    const Icon =
                        stage.status === 'done' ? Check : iconForKey(stage.key);
                    const isCurrent = stage.status === 'current';
                    const isDone = stage.status === 'done';

                    return (
                        <li
                            key={stage.key}
                            aria-current={isCurrent ? 'step' : undefined}
                            className="flex items-center gap-3"
                        >
                            <span
                                className={cn(
                                    'flex size-7 shrink-0 items-center justify-center rounded-full sm:size-8',
                                    isDone &&
                                        'bg-savings-bg text-savings-green',
                                    isCurrent &&
                                        'bg-harvest-amber text-on-harvest-amber',
                                    !isDone &&
                                        !isCurrent &&
                                        'border border-card-border bg-light-surface-container-lowest text-light-on-surface-variant',
                                )}
                            >
                                <Icon className="size-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p
                                    className={cn(
                                        'font-body text-label-sm sm:text-label-lg',
                                        isDone && 'text-savings-green',
                                        isCurrent && 'text-warm-brown',
                                        !isDone &&
                                            !isCurrent &&
                                            'text-light-on-surface-variant',
                                    )}
                                >
                                    {stage.label}
                                </p>
                                <p
                                    className={cn(
                                        'font-body text-label-sm',
                                        isCurrent
                                            ? 'text-amber-hover'
                                            : 'text-light-on-surface-variant',
                                    )}
                                >
                                    {stage.at
                                        ? formatStageDate(stage.at)
                                        : isCurrent
                                          ? 'Sedang berlangsung'
                                          : 'Menunggu'}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
