import {
    BarChartWidget,
    type BarChartDatum,
} from '@/components/bar-chart-widget';
import { ChartCard } from '@/components/chart-card';

interface PoolStatusChartProps {
    data: BarChartDatum[];
    total: number;
}

const numberFormatter = new Intl.NumberFormat('id-ID');

export function PoolStatusChart({ data, total }: PoolStatusChartProps) {
    return (
        <ChartCard
            title="Pool per Status"
            subtitle={`Total ${numberFormatter.format(total)} pool`}
            className="lg:col-span-5"
        >
            <BarChartWidget data={data} />
        </ChartCard>
    );
}
