import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ChevronRight, Loader2, Send } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import { FieldError } from '@/components/form/field-error';
import { index as ordersIndex } from '@/routes/customer/orders';
import { store as reviewStore } from '@/routes/customer/orders/review';
import { ExistingReviewCard } from './components/existing-review-card';
import { ProductSummaryCard } from './components/product-summary-card';
import { ReviewLockedCard } from './components/review-locked-card';
import { ReviewPhotoUploader } from './components/review-photo-uploader';
import { StarRatingSelector } from './components/star-rating-selector';
import type { WriteReviewPageProps } from './types';

export default function WriteReviewPage({
    participantId,
    product,
    receivedAt,
    isEligible,
    existingReview,
    maxImages,
    maxDescriptionLength,
    orderDetailUrl,
    notificationCount,
}: WriteReviewPageProps) {
    const form = useForm<{
        rate: number;
        description: string;
        images: File[];
    }>({
        rate: 0,
        description: '',
        images: [],
    });
    const { errors } = usePage<{ errors: { review?: string } }>().props;
    const [dismissedReviewError, setDismissedReviewError] = useState(false);
    const serverReviewError = dismissedReviewError
        ? null
        : (errors.review ?? null);
    const imagesError =
        form.errors.images ??
        Object.entries(form.errors).find(([key]) =>
            key.startsWith('images.'),
        )?.[1] ??
        undefined;
    const [ratingError, setRatingError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const starGroupRef = useRef<HTMLDivElement | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const photoInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (form.errors.rate || serverReviewError) {
            starGroupRef.current?.focus();
        } else if (form.errors.description) {
            textareaRef.current?.focus();
        } else if (imagesError) {
            photoInputRef.current?.focus();
        }
    }, [form.errors, serverReviewError, imagesError]);

    const handleRatingChange = (value: number): void => {
        setRatingError(null);
        setDismissedReviewError(true);
        form.setData('rate', value);
        form.clearErrors('rate');
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (form.data.rate < 1) {
            setRatingError('Pilih rating terlebih dahulu.');
            starGroupRef.current?.focus();

            return;
        }

        if (submitting || form.processing) {
            return;
        }

        setSubmitting(true);

        form.post(reviewStore.url({ participant: participantId }), {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
        });
    };

    const serverRatingError = form.errors.rate ?? serverReviewError;

    return (
        <>
            <Head title="Tulis Ulasan" />

            <CustomerLayout
                title="Tulis Ulasan"
                description="Bantu UMKM lain memilih bahan baku yang tepat."
                notificationCount={notificationCount}
            >
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
                    <nav
                        aria-label="Breadcrumb"
                        className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant"
                    >
                        <Link
                            href={ordersIndex.url()}
                            className="transition-colors hover:text-amber-hover"
                        >
                            Pesanan Saya
                        </Link>
                        <ChevronRight
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <Link
                            href={orderDetailUrl}
                            className="transition-colors hover:text-amber-hover"
                        >
                            Detail Pesanan
                        </Link>
                        <ChevronRight
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span
                            className="font-body text-label-lg text-warm-brown"
                            aria-current="page"
                        >
                            Tulis Ulasan
                        </span>
                    </nav>

                    <ProductSummaryCard
                        product={product}
                        receivedAt={receivedAt}
                    />

                    {existingReview ? (
                        <ExistingReviewCard review={existingReview} />
                    ) : !isEligible ? (
                        <ReviewLockedCard />
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:gap-6 sm:p-6"
                        >
                            <StarRatingSelector
                                value={form.data.rate}
                                onChange={handleRatingChange}
                                error={
                                    ratingError ??
                                    serverRatingError ??
                                    undefined
                                }
                                groupRef={starGroupRef}
                            />

                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="review-text"
                                        className="font-headline text-title-md text-warm-brown"
                                    >
                                        Ceritakan pengalamanmu
                                    </label>
                                    <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                        {form.data.description.length} /{' '}
                                        {maxDescriptionLength}
                                    </span>
                                </div>
                                <textarea
                                    ref={textareaRef}
                                    id="review-text"
                                    rows={4}
                                    maxLength={maxDescriptionLength}
                                    placeholder="Tulis pengalamanmu menggunakan bahan baku ini..."
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded border border-card-border bg-light-surface-container-lowest p-3 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none sm:p-3.5"
                                />
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    Contoh: kualitas, kemasan, kesesuaian dengan
                                    deskripsi.
                                </p>
                                <FieldError
                                    id="review-description-error"
                                    message={form.errors.description}
                                />
                            </div>

                            <ReviewPhotoUploader
                                images={form.data.images}
                                onChange={(images) =>
                                    form.setData('images', images)
                                }
                                maxImages={maxImages}
                                error={imagesError}
                                inputRef={photoInputRef}
                            />

                            <div className="flex flex-col-reverse gap-2.5 border-t border-card-border pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:pt-2">
                                <Link
                                    href={orderDetailUrl}
                                    className="duration-state-change inline-flex w-full cursor-pointer items-center justify-center rounded border border-card-border bg-light-surface-container-lowest px-5 py-3 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:w-auto"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={submitting || form.processing}
                                    className="duration-state-change inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >
                                    {submitting || form.processing ? (
                                        <>
                                            <Loader2
                                                className="size-4 animate-spin"
                                                aria-hidden="true"
                                            />
                                            Mengirim...
                                        </>
                                    ) : (
                                        <>
                                            <Send
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Kirim Ulasan
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </CustomerLayout>
        </>
    );
}
