import { Boxes, CircleCheck, Package, Wallet } from 'lucide-react';
import type { DashboardMetrics } from '../types';
import { formatRupiah } from '../utils';
import { MetricCard } from './metric-card';

interface StatsGridProps {
    metrics: DashboardMetrics;
}

export function StatsGrid({ metrics }: StatsGridProps) {
    return (
        <section
            aria-label="Ringkasan supplier"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4"
        >
            <MetricCard
                label="Pool Aktif"
                value={String(metrics.runningPools)}
                hint={`${metrics.activeProducts} produk aktif`}
                Icon={Boxes}
            />
            <MetricCard
                label="MOQ Tercapai"
                value={String(metrics.moqReachedPools)}
                hint="Perlu ditutup supplier"
                Icon={CircleCheck}
                tone="warning"
            />
            <MetricCard
                label="Perlu Diproses"
                value={String(metrics.deliveriesToProcess)}
                hint={`${metrics.activeDeliveries} pengiriman berjalan`}
                Icon={Package}
            />
            <MetricCard
                label="Dana Ditahan"
                value={formatRupiah(metrics.readyPayoutAmount)}
                hint="Siap diajukan payout"
                Icon={Wallet}
                tone="positive"
            />
        </section>
    );
}
