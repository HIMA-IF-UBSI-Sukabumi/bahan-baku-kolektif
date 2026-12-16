import { AlertCircle, CheckCircle2, Clock3, Layers3, Truck, Wallet } from 'lucide-react';
import type { CustomerNotification } from '../types';

function relativeTime(value: string | null): string {
    if (!value) {
        return 'Waktu tidak tersedia';
    }

    const seconds = (new Date(value).getTime() - Date.now()) / 1000;
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['year', 31_536_000],
        ['month', 2_592_000],
        ['week', 604_800],
        ['day', 86_400],
        ['hour', 3_600],
        ['minute', 60],
    ];
    const formatter = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });

    for (const [unit, secondsPerUnit] of units) {
        if (Math.abs(seconds) >= secondsPerUnit) {
            return formatter.format(Math.round(seconds / secondsPerUnit), unit);
        }
    }

    return 'Baru saja';
}

export function NotificationItem({
    notification,
    onOpen,
}: {
    notification: CustomerNotification;
    onOpen: (notification: CustomerNotification, target?: string) => void;
}) {
    const Icon = notification.icon === 'truck'
        ? Truck
        : notification.icon === 'wallet'
          ? Wallet
          : notification.icon === 'check-circle'
            ? CheckCircle2
            : notification.icon === 'clock'
              ? Clock3
              : notification.icon === 'alert-circle'
                ? AlertCircle
                : Layers3;
    const iconTone = notification.tone === 'red'
        ? 'bg-light-error-container text-danger-red'
        : notification.tone === 'green'
          ? 'bg-savings-bg text-savings-green'
          : notification.tone === 'blue'
            ? 'bg-pale-cream text-info-blue'
            : 'bg-light-secondary-container text-on-amber-gold';

    return (
        <article
            className={`flex items-start justify-between gap-3 rounded-lg border p-3.5 transition-colors ${
                notification.isRead
                    ? 'border-card-border bg-light-surface-container-lowest'
                    : 'border-card-border bg-pale-cream'
            }`}
        >
            <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${iconTone}`}>
                    <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    {notification.url ? (
                        <button
                            type="button"
                            onClick={() => onOpen(notification)}
                            className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                        >
                            <span className="block font-headline text-title-md text-warm-brown">
                                {notification.title}
                            </span>
                            <span className="mt-0.5 block font-body text-body-sm text-light-on-surface-variant">
                                {notification.message}
                            </span>
                        </button>
                    ) : (
                        <>
                            <h3 className="font-headline text-title-md text-warm-brown">
                                {notification.title}
                            </h3>
                            <p className="mt-0.5 font-body text-body-sm text-light-on-surface-variant">
                                {notification.message}
                            </p>
                        </>
                    )}
                    <time
                        dateTime={notification.createdAt ?? undefined}
                        className="mt-1 block font-body text-label-sm text-light-on-surface-variant"
                    >
                        {relativeTime(notification.createdAt)}
                    </time>
                    {notification.cta ? (
                        <button
                            type="button"
                            onClick={() => onOpen(notification, notification.cta?.url)}
                            className={`mt-2 inline-flex items-center justify-center rounded px-3.5 py-2 font-body text-label-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber ${
                                notification.cta.tone === 'red'
                                    ? 'bg-pool-red text-light-on-tertiary hover:bg-danger-red'
                                    : 'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover'
                            }`}
                        >
                            {notification.cta.label}
                        </button>
                    ) : null}
                </div>
            </div>
            {!notification.isRead ? (
                <span
                    className="mt-2 size-2 shrink-0 rounded-full bg-harvest-amber"
                    aria-label="Belum dibaca"
                />
            ) : null}
        </article>
    );
}
