import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PoolDetailProps } from '../types';

interface PoolReviewsPanelProps {
    reviews: PoolDetailProps['reviews'];
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

function StarRating({ rate, className }: { rate: number; className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-0.5', className)}>
            {Array.from({ length: 5 }, (_, index) => (
                <Star
                    key={index}
                    className={cn(
                        'size-4',
                        index < Math.round(rate)
                            ? 'fill-current text-harvest-amber'
                            : 'text-card-border',
                    )}
                    aria-hidden="true"
                />
            ))}
        </span>
    );
}

export function PoolReviewsPanel({ reviews }: PoolReviewsPanelProps) {
    return (
        <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 items-center gap-4 rounded-md border border-card-border bg-pale-cream p-4 sm:grid-cols-12">
                <div className="flex flex-col items-center gap-1 text-center sm:col-span-4">
                    <span className="font-headline text-headline-lg text-warm-brown tabular-nums">
                        {reviews.average.toFixed(1)}
                    </span>
                    <StarRating rate={reviews.average} />
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                        Dari {reviews.total} ulasan UMKM
                    </span>
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-8">
                    {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.distribution[star] ?? 0;
                        const width =
                            reviews.total > 0
                                ? (count / reviews.total) * 100
                                : 0;

                        return (
                            <div key={star} className="flex items-center gap-2">
                                <span className="w-6 font-body text-label-sm">
                                    {star}★
                                </span>
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-light-surface-container">
                                    <div
                                        className="h-full bg-harvest-amber"
                                        style={{ width: `${width}%` }}
                                    />
                                </div>
                                <span className="w-8 text-right font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                    {count}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {reviews.total === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Belum ada ulasan untuk produk ini.
                </p>
            ) : (
                <div className="flex flex-col gap-3">
                    {reviews.items.map((review) => (
                        <article
                            key={review.id}
                            className="flex flex-col gap-2 rounded-md border border-card-border p-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    {review.customerAvatarUrl ? (
                                        <img
                                            src={review.customerAvatarUrl}
                                            alt={review.customerName}
                                            className="size-8 shrink-0 rounded-full border border-card-border object-cover"
                                        />
                                    ) : (
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-card-border bg-pale-cream font-body text-label-sm text-warm-brown">
                                            {getInitials(review.customerName)}
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate font-body text-label-lg text-warm-brown">
                                            {review.customerName}
                                        </p>
                                        <div className="flex items-center gap-1.5">
                                            <StarRating rate={review.rate} />
                                            <span className="font-body text-label-sm text-light-on-surface-variant">
                                                • {review.createdAtLabel}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {review.description ? (
                                <p className="font-body text-body-sm text-warm-brown">
                                    {review.description}
                                </p>
                            ) : null}

                            {review.imageUrls.length > 0 ? (
                                <div className="flex gap-2">
                                    {review.imageUrls.map((url, index) => (
                                        <img
                                            key={`${review.id}-${index}`}
                                            src={url}
                                            alt={`Foto ulasan ${review.customerName}`}
                                            className="size-14 rounded border border-card-border object-cover"
                                        />
                                    ))}
                                </div>
                            ) : null}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
