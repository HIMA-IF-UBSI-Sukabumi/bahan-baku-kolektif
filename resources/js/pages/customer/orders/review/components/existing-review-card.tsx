import { Pencil, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ExistingReview } from '../types';

interface ExistingReviewCardProps {
    review: ExistingReview;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
});

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return dateFormatter.format(date);
}

export function ExistingReviewCard({ review }: ExistingReviewCardProps) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-1">
                <p className="font-body text-label-lg text-warm-brown">
                    Kamu sudah mengulas produk ini.
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Dikirim pada {formatDate(review.createdAt)}
                </p>
            </div>

            <div
                className="flex items-center gap-0.5"
                aria-label={`${review.rate} dari 5 bintang`}
            >
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={cn(
                            'size-5',
                            star <= review.rate
                                ? 'fill-current text-amber-accent'
                                : 'text-light-surface-dim',
                        )}
                        aria-hidden="true"
                    />
                ))}
            </div>

            {review.description ? (
                <p className="font-body text-body-md whitespace-pre-line text-warm-brown">
                    {review.description}
                </p>
            ) : null}

            {review.imageUrls.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                    {review.imageUrls.map((url, index) => (
                        <img
                            key={url}
                            src={url}
                            alt={`Foto ulasan ${index + 1}`}
                            className="size-16 rounded border border-card-border object-cover"
                        />
                    ))}
                </div>
            ) : null}

            <button
                type="button"
                disabled
                title="Fitur edit ulasan belum tersedia"
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown opacity-60 sm:w-auto sm:self-start"
            >
                <Pencil className="size-4" aria-hidden="true" />
                Edit Ulasan
            </button>
            {/* TODO: [CUSTOMER-8] enable review editing when in scope. */}
        </section>
    );
}
