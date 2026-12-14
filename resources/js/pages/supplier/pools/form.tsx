import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import supplier from '@/routes/supplier';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { SupplierLayout } from '../components/supplier-layout';
import type { PoolFormData, PoolFormProps } from './types';
import {
    StepPricing,
    StepProduct,
    StepReview,
    StepSchedule,
    VerificationNotice,
} from './components/wizard-steps';
import { formatRupiah } from './utils';

const stepLabels = ['Produk', 'Harga', 'Ongkir', 'Tinjau'];

function toInputValue(iso: string): string {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16);
}

function initialData(pool: PoolFormProps['pool']): PoolFormData {
    if (!pool) {
        return {
            product_id: '',
            title: '',
            description: '',
            pool_price: '',
            min_quantity: 1,
            target_quantity: 1,
            supplier_shipping_share_percent: 50,
            courier_ids: [],
            start_at: toInputValue(new Date().toISOString()),
            deadline: toInputValue(
                new Date(Date.now() + 3 * 86_400_000).toISOString(),
            ),
        };
    }

    return {
        product_id: pool.productId,
        title: pool.title,
        description: pool.description ?? '',
        pool_price: pool.poolPrice,
        min_quantity: pool.minQuantity,
        target_quantity: pool.targetQuantity,
        supplier_shipping_share_percent: pool.shippingSharePercent,
        courier_ids: pool.courierIds,
        start_at: toInputValue(pool.startAt),
        deadline: toInputValue(pool.deadline),
    };
}

export default function PoolForm({
    title,
    businessName,
    mode,
    canCreatePool,
    products,
    couriers,
    pool,
}: PoolFormProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const [step, setStep] = useState(0);
    const isEdit = mode !== 'create';
    const productLocked = (pool?.participantsCount ?? 0) > 0;
    const locked = mode === 'edit-open' && productLocked;

    const form = useForm<PoolFormData>(initialData(pool));
    const poolError = (form.errors as Record<string, string | undefined>).pool;
    const selectedProduct =
        products.find((product) => product.id === form.data.product_id) ?? null;
    const stockQuantity = selectedProduct?.stock_quantity ?? 0;
    const targetBelowMoq = form.data.target_quantity < form.data.min_quantity;
    const targetAboveStock =
        selectedProduct !== null && form.data.target_quantity > stockQuantity;
    const moqAboveStock =
        selectedProduct !== null && form.data.min_quantity > stockQuantity;
    const pricingInvalid = targetBelowMoq || targetAboveStock || moqAboveStock;

    const setData = (
        field: keyof PoolFormData,
        value: string | number | string[],
    ): void => {
        form.setData(field, value as never);
    };

    const submit =
        (intent: 'draft' | 'publish') =>
        (event: FormEvent): void => {
            event.preventDefault();

            form.transform((data) => {
                const payload: Record<string, unknown> = productLocked
                    ? {
                          title: data.title,
                          description: data.description,
                          intent,
                      }
                    : { ...data, intent };

                // datetime-local is local time; send ISO 8601 (UTC) to Laravel.
                if (typeof payload.start_at === 'string' && payload.start_at) {
                    payload.start_at = new Date(payload.start_at).toISOString();
                }
                if (typeof payload.deadline === 'string' && payload.deadline) {
                    payload.deadline = new Date(payload.deadline).toISOString();
                }

                return payload;
            });

            const options = {
                preserveState: true,
                preserveScroll: true,
                onError: (errors: Record<string, string>) => {
                    const fields = Object.keys(errors);

                    if (
                        fields.some((field) =>
                            ['product_id', 'title', 'description'].includes(
                                field,
                            ),
                        )
                    ) {
                        setStep(0);
                    } else if (
                        fields.some((field) =>
                            [
                                'pool_price',
                                'min_quantity',
                                'target_quantity',
                            ].includes(field),
                        )
                    ) {
                        setStep(1);
                    } else if (
                        fields.some((field) =>
                            [
                                'start_at',
                                'deadline',
                                'courier_ids',
                                'supplier_shipping_share_percent',
                            ].some((prefix) => field.startsWith(prefix)),
                        )
                    ) {
                        setStep(2);
                    } else {
                        setStep(3);
                    }
                },
            };

            if (isEdit && pool) {
                form.put(supplier.pools.update.url(pool.id), options);

                return;
            }

            form.post(supplier.pools.store.url(), options);
        };

    const next = (): void => {
        if (step === 1 && pricingInvalid) {
            return;
        }

        if (step === 2 && form.data.courier_ids.length === 0) {
            return;
        }

        setStep((current) => Math.min(current + 1, 3));
    };
    const back = (): void => setStep((current) => Math.max(current - 1, 0));

    const publishDisabled =
        (!canCreatePool && mode !== 'edit-open') ||
        form.data.courier_ids.length === 0;

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                headerBack={{
                    href: pool
                        ? supplier.pools.show.url(pool.id)
                        : supplier.pools.index.url(),
                    label: 'Pool Saya',
                }}
            >
                <form className="mx-auto flex w-full max-w-4xl flex-col gap-4 lg:gap-6">
                    {!canCreatePool && mode !== 'edit-open' ? (
                        <VerificationNotice />
                    ) : null}

                    {locked ? (
                        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
                            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                                Informasi Pool
                            </h2>
                            <label className="font-body text-label-lg text-warm-brown">
                                Judul Pool
                                <input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(event) =>
                                        setData('title', event.target.value)
                                    }
                                    className="mt-1.5 w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md"
                                />
                            </label>
                            <label className="font-body text-label-lg text-warm-brown">
                                Deskripsi
                                <textarea
                                    rows={3}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    className="mt-1.5 w-full rounded border border-card-border bg-light-surface-container-lowest p-3 font-body text-body-md"
                                />
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded border border-card-border bg-pale-cream p-3">
                                    <p className="font-body text-label-sm text-light-on-surface-variant">
                                        Harga Pool
                                    </p>
                                    <p className="font-body text-body-md text-warm-brown tabular-nums">
                                        {formatRupiah(form.data.pool_price)}
                                    </p>
                                </div>
                                <div className="rounded border border-card-border bg-pale-cream p-3">
                                    <p className="font-body text-label-sm text-light-on-surface-variant">
                                        MOQ / Target
                                    </p>
                                    <p className="font-body text-body-md text-warm-brown tabular-nums">
                                        {form.data.min_quantity} /{' '}
                                        {form.data.target_quantity}
                                    </p>
                                </div>
                            </div>
                            <p className="font-body text-body-sm text-info-blue">
                                Harga dan kuantitas tidak dapat diubah setelah
                                ada peserta.
                            </p>
                            <button
                                type="button"
                                onClick={submit('publish')}
                                disabled={form.processing}
                                className="inline-flex items-center justify-center rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber"
                            >
                                Simpan Perubahan
                            </button>
                        </section>
                    ) : (
                        <>
                            <nav
                                aria-label="Langkah pembuatan pool"
                                className="grid grid-cols-4 gap-2"
                            >
                                {stepLabels.map((label, index) => (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => setStep(index)}
                                        className={`rounded-full px-2 py-2 font-body text-label-sm ${
                                            index === step
                                                ? 'bg-harvest-amber text-on-harvest-amber'
                                                : 'border border-card-border bg-light-surface-container-lowest text-warm-brown'
                                        }`}
                                    >
                                        {index + 1}. {label}
                                    </button>
                                ))}
                            </nav>

                            {step === 0 ? (
                                <StepProduct
                                    products={products}
                                    data={form.data}
                                    errors={form.errors}
                                    setData={setData}
                                    locked={productLocked}
                                />
                            ) : null}
                            {step === 1 ? (
                                <StepPricing
                                    product={selectedProduct}
                                    data={form.data}
                                    errors={form.errors}
                                    setData={setData}
                                    locked={false}
                                />
                            ) : null}
                            {step === 2 ? (
                                <StepSchedule
                                    couriers={couriers}
                                    data={form.data}
                                    errors={form.errors}
                                    setData={setData}
                                    locked={productLocked}
                                />
                            ) : null}
                            {step === 3 ? (
                                <StepReview
                                    data={form.data}
                                    product={selectedProduct}
                                    error={poolError}
                                />
                            ) : null}

                            <footer className="sticky bottom-0 -mx-4 mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-card-border bg-pale-cream p-4 lg:static lg:mx-0 lg:p-0">
                                <div className="flex gap-2">
                                    {step > 0 ? (
                                        <button
                                            type="button"
                                            onClick={back}
                                            className="inline-flex items-center gap-1.5 rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg"
                                        >
                                            <ArrowLeft
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Kembali
                                        </button>
                                    ) : (
                                        <Link
                                            href={supplier.pools.index.url()}
                                            className="inline-flex items-center gap-1.5 rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg"
                                        >
                                            Batal
                                        </Link>
                                    )}
                                </div>

                                {step === 1 && pricingInvalid ? (
                                    <p className="w-full font-body text-label-sm text-danger-red">
                                        Perbaiki MOQ / target kuantitas terlebih
                                        dahulu sebelum melanjutkan.
                                    </p>
                                ) : null}

                                <div className="flex flex-wrap gap-2">
                                    {step < 3 ? (
                                        <button
                                            type="button"
                                            onClick={next}
                                            disabled={
                                                step === 1 && pricingInvalid
                                            }
                                            className="inline-flex items-center gap-1.5 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber disabled:opacity-50"
                                        >
                                            Lanjut
                                            <ArrowRight
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={submit('draft')}
                                                disabled={form.processing}
                                                className="rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-warm-brown"
                                            >
                                                Simpan Draft
                                            </button>
                                            <button
                                                type="button"
                                                onClick={submit('publish')}
                                                disabled={
                                                    form.processing ||
                                                    publishDisabled ||
                                                    pricingInvalid
                                                }
                                                className="rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber disabled:opacity-50"
                                            >
                                                Buka Pool
                                            </button>
                                        </>
                                    )}
                                </div>
                            </footer>
                        </>
                    )}
                </form>
            </SupplierLayout>
        </>
    );
}
