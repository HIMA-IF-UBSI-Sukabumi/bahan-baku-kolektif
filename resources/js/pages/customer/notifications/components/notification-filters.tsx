import type { NotificationFilterCategory } from '../types';

const categories: { label: string; value: NotificationFilterCategory }[] = [
    { label: 'Semua', value: 'all' },
    { label: 'Pool', value: 'pool' },
    { label: 'Pengiriman', value: 'shipping' },
    { label: 'Refund', value: 'refund' },
];

export function NotificationFilters({
    category,
    unreadOnly,
    onChange,
}: {
    category: NotificationFilterCategory;
    unreadOnly: boolean;
    onChange: (category: NotificationFilterCategory, unreadOnly: boolean) => void;
}) {
    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((item) => {
                const isActive = category === item.value && !unreadOnly;

                return (
                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onChange(item.value, false)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 font-body text-label-sm transition-colors ${
                            isActive
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream'
                        }`}
                    >
                        {item.label}
                    </button>
                );
            })}
            <button
                type="button"
                aria-pressed={unreadOnly}
                onClick={() => onChange('all', !unreadOnly)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-body text-label-sm transition-colors ${
                    unreadOnly
                        ? 'bg-harvest-amber text-on-harvest-amber'
                        : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream'
                }`}
            >
                Belum Dibaca
            </button>
        </div>
    );
}
