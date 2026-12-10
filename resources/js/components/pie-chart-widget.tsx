import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/lib/utils';

export type PieChartDatumTone = 'default' | 'danger';

export interface PieChartDatum {
    label: string;
    value: number;
    color: string;
    tone?: PieChartDatumTone;
}

export interface PieChartWidgetProps {
    data: PieChartDatum[];
    centerValue?: string;
    centerLabel?: string;
    size?: number;
    emptyMessage?: string;
}

export function PieChartWidget({
    data,
    centerValue,
    centerLabel,
    size = 128,
    emptyMessage = 'Belum ada data.',
}: PieChartWidgetProps) {
    const total = data.reduce((sum, entry) => sum + entry.value, 0);

    const percentage = (value: number): number =>
        total === 0 ? 0 : Math.round((value / total) * 100);

    if (total === 0) {
        return (
            <div className="flex min-h-[128px] items-center justify-center rounded-lg border border-dashed border-card-border px-4 py-6 text-center font-body text-body-sm text-medium-brown">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-6">
            <div
                className="relative shrink-0"
                style={{ width: size, height: size }}
            >
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="label"
                            innerRadius="68%"
                            outerRadius="92%"
                            paddingAngle={2}
                            stroke="none"
                        >
                            {data.map((entry) => (
                                <Cell key={entry.label} fill={entry.color} />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={{
                                background: '#FFFBEB',
                                border: '1px solid #FDE68A',
                                borderRadius: 12,
                                color: '#78350F',
                                fontSize: 12,
                            }}
                            formatter={(value) => [
                                `${Number(value)} pesanan`,
                                '',
                            ]}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {centerValue || centerLabel ? (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        {centerValue ? (
                            <span className="font-headline text-title-lg text-warm-brown tabular-nums">
                                {centerValue}
                            </span>
                        ) : null}

                        {centerLabel ? (
                            <span className="font-body text-label-sm text-medium-brown">
                                {centerLabel}
                            </span>
                        ) : null}
                    </div>
                ) : null}
            </div>

            <ul className="flex min-w-[160px] flex-1 flex-col gap-2.5">
                {data.map((entry) => (
                    <li
                        key={entry.label}
                        className="flex items-center justify-between gap-2"
                    >
                        <span className="inline-flex items-center gap-2 font-body text-body-sm text-warm-brown">
                            <span
                                className="size-3 shrink-0 rounded-sm"
                                style={{ backgroundColor: entry.color }}
                                aria-hidden="true"
                            />
                            <span>{entry.label}</span>
                        </span>

                        <span
                            className={cn(
                                'font-body text-label-sm tabular-nums',
                                entry.tone === 'danger'
                                    ? 'text-danger-red'
                                    : 'text-warm-brown',
                            )}
                        >
                            {percentage(entry.value)}%
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
