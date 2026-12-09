import { cn } from '@/lib/utils';
import type { DashboardRange } from '../dashboard.types';

const dateRanges: ReadonlyArray<{ label: string; value: DashboardRange }> = [
    { label: '7 hari', value: '7d' },
    { label: '30 hari', value: '30d' },
    { label: 'Bulan ini', value: 'month' },
];

interface DateRangeFilterProps {
    range: DashboardRange;
    onChange: (range: DashboardRange) => void;
}

export function DateRangeFilter({ range, onChange }: DateRangeFilterProps) {
    return (
        <div
            role="group"
            aria-label="Rentang waktu"
            className="inline-flex gap-1 rounded-lg border border-card-border bg-light-surface-container-lowest p-1 shadow-sm"
        >
            {dateRanges.map((option) => {
                const isActive = range === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        aria-pressed={isActive}
                        className={cn(
                            'cursor-pointer rounded px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors',
                            isActive
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'bg-pale-cream text-warm-brown hover:bg-light-surface-container-high',
                        )}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
