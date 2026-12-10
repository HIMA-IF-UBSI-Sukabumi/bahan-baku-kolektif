import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    LabelList,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export interface BarChartDatum {
    label: string;
    value: number;
    color: string;
}

export interface BarChartWidgetProps {
    data: BarChartDatum[];
    height?: number;
    valueFormatter?: (value: number) => string;
}

const defaultValueFormatter = (value: number): string => String(value);

export function BarChartWidget({
    data,
    height = 176,
    valueFormatter = defaultValueFormatter,
}: BarChartWidgetProps) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 0, right: 36, bottom: 0, left: 0 }}
                barCategoryGap={10}
            >
                <CartesianGrid
                    horizontal={false}
                    stroke="#FDE68A"
                    strokeDasharray="4 4"
                />

                <XAxis type="number" hide />

                <YAxis
                    type="category"
                    dataKey="label"
                    width={104}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78350F', fontSize: 11 }}
                />

                <Tooltip
                    cursor={{ fill: '#FEF3C7', opacity: 0.6 }}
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
                        'Jumlah',
                    ]}
                />

                <Bar dataKey="value" barSize={10} radius={[0, 4, 4, 0]}>
                    {data.map((entry) => (
                        <Cell key={entry.label} fill={entry.color} />
                    ))}

                    <LabelList
                        dataKey="value"
                        position="right"
                        fill="#78350F"
                        fontSize={12}
                        fontWeight={700}
                    />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}
