import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlatformCourier } from '../types';

interface PlatformCourierCardProps {
    courier: PlatformCourier;
    index: number;
}

const initialsColors = ['text-warm-brown', 'text-pool-red', 'text-amber-hover'];

function initials(name: string): string {
    const firstWord = name.split(/\s+/)[0] ?? '';
    return firstWord.slice(0, 3).toUpperCase();
}

export function PlatformCourierCard({
    courier,
    index,
}: PlatformCourierCardProps) {
    return (
        <article className="flex flex-col gap-3 rounded-lg border border-card-border bg-pale-cream p-3.5 lg:p-4">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className={cn(
                            'flex size-10 shrink-0 items-center justify-center rounded-lg border border-card-border bg-light-surface-container-lowest font-headline text-title-md lg:size-11',
                            initialsColors[index % initialsColors.length],
                        )}
                    >
                        {initials(courier.courierName)}
                    </div>
                    <div className="flex min-w-0 flex-col">
                        <h3 className="font-headline text-title-md text-warm-brown">
                            {courier.courierName}
                        </h3>
                        <span className="font-mono text-mono-md text-medium-brown">
                            {courier.courierCode ?? '-'}
                        </span>
                    </div>
                </div>

                <span className="hidden shrink-0 items-center gap-1 rounded-full border border-card-border bg-light-surface-container-lowest px-2.5 py-0.5 font-body text-label-sm text-medium-brown lg:inline-flex">
                    <Lock className="size-3.5" aria-hidden="true" />
                    Platform
                </span>
                <Lock
                    className="size-4 shrink-0 text-medium-brown lg:hidden"
                    aria-label="Kurir platform tidak dapat diubah"
                />
            </div>

            {courier.description ? (
                <p className="hidden font-body text-body-sm text-medium-brown lg:block">
                    {courier.description}
                </p>
            ) : null}
        </article>
    );
}
