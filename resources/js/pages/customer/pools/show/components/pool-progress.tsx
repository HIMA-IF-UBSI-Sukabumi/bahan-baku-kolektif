import { cn } from '@/lib/utils';
import type { PoolDetailProps } from '../types';

interface PoolProgressProps {
    progress: PoolDetailProps['progress'];
    unit: string;
}

export function PoolProgress({ progress, unit }: PoolProgressProps) {
    return (
        <div className="flex flex-col gap-2">
            <div
                className="relative h-3 w-full overflow-hidden rounded-full bg-light-surface-container"
                role="progressbar"
                aria-valuenow={progress.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className={cn(
                        'h-full rounded-full transition-all',
                        progress.isMoqReached
                            ? 'bg-savings-green'
                            : 'bg-harvest-amber',
                    )}
                    style={{ width: `${progress.progressPercent}%` }}
                />
                <div
                    className="absolute top-0 bottom-0 w-0.5 bg-warm-brown"
                    style={{ left: `${progress.moqMarkerPercent}%` }}
                    aria-hidden="true"
                />
            </div>
            <p className="font-mono text-mono-md text-warm-brown tabular-nums">
                {progress.currentQuantity} / {progress.targetQuantity} {unit}{' '}
                terkumpul, MOQ {progress.minQuantity} {unit}
            </p>
        </div>
    );
}
