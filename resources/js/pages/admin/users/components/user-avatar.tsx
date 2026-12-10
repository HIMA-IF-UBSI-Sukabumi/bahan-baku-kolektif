import { cn } from '@/lib/utils';
import { initialsOf } from '../utils';

interface UserAvatarProps {
    name: string;
    avatarUrl: string | null;
    size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
    sm: 'size-9 text-label-sm',
    md: 'size-10 text-label-lg',
    lg: 'size-11 text-title-md',
} as const;

export function UserAvatar({ name, avatarUrl, size = 'sm' }: UserAvatarProps) {
    const base = cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-card-border bg-light-primary-container font-body text-warm-brown',
        sizeClasses[size],
    );

    if (avatarUrl) {
        return (
            <img src={avatarUrl} alt="" className={cn(base, 'object-cover')} />
        );
    }

    return (
        <span className={base} aria-hidden="true">
            {initialsOf(name)}
        </span>
    );
}
