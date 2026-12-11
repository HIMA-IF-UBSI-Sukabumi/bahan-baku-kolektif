import { Boxes, CircleDot, Package, Truck } from 'lucide-react';
import type { ActivityType, RecentActivity } from '../types';
import { formatDate } from '../utils';

interface RecentActivitiesProps {
    activities: RecentActivity[];
}

const activityIcons: Record<ActivityType, typeof Boxes> = {
    product: Package,
    pool: Boxes,
    delivery: Truck,
};

export function RecentActivities({ activities }: RecentActivitiesProps) {
    if (activities.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-warm-brown">
                Aktivitas Terbaru
            </h2>
            <ul className="flex flex-col gap-2 rounded-xl border border-card-border bg-light-surface-container-lowest p-4">
                {activities.map((activity) => {
                    const Icon = activityIcons[activity.type] ?? CircleDot;

                    return (
                        <li
                            key={activity.id}
                            className="flex items-start gap-3 border-b border-card-border/70 py-2 first:pt-0 last:border-0 last:pb-0"
                        >
                            <Icon
                                className="mt-0.5 size-4 shrink-0 text-harvest-amber"
                                aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="font-body text-body-sm text-warm-brown">
                                    {activity.title}
                                </p>
                                <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                    {formatDate(activity.occurredAt)}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
