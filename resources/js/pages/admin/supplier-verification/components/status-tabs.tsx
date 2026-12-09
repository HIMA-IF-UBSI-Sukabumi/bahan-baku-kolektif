import { cn } from '@/lib/utils';
import type { VerificationStatusFilter } from '../types';

interface StatusTabsProps {
    currentStatus: VerificationStatusFilter;
    counts: Record<VerificationStatusFilter, number>;
    onChange: (status: VerificationStatusFilter) => void;
}

const tabs: { value: VerificationStatusFilter; label: string }[] = [
    { value: 'pending', label: 'Menunggu' },
    { value: 'verified', label: 'Terverifikasi' },
    { value: 'rejected', label: 'Ditolak' },
];

export function StatusTabs({
    currentStatus,
    counts,
    onChange,
}: StatusTabsProps) {
    return (
        <nav
            aria-label="Status verifikasi supplier"
            className="grid grid-cols-3 gap-1.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-1.5 shadow-sm sm:inline-flex"
        >
            {tabs.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    aria-pressed={currentStatus === tab.value}
                    onClick={() => onChange(tab.value)}
                    className={cn(
                        'flex cursor-pointer items-center justify-center gap-1.5 rounded px-2 py-2 font-body text-label-sm whitespace-nowrap tabular-nums transition-colors sm:px-4',
                        currentStatus === tab.value
                            ? 'bg-harvest-amber text-on-harvest-amber'
                            : 'text-warm-brown hover:bg-pale-cream',
                    )}
                >
                    <span>{tab.label}</span>
                    <span>({counts[tab.value]})</span>
                </button>
            ))}
        </nav>
    );
}
