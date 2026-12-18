import { Package, Truck } from 'lucide-react';
import type { TrackingHistoryItem } from '../types';

interface TrackingTimelineProps {
    items: TrackingHistoryItem[];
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

    return dateFormatter.format(date);
}

export function TrackingTimeline({ items }: TrackingTimelineProps) {
    if (items.length === 0) {
        return (
            <div className="rounded-md border border-dashed border-card-border bg-pale-cream p-4">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Belum ada riwayat pelacakan.
                </p>
            </div>
        );
    }

    return (
        <ol className="flex flex-col gap-4 pt-1">
            {items.map((item, index) => {
                const isLatest = index === 0;
                const Icon = item.statusLabel.toLowerCase().includes('dikirim')
                    ? Truck
                    : Package;

                return (
                    <li
                        key={`${item.createdAt ?? 'time'}-${index}`}
                        className="flex items-start gap-3.5"
                    >
                        <span
                            className={
                                isLatest
                                    ? 'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-harvest-amber text-on-harvest-amber'
                                    : 'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-card-border bg-pale-cream text-warm-brown'
                            }
                        >
                            <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="flex-1 border-b border-card-border pb-4 last:border-b-0 last:pb-0">
                            <p className="font-body text-label-lg text-warm-brown">
                                {item.statusLabel}
                            </p>
                            {item.description &&
                            item.description !== item.statusLabel ? (
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    {item.description}
                                </p>
                            ) : null}
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                {[item.location, formatDate(item.createdAt)]
                                    .filter(Boolean)
                                    .join(' • ')}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
