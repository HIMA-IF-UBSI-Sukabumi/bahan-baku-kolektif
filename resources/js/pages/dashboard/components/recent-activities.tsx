import { ChartCard } from '@/components/chart-card';
import { DataTable } from '@/components/data-table';
import type { ActivityItem } from '../dashboard.types';
import { activityColumns } from './dashboard-columns';

interface RecentActivitiesProps {
    activities: ActivityItem[];
}

export function RecentActivities({ activities }: RecentActivitiesProps) {
    return (
        <ChartCard
            title="Aktivitas Terbaru"
            className="lg:col-span-7"
        >
            <DataTable
                columns={activityColumns}
                rows={activities}
                rowKey={(item) => item.id}
                emptyMessage="Belum ada aktivitas."
            />
        </ChartCard>
    );
}
