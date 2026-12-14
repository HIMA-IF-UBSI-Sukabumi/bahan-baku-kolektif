import type { TrackingHistoryItem } from '../detail.types';
import { formatDateTime } from '../utils';

export function TrackingHistory({ items }: { items: TrackingHistoryItem[] }) {
    return (
        <div className="flex flex-col gap-3 border-t border-card-border pt-3">
            <h3 className="font-headline text-title-md text-warm-brown">
                Riwayat Tracking
            </h3>

            {items.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Belum ada riwayat tracking.
                </p>
            ) : (
                <ol className="ml-1 flex flex-col gap-2.5 border-l-2 border-card-border pl-4">
                    {items.map((item) => (
                        <li key={item.id} className="flex flex-col">
                            <span className="font-body text-label-lg text-warm-brown">
                                {item.label}
                                {item.location ? ` — ${item.location}` : ''}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                {formatDateTime(item.occurredAt)}
                                {item.description
                                    ? ` • ${item.description}`
                                    : ''}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
