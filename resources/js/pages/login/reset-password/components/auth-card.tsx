import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AuthCardProps {
    children: ReactNode;
    className?: string;
}

export function AuthCard({ children, className }: AuthCardProps) {
    return (
        <section
            className={cn(
                'flex w-full flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-6 shadow-md',
                className,
            )}
        >
            {children}
        </section>
    );
}
