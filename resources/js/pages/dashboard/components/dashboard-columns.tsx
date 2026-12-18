import { Link } from '@inertiajs/react';
import type { DataTableColumn } from '@/components/data-table';
import { cn } from '@/lib/utils';
import { activityIcons } from '../dashboard-icons';
import type {
    ActivityItem,
    ActivityTone,
    AttentionItem,
} from '../dashboard.types';

const activityToneClasses: Record<ActivityTone, string> = {
    primary:
        'border border-card-border bg-light-primary-container text-warm-brown',
    positive: 'bg-savings-bg text-savings-green',
    negative: 'bg-light-error-container text-danger-red',
};

export const attentionColumns: DataTableColumn<AttentionItem>[] = [
    {
        key: 'description',
        cell: (item) => (
            <span className="font-body text-body-sm text-warm-brown">
                {item.description}
            </span>
        ),
    },
    {
        key: 'action',
        className: 'text-right',
        cell: (item) =>
            item.handled ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded bg-savings-bg px-3 py-1.5 font-body text-label-sm whitespace-nowrap text-savings-green">
                    Sudah Ditangani
                </span>
            ) : (
                <Link
                    href={item.actionUrl}
                    method="post"
                    as="button"
                    preserveScroll
                    className={cn(
                        'shrink-0 cursor-pointer rounded px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors',
                        item.actionTone === 'primary'
                            ? 'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover'
                            : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream',
                    )}
                >
                    {item.actionLabel}
                </Link>
            ),
    },
];

export const activityColumns: DataTableColumn<ActivityItem>[] = [
    {
        key: 'activity',
        cell: (item) => {
            const Icon = activityIcons[item.iconKey];

            return (
                <span className="flex items-center gap-3">
                    <span
                        className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-full',
                            activityToneClasses[item.tone],
                        )}
                    >
                        <Icon size={18} aria-hidden="true" />
                    </span>

                    <span className="flex min-w-0 flex-col">
                        <span className="font-body text-label-lg text-warm-brown">
                            {item.title}
                        </span>
                        <span className="font-body text-body-sm text-medium-brown">
                            {item.description}
                        </span>
                    </span>
                </span>
            );
        },
    },
    {
        key: 'time',
        className: 'whitespace-nowrap text-right align-top',
        cell: (item) => (
            <span className="font-body text-label-sm text-medium-brown">
                {item.time}
            </span>
        ),
    },
];
