import { Check, Clock, RefreshCw } from 'lucide-react';
import type { RefundTimelineStage } from '../types';

interface RefundStepperProps {
    stages: RefundTimelineStage[];
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatDate(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return dateFormatter.format(date);
}

function statusCaption(stage: RefundTimelineStage): string | null {
    if (stage.status === 'done') {
        const formatted = formatDate(stage.at);

        return formatted ? `${formatted} WIB` : null;
    }

    if (stage.status === 'current') {
        return 'Sedang berlangsung';
    }

    return 'Menunggu konfirmasi';
}

function circleClass(status: RefundTimelineStage['status']): string {
    if (status === 'done') {
        return 'bg-savings-green text-white';
    }

    if (status === 'current') {
        return 'border-2 border-harvest-amber text-amber-hover';
    }

    return 'border border-card-border text-light-on-surface-variant';
}

function StageIcon({ stage }: { stage: RefundTimelineStage }) {
    if (stage.status === 'done') {
        return <Check className="size-4" aria-hidden="true" />;
    }

    if (stage.key === 'processed') {
        return <RefreshCw className="size-4" aria-hidden="true" />;
    }

    return <Clock className="size-4" aria-hidden="true" />;
}

export function RefundStepper({ stages }: RefundStepperProps) {
    return (
        <section className="rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <ol className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-2">
                {stages.map((stage, index) => {
                    const caption = statusCaption(stage);
                    const isLast = index === stages.length - 1;

                    return (
                        <li
                            key={stage.key}
                            className="flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center"
                        >
                            <div className="flex items-center gap-3 sm:w-full sm:justify-center">
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${circleClass(stage.status)}`}
                                >
                                    <StageIcon stage={stage} />
                                </span>
                                {!isLast ? (
                                    <span
                                        className={`h-px flex-1 sm:hidden ${stage.status === 'done' ? 'bg-savings-green' : 'bg-card-border'}`}
                                        aria-hidden="true"
                                    />
                                ) : null}
                            </div>
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <span
                                    className={`font-body text-label-lg ${stage.status === 'upcoming' ? 'text-light-on-surface-variant' : 'text-warm-brown'}`}
                                >
                                    {stage.label}
                                </span>
                                {caption ? (
                                    <span
                                        className={`font-body text-body-sm ${stage.status === 'current' ? 'text-amber-hover' : 'text-light-on-surface-variant'}`}
                                    >
                                        {caption}
                                    </span>
                                ) : null}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
