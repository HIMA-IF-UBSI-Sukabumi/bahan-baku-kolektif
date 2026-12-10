import { ChartCard } from '@/components/chart-card';
import { PieChartWidget, type PieChartDatum } from '@/components/pie-chart-widget';

interface OrderDistributionChartProps {
    data: PieChartDatum[];
    total: number;
}

const numberFormatter = new Intl.NumberFormat('id-ID');

export function OrderDistributionChart({ data, total }: OrderDistributionChartProps) {
    return (
        <ChartCard
            title="Distribusi Status Pesanan"
            className="lg:col-span-5"
        >
            <PieChartWidget
                data={data}
                centerValue={numberFormatter.format(total)}
                centerLabel="Pesanan"
                emptyMessage="Belum ada pesanan pada periode ini."
            />
        </ChartCard>
    );
}
