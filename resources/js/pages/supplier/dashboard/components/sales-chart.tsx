import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { SalesSummary } from '../types';
import { formatGrowth, formatRupiah } from '../utils';

interface SalesChartProps {
    sales: SalesSummary;
}

export function SalesChart({ sales }: SalesChartProps) {
    const labels = [0, 9, 19, 29].map(
        (index) => sales.points[index]?.label ?? '',
    );

    return (
        <section className="flex h-full flex-col justify-between gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-4 lg:p-6">
            <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                        Penjualan 30 hari
                        <span className="hidden lg:inline"> terakhir</span>
                    </h2>
                    <p className="hidden font-headline text-headline-md text-warm-brown tabular-nums lg:block">
                        {formatRupiah(sales.total)}
                    </p>
                </div>
                <span className="inline-flex items-center gap-1 font-body text-label-sm text-savings-green tabular-nums lg:rounded-full lg:bg-savings-bg lg:px-2.5 lg:py-1">
                    <TrendingUp className="size-3.5" aria-hidden="true" />
                    <span>{formatGrowth(sales.growth)}</span>
                </span>
            </div>

            <p className="font-headline text-title-lg text-warm-brown tabular-nums lg:hidden">
                {formatRupiah(sales.total)}
            </p>

            <div className="h-24 w-full pt-2 lg:h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={sales.points}
                        margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
                    >
                        <CartesianGrid stroke="#FDE68A" vertical={false} />
                        <XAxis
                            dataKey="label"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#92400E', fontSize: 11 }}
                            interval={9}
                        />
                        <Tooltip
                            cursor={{
                                stroke: '#D97706',
                                strokeDasharray: '4 4',
                            }}
                            contentStyle={{
                                background: '#FFFBEB',
                                border: '1px solid #FDE68A',
                                borderRadius: 12,
                                color: '#78350F',
                                fontSize: 12,
                            }}
                            formatter={(value) => [
                                formatRupiah(Number(value)),
                                'Penjualan',
                            ]}
                        />
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#D97706"
                            strokeWidth={3}
                            dot={{ r: 4, fill: '#D97706' }}
                            activeDot={{ r: 5, fill: '#B45309' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="hidden justify-between pt-1 font-body text-label-sm text-light-on-surface-variant tabular-nums lg:flex">
                {labels.map((label, index) => (
                    <span key={`${label}-${index}`}>{label}</span>
                ))}
            </div>
        </section>
    );
}
