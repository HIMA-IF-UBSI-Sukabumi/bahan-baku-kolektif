import { ChartCard } from '@/components/chart-card';
import {
    LineChartWidget,
    type LineChartPoint,
} from '@/components/line-chart-widget';

interface TransactionChartProps {
    rangeLabel: string;
    data: LineChartPoint[];
}

const numberFormatter = new Intl.NumberFormat('id-ID');

export function TransactionChart({ rangeLabel, data }: TransactionChartProps) {
    return (
        <ChartCard
            title="Nilai Transaksi"
            subtitle={`${rangeLabel} (dalam juta Rp)`}
            className="lg:col-span-7"
        >
            <LineChartWidget
                data={data}
                valueFormatter={(value) =>
                    `${numberFormatter.format(value)} jt`
                }
            />
        </ChartCard>
    );
}
