import { CheckCircle } from 'lucide-react';

interface RoleCardProps {
    label: string;
    description: string;
    active: boolean;
    onSelect: () => void;
}

export function RoleCard({
    label,
    description,
    active,
    onSelect,
}: RoleCardProps) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={active}
            onClick={onSelect}
            className={`duration-state-change flex cursor-pointer items-start justify-between gap-2 rounded-md p-3.5 text-left transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-70 ${
                active
                    ? 'border-2 border-harvest-amber bg-pale-cream'
                    : 'border border-card-border bg-light-surface-container-lowest hover:bg-pale-cream'
            }`}
        >
            <div className="flex flex-col gap-1">
                <span className="font-body text-label-lg text-warm-brown">
                    {label}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    {description}
                </span>
            </div>
            {active && (
                <CheckCircle
                    className="h-4 w-4 shrink-0 text-harvest-amber"
                    aria-hidden="true"
                />
            )}
        </button>
    );
}
