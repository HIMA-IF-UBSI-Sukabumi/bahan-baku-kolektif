import type { BarChartDatum } from '@/components/bar-chart-widget';
import type { LineChartPoint } from '@/components/line-chart-widget';
import type { PieChartDatum } from '@/components/pie-chart-widget';
import type { StatTrend } from '@/components/stat-card';

export type DashboardRange = '7d' | '30d' | 'month';

export type StatIconKey =
    | 'users'
    | 'supplier'
    | 'pool'
    | 'transaction'
    | 'refund'
    | 'payout';

export type ActivityIconKey = 'pool' | 'payment' | 'shipment' | 'refund';

export type ActivityTone = 'primary' | 'positive' | 'negative';

export type AttentionTone = 'primary' | 'secondary';

export interface StatCardData {
    title: string;
    value: string;
    iconKey: StatIconKey;
    iconTone?: 'primary' | 'positive' | 'negative';
    trend: StatTrend | null;
}

export interface AttentionItem {
    id: string;
    description: string;
    actionLabel: string;
    actionTone: AttentionTone;
    actionUrl: string;
    handled: boolean;
}

export interface ActivityItem {
    id: string;
    title: string;
    description: string;
    time: string;
    iconKey: ActivityIconKey;
    tone: ActivityTone;
}

export interface DashboardProps {
    range: DashboardRange;
    rangeLabel: string;
    notificationCount: number;
    statCards: StatCardData[];
    transactionTrend: LineChartPoint[];
    poolStatus: BarChartDatum[];
    poolStatusTotal: number;
    orderDistribution: PieChartDatum[];
    orderDistributionTotal: number;
    attentionItems: AttentionItem[];
    recentActivities: ActivityItem[];
}
