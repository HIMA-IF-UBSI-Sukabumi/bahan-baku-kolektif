import { Star } from 'lucide-react';
import { type KeyboardEvent, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { FieldError } from '@/components/form/field-error';

interface StarRatingSelectorProps {
    value: number;
    onChange: (value: number) => void;
    error?: string;
    groupRef?: React.RefObject<HTMLDivElement | null>;
}

const RATING_LABELS: Record<number, string> = {
    1: 'Sangat buruk',
    2: 'Kurang baik',
    3: 'Cukup',
    4: 'Baik',
    5: 'Sangat baik',
};

export function StarRatingSelector({
    value,
    onChange,
    error,
    groupRef,
}: StarRatingSelectorProps) {
    const [hovered, setHovered] = useState(0);
    const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const activeValue = hovered || value;
    const activeLabel =
        activeValue > 0 ? RATING_LABELS[activeValue] : 'Pilih bintang (1–5)';

    const handleKeyDown = (
        event: KeyboardEvent<HTMLDivElement>,
        current: number,
    ): void => {
        if (
            event.key !== 'ArrowLeft' &&
            event.key !== 'ArrowRight' &&
            event.key !== 'Home' &&
            event.key !== 'End'
        ) {
            return;
        }

        event.preventDefault();

        let next = current;

        if (event.key === 'ArrowLeft') {
            next = Math.max(1, current - 1);
        } else if (event.key === 'ArrowRight') {
            next = Math.min(5, current + 1);
        } else if (event.key === 'Home') {
            next = 1;
        } else if (event.key === 'End') {
            next = 5;
        }

        onChange(next);
        buttonRefs.current[next - 1]?.focus();
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <label
                    id="review-rating-label"
                    className="font-headline text-title-md text-warm-brown"
                >
                    Rating Produk <span className="text-pool-red">*</span>
                </label>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                    Wajib diisi
                </span>
            </div>

            <div
                className={cn(
                    'flex flex-col gap-3 rounded border border-card-border bg-pale-cream p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4',
                    error && 'border-danger-red/50',
                )}
            >
                <div
                    ref={groupRef}
                    role="radiogroup"
                    tabIndex={-1}
                    aria-labelledby="review-rating-label"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? 'review-rating-error' : undefined}
                    className="flex items-center gap-1 sm:gap-2"
                    onMouseLeave={() => setHovered(0)}
                    onKeyDown={(event) => handleKeyDown(event, value || 1)}
                >
                    {[1, 2, 3, 4, 5].map((star) => {
                        const filled = star <= activeValue;
                        const isSelected = star === value;

                        return (
                            <button
                                key={star}
                                ref={(element) => {
                                    buttonRefs.current[star - 1] = element;
                                }}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${star} bintang - ${RATING_LABELS[star]}`}
                                tabIndex={
                                    value === 0
                                        ? star === 1
                                            ? 0
                                            : -1
                                        : star === value
                                          ? 0
                                          : -1
                                }
                                onMouseEnter={() => setHovered(star)}
                                onClick={() => onChange(star)}
                                className={cn(
                                    'duration-state-change rounded p-1 transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
                                    filled
                                        ? 'text-amber-accent'
                                        : 'text-light-surface-dim hover:text-amber-accent',
                                )}
                            >
                                <Star
                                    className={cn(
                                        'size-8 sm:size-9',
                                        filled && 'fill-current',
                                    )}
                                    aria-hidden="true"
                                />
                            </button>
                        );
                    })}
                </div>

                <span className="font-headline text-title-md text-light-on-surface-variant sm:text-right">
                    {activeLabel}
                </span>
            </div>

            <FieldError id="review-rating-error" message={error} />
        </div>
    );
}
