import { cn } from '@/lib/utils';
import type { RoleCounts, UserRoleFilter } from '../types';
import { roleFilterLabels, roleFilterOrder } from '../utils';

interface RoleTabsProps {
    currentRole: UserRoleFilter;
    counts: RoleCounts;
    onChange: (role: UserRoleFilter) => void;
}

export function RoleTabs({ currentRole, counts, onChange }: RoleTabsProps) {
    return (
        <nav
            aria-label="Filter Peran Pengguna"
            className="inline-flex flex-wrap gap-1.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-1.5 shadow-sm"
        >
            {roleFilterOrder.map((role) => {
                const isActive = role === currentRole;

                return (
                    <button
                        key={role}
                        type="button"
                        onClick={() => onChange(role)}
                        aria-pressed={isActive}
                        className={cn(
                            'cursor-pointer rounded px-4 py-2 font-body text-label-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-amber-hover',
                            isActive
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'bg-pale-cream text-warm-brown hover:bg-light-primary-container',
                        )}
                    >
                        {roleFilterLabels[role]} ({counts[role]})
                    </button>
                );
            })}
        </nav>
    );
}
