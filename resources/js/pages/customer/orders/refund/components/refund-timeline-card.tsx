import { CheckCircle2, Clock, Loader2 } from 'lucide-react';
import type { RefundTimelineStage } from '../types';

interface RefundTimelineCardProps {
    timeline: RefundTimelineStage[];
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatDate(value: string | null): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return `${dateFormatter.format(date)} WIB`;
}

function statusLabel(status: RefundTimelineStage['status']): string {
    if (status === 'done') {
        return 'Selesai';
    }

    if (status === 'current') {
        return 'Sedang berlangsung';
    }

    return 'Menunggu konfirmasi';
}

function StageIcon({ status }: { status: RefundTimelineStage['status'] }) {
    if (status === 'done') {
        return <CheckCircle2 className="size-4" aria-hidden="true" />;
    }

    if (status === 'current') {
        return <Loader2 className="size-4" aria-hidden="true" />;
    }

    return <Clock className="size-4" aria-hidden="true" />;
}

export function RefundTimelineCard({ timeline }: RefundTimelineCardProps) {
    const ordered = [...timeline].reverse();

    return (
        <section className="flex flex-col gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <h2 className="border-b border-card-border pb-3 font-headline text-title-md text-warm-brown">
                Riwayat Proses Refund
            </h2>

            <ol className="flex flex-col gap-4 pt-1">
                {ordered.map((stage) => (
                    <li key={stage.key} className="flex items-start gap-3.5">
                        <span
                            className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${
                                stage.status === 'done'
                                    ? 'bg-savings-green text-white'
                                    : stage.status === 'current'
                                      ? 'bg-warm-cream text-amber-hover'
                                      : 'border border-card-border bg-pale-cream text-light-on-surface-variant'
                            }`}
                        >
                            <StageIcon status={stage.status} />
                        </span>
                        <div className="flex-1 border-b border-card-border pb-4 last:border-b-0 last:pb-0">
                            <p className="font-body text-label-lg text-warm-brown">
                                {stage.label}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                {formatDate(stage.at)}
                            </p>
                            <p
                                className={`font-body text-label-sm ${
                                    stage.status === 'current'
                                        ? 'text-amber-hover'
                                        : 'text-light-on-surface-variant'
                                }`}
                            >
                                {statusLabel(stage.status)}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
