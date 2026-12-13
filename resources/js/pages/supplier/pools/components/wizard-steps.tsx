import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type {
    CourierOption,
    PoolFormData,
    PoolFormErrors,
    ProductOption,
} from '../types';
import { formatRupiah } from '../utils';

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none';
const labelClass = 'font-body text-label-lg text-warm-brown';

function Field({
    label,
    children,
    error,
}: {
    label: string;
    children: ReactNode;
    error?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className={labelClass}>{label}</label>
            {children}
            {error ? (
                <p className="flex items-center gap-1 font-body text-label-sm text-danger-red">
                    <AlertCircle
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                    />
                    <span>{error}</span>
                </p>
            ) : null}
        </div>
    );
}

export function StepProduct({
    products,
    data,
    errors,
    setData,
}: {
    products: ProductOption[];
    data: PoolFormData;
    errors: PoolFormErrors;
    setData: (field: keyof PoolFormData, value: string | number) => void;
}) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div>
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    1. PilihProduk &amp; Detail Pool
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Satu pool hanya berlaku untuk satu produk aktif dari
                    katalogmu.
                </p>
            </div>

            <Field label="Pilih Produk" error={errors.product_id}>
                <select
                    value={data.product_id}
                    onChange={(event) =>
                        setData('product_id', event.target.value)
                    }
                    className={inputClass}
                >
                    <option value="">Pilih produk</option>
                    {products.map((product) => (
                        <option key={product.id} value={product.id}>
                            {product.name} —{' '}
                            {formatRupiah(product.retail_price)} /{' '}
                            {product.unit} • Stok {product.stock_quantity}
                        </option>
                    ))}
                </select>
            </Field>

            <Field label="Judul Pool" error={errors.title}>
                <input
                    type="text"
                    value={data.title}
                    onChange={(event) => setData('title', event.target.value)}
                    className={inputClass}
                />
            </Field>

            <Field label="Deskripsi Pool" error={errors.description}>
                <textarea
                    rows={3}
                    value={data.description}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    className={inputClass}
                />
            </Field>
        </section>
    );
}

export function StepPricing({
    product,
    data,
    errors,
    setData,
    locked,
}: {
    product: ProductOption | null;
    data: PoolFormData;
    errors: PoolFormErrors;
    setData: (field: keyof PoolFormData, value: string | number) => void;
    locked: boolean;
}) {
    const savings =
        product && Number(data.pool_price) > 0
            ? Math.round(
                  (1 - Number(data.pool_price) / Number(product.retail_price)) *
                      100,
              )
            : 0;

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div>
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    2. Harga &amp; Kuantitas
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tentukan harga grosir kolektif, MOQ, dan target maksimal
                    pool.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
                <Field
                    label="Harga Retail (Snapshot)"
                    error={errors.pool_price}
                >
                    <input
                        value={
                            product ? formatRupiah(product.retail_price) : '-'
                        }
                        readOnly
                        className={cn(inputClass, 'bg-pale-cream tabular-nums')}
                    />
                </Field>

                <Field label="Harga Pool (Rp)" error={errors.pool_price}>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.pool_price}
                        disabled={locked}
                        onChange={(event) =>
                            setData('pool_price', event.target.value)
                        }
                        className={cn(inputClass, 'tabular-nums')}
                    />
                    {savings > 0 ? (
                        <p className="font-body text-label-sm text-savings-green">
                            Hemat {savings}%
                        </p>
                    ) : null}
                </Field>

                <Field label="MOQ" error={errors.min_quantity}>
                    <input
                        type="number"
                        min="1"
                        value={data.min_quantity}
                        disabled={locked}
                        onChange={(event) =>
                            setData('min_quantity', Number(event.target.value))
                        }
                        className={cn(inputClass, 'tabular-nums')}
                    />
                </Field>

                <Field label="Target Kuantitas" error={errors.target_quantity}>
                    <input
                        type="number"
                        min="1"
                        value={data.target_quantity}
                        disabled={locked}
                        onChange={(event) =>
                            setData(
                                'target_quantity',
                                Number(event.target.value),
                            )
                        }
                        className={cn(inputClass, 'tabular-nums')}
                    />
                </Field>
            </div>

            {product ? (
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Stok produk: {product.stock_quantity} {product.unit}{' '}
                    tersedia.
                </p>
            ) : null}
            {locked ? (
                <p className="font-body text-body-sm text-info-blue">
                    Harga dan kuantitas tidak dapat diubah setelah ada peserta.
                </p>
            ) : null}
        </section>
    );
}

export function StepSchedule({
    couriers,
    data,
    errors,
    setData,
}: {
    couriers: CourierOption[];
    data: PoolFormData;
    errors: PoolFormErrors;
    setData: (field: keyof PoolFormData, value: string | number) => void;
}) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div>
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    3. Jadwal &amp; Ongkir
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Atur masa aktif pool dan pembagian subsidi ongkir.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
                <Field label="Mulai" error={errors.start_at}>
                    <input
                        type="datetime-local"
                        value={data.start_at}
                        onChange={(event) =>
                            setData('start_at', event.target.value)
                        }
                        className={cn(inputClass, 'tabular-nums')}
                    />
                </Field>
                <Field label="Deadline" error={errors.deadline}>
                    <input
                        type="datetime-local"
                        value={data.deadline}
                        onChange={(event) =>
                            setData('deadline', event.target.value)
                        }
                        className={cn(inputClass, 'tabular-nums')}
                    />
                </Field>
            </div>

            <Field
                label="Ongkir ditanggung supplier"
                error={errors.supplier_shipping_share_percent}
            >
                <select
                    value={data.supplier_shipping_share_percent}
                    onChange={(event) =>
                        setData(
                            'supplier_shipping_share_percent',
                            Number(event.target.value),
                        )
                    }
                    className={inputClass}
                >
                    {[0, 25, 50, 75, 100].map((percent) => (
                        <option key={percent} value={percent}>
                            {percent}%
                        </option>
                    ))}
                </select>
            </Field>

            <p className="font-body text-body-sm text-light-on-surface-variant">
                Kurir tersedia:{' '}
                {couriers.map((c) => c.courier_name).join(', ') || '-'}
            </p>
        </section>
    );
}

export function StepReview({
    data,
    product,
}: {
    data: PoolFormData;
    product: ProductOption | null;
}) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div>
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    4. Tinjau Pool
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Periksa kembali informasi sebelum membuka pool untuk UMKM.
                </p>
            </div>

            <dl className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <dt className="font-body text-label-sm text-light-on-surface-variant">
                        Produk
                    </dt>
                    <dd className="font-body text-body-md text-warm-brown">
                        {product?.name ?? '-'}
                    </dd>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <dt className="font-body text-label-sm text-light-on-surface-variant">
                        Harga Pool
                    </dt>
                    <dd className="font-body text-body-md text-warm-brown tabular-nums">
                        {formatRupiah(data.pool_price)}
                    </dd>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <dt className="font-body text-label-sm text-light-on-surface-variant">
                        MOQ / Target
                    </dt>
                    <dd className="font-body text-body-md text-warm-brown tabular-nums">
                        {data.min_quantity} / {data.target_quantity}
                    </dd>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <dt className="font-body text-label-sm text-light-on-surface-variant">
                        Subsidi Ongkir
                    </dt>
                    <dd className="font-body text-body-md text-warm-brown tabular-nums">
                        {data.supplier_shipping_share_percent}% supplier
                    </dd>
                </div>
            </dl>

            <div className="rounded-lg border border-card-border bg-pale-cream p-4">
                <p className="font-body text-label-sm text-savings-green">
                    Pratinjau Kartu Pool
                </p>
                <p className="font-headline text-title-md text-warm-brown">
                    {data.title || 'Judul Pool'}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {formatRupiah(data.pool_price)} • 0 / {data.target_quantity}{' '}
                    (MOQ {data.min_quantity})
                </p>
            </div>
        </section>
    );
}

export function VerificationNotice() {
    return (
        <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-amber-gold bg-pale-cream p-3.5 text-body-sm text-warm-brown"
        >
            <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
            />
            <p>
                Pool belum bisa dibuka sebelum akunmu terverifikasi. Kamu tetap
                bisa menyimpan draft.
            </p>
        </div>
    );
}
