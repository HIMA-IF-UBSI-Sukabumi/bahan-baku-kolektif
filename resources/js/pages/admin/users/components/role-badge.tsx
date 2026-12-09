import { cn } from '@/lib/utils';
import type { UserRole } from '../types';
import { roleBadgeTone, roleLabels } from '../utils';

interface RoleBadgeProps {
    role: UserRole;
}

const toneClasses = {
    neutral:
        'border border-card-border bg-light-primary-container text-warm-brown',
    warning: 'border border-card-border bg-pale-cream text-warm-brown',
    admin: 'bg-warm-brown text-on-warm-brown',
} as const;

export function RoleBadge({ role }: RoleBadgeProps) {
    const knownRole = role in roleBadgeTone;
    const tone = knownRole
        ? roleBadgeTone[role as keyof typeof roleBadgeTone]
        : 'neutral';
    const label = knownRole
        ? roleLabels[role as keyof typeof roleLabels]
        : role;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap',
                toneClasses[tone],
            )}
        >
            {label}
        </span>
    );
}
