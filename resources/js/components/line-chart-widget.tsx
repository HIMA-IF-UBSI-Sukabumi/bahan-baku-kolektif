import { useId } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export interface LineChartPoint {
    label: string;
    value: number;
}

export interface LineChartWidgetProps {
    data: LineChartPoint[];
    color?: string;
    height?: number;
    valueFormatter?: (value: number) => string;
}

const defaultValueFormatter = (value: number): string =>
    new Intl.NumberFormat('id-ID').format(value);

export function LineChartWidget({
    data,
    color = '#D97706',
    height = 176,
    valueFormatter = defaultValueFormatter,
}: LineChartWidgetProps) {
    const gradientId = `line-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return (
        <ResponsiveContainer width="100%" height={height}>
            <AreaChart
                data={data}
                margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="0%"
                            stopColor={color}
                            stopOpacity={0.28}
                        />
                        <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                </defs>

                <CartesianGrid
                    stroke="#FDE68A"
                    strokeDasharray="4 4"
                    vertical={false}
                />

                <XAxis
                    dataKey="label"
                    axisLine={{ stroke: '#FDE68A' }}
                    tickLine={false}
                    tick={{ fill: '#92400E', fontSize: 11 }}
                    tickMargin={8}
                />

                <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#92400E', fontSize: 11 }}
                    width={36}
                />

                <Tooltip
                    cursor={{ stroke: '#D97706', strokeDasharray: '4 4' }}
                    contentStyle={{
                        background: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        borderRadius: 12,
                        color: '#78350F',
                        fontSize: 12,
                    }}
                    labelStyle={{ color: '#92400E', fontWeight: 700 }}
                    formatter={(value) => [
                        valueFormatter(Number(value)),
                        'Nilai',
                    ]}
                />

                <Area
                    type="monotone"
                    dataKey="value"
                    stroke={color}
                    strokeWidth={3}
                    fill={`url(#${gradientId})`}
                    dot={{
                        r: 4,
                        fill: color,
                        stroke: '#FFFBEB',
                        strokeWidth: 2,
                    }}
                    activeDot={{ r: 5, fill: '#B45309' }}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
