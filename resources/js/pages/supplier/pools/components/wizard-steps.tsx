import { Link } from '@inertiajs/react';
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    HelpCircle,
    Lock,
    Package,
    Search,
    Tag,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type {
    CourierOption,
    PoolFormData,
    PoolFormErrors,
    ProductOption,
} from '../types';
import { formatRupiah, poolImageUrl } from '../utils';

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

const PRODUCTS_PER_PAGE = 5;

export function StepProduct({
    products,
    data,
    errors,
    setData,
    locked,
}: {
    products: ProductOption[];
    data: PoolFormData;
    errors: PoolFormErrors;
    setData: (
        field: keyof PoolFormData,
        value: string | number | string[],
    ) => void;
    locked: boolean;
}) {
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);

    const filtered = products.filter((product) =>
        product.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const totalPages = Math.max(
        1,
        Math.ceil(filtered.length / PRODUCTS_PER_PAGE),
    );
    const currentPage = Math.min(page, totalPages);
    const visible = filtered.slice(
        (currentPage - 1) * PRODUCTS_PER_PAGE,
        currentPage * PRODUCTS_PER_PAGE,
    );
    const selected = products.find((product) => product.id === data.product_id);

    const selectProduct = (id: string): void => {
        setData('product_id', id);
    };

    const productRow = (product: ProductOption) => {
        const image = poolImageUrl(product.image_path);
        const radio = (
            <input
                type="radio"
                name="product_id"
                value={product.id}
                checked={data.product_id === product.id}
                disabled={locked}
                onChange={() => selectProduct(product.id)}
                className="size-4 text-harvest-amber"
                aria-label={`Pilih ${product.name}`}
            />
        );

        return (
            <label
                key={product.id}
                className={cn(
                    'flex cursor-pointer items-center gap-3',
                    locked && 'cursor-not-allowed opacity-70',
                )}
            >
                {radio}
                {image ? (
                    <img
                        src={image}
                        alt={product.name}
                        className="size-12 shrink-0 rounded border border-card-border object-cover"
                    />
                ) : (
                    <span className="flex size-12 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-warm-brown">
                        {product.name.charAt(0).toUpperCase()}
                    </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-body text-label-lg text-warm-brown">
                        {product.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {formatRupiah(product.retail_price)} / {product.unit} •
                        Stok {product.stock_quantity}
                    </span>
                </span>
            </label>
        );
    };

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
            <div>
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    1. Pilih Produk &amp; Detail Pool
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Satu pool hanya berlaku untuk satu produk aktif dari
                    katalogmu.
                </p>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-card-border bg-pale-cream p-3 lg:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-headline text-title-md text-warm-brown">
                        Daftar Produk
                    </h3>
                    <div className="relative flex items-center">
                        <Search
                            className="pointer-events-none absolute left-3 size-4 text-light-on-surface-variant"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setPage(1);
                            }}
                            placeholder="Cari produk..."
                            aria-label="Cari produk"
                            className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2 pr-3 pl-9 font-body text-body-sm lg:w-56"
                        />
                    </div>
                </div>

                <ul className="flex flex-col gap-2 lg:hidden">
                    {visible.map(productRow)}
                    {visible.length === 0 ? (
                        <li className="rounded border border-card-border bg-light-surface-container-lowest p-3 font-body text-body-sm text-light-on-surface-variant">
                            Tidak ada produk yang cocok.
                        </li>
                    ) : null}
                </ul>

                <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-card-border font-body text-label-sm text-light-on-surface-variant">
                                <th className="py-2.5 pr-3">Pilih</th>
                                <th className="py-2.5 pr-3">Produk</th>
                                <th className="py-2.5 pr-3">Harga Retail</th>
                                <th className="py-2.5">Stok</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-card-border font-body text-body-sm">
                            {visible.map((product) => {
                                const image = poolImageUrl(product.image_path);

                                return (
                                    <tr key={product.id}>
                                        <td className="py-2.5 pr-3">
                                            <input
                                                type="radio"
                                                name="product_id"
                                                value={product.id}
                                                checked={
                                                    data.product_id ===
                                                    product.id
                                                }
                                                disabled={locked}
                                                onChange={() =>
                                                    selectProduct(product.id)
                                                }
                                                aria-label={`Pilih ${product.name}`}
                                                className="size-4 text-harvest-amber"
                                            />
                                        </td>
                                        <td className="py-2.5 pr-3">
                                            <div className="flex items-center gap-2.5">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={product.name}
                                                        className="size-10 rounded border border-card-border object-cover"
                                                    />
                                                ) : (
                                                    <span className="flex size-10 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest text-warm-brown">
                                                        {product.name
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </span>
                                                )}
                                                <span className="font-body text-label-lg text-warm-brown">
                                                    {product.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-2.5 pr-3 text-warm-brown tabular-nums">
                                            {formatRupiah(product.retail_price)}{' '}
                                            / {product.unit}
                                        </td>
                                        <td className="py-2.5 text-warm-brown tabular-nums">
                                            {product.stock_quantity}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {visible.length === 0 ? (
                        <p className="p-3 font-body text-body-sm text-light-on-surface-variant">
                            Tidak ada produk yang cocok.
                        </p>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                        {filtered.length === 0
                            ? '0 produk'
                            : `${(currentPage - 1) * PRODUCTS_PER_PAGE + 1}–${Math.min(currentPage * PRODUCTS_PER_PAGE, filtered.length)} dari ${filtered.length} produk`}
                    </p>
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() =>
                                setPage((value) => Math.max(1, value - 1))
                            }
                            disabled={currentPage === 1}
                            aria-label="Halaman sebelumnya"
                            className="flex size-8 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest disabled:opacity-40"
                        >
                            <ChevronLeft
                                className="size-4"
                                aria-hidden="true"
                            />
                        </button>
                        <span className="font-body text-label-sm text-warm-brown tabular-nums">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                setPage((value) =>
                                    Math.min(totalPages, value + 1),
                                )
                            }
                            disabled={currentPage === totalPages}
                            aria-label="Halaman berikutnya"
                            className="flex size-8 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest disabled:opacity-40"
                        >
                            <ChevronRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </div>
                {errors.product_id ? (
                    <p className="font-body text-label-sm text-danger-red">
                        {errors.product_id}
                    </p>
                ) : null}
                {locked ? (
                    <p className="font-body text-body-sm text-info-blue">
                        Produk tidak dapat diubah karena pool sudah memiliki
                        partisipan.
                    </p>
                ) : null}
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-3 lg:p-4">
                <h3 className="font-headline text-title-md text-warm-brown">
                    Detail Pool
                </h3>

                {selected ? (
                    <div className="flex items-center gap-3 rounded border border-card-border bg-pale-cream p-3">
                        {poolImageUrl(selected.image_path) ? (
                            <img
                                src={poolImageUrl(selected.image_path)}
                                alt={selected.name}
                                className="size-14 shrink-0 rounded border border-card-border object-cover"
                            />
                        ) : (
                            <span className="flex size-14 shrink-0 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest text-warm-brown">
                                {selected.name.charAt(0).toUpperCase()}
                            </span>
                        )}
                        <div className="min-w-0">
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Produk dipilih
                            </p>
                            <p className="truncate font-headline text-title-md text-warm-brown">
                                {selected.name}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                {formatRupiah(selected.retail_price)} /{' '}
                                {selected.unit} • Stok {selected.stock_quantity}
                            </p>
                        </div>
                    </div>
                ) : (
                    <p className="rounded border border-dashed border-card-border p-3 font-body text-body-sm text-light-on-surface-variant">
                        Pilih produk terlebih dahulu dari daftar di atas.
                    </p>
                )}

                <Field label="Judul Pool" error={errors.title}>
                    <input
                        type="text"
                        value={data.title}
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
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
            </div>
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
    setData: (
        field: keyof PoolFormData,
        value: string | number | string[],
    ) => void;
    locked: boolean;
}) {
    const retail = product ? Number(product.retail_price) : 0;
    const price = Number(data.pool_price);
    const discountPercent =
        retail > 0 && price > 0 ? (1 - price / retail) * 100 : 0;
    const roundedDiscount = Math.round(discountPercent / 5) * 5;
    const activeDiscount =
        roundedDiscount >= 5 &&
        roundedDiscount <= 30 &&
        Math.abs(discountPercent - roundedDiscount) < 0.5
            ? roundedDiscount
            : 'manual';
    const customerSavings = retail > price ? retail - price : 0;
    const priceExceedsRetail = retail > 0 && price > retail;
    const stockQuantity = product?.stock_quantity ?? 0;
    const moqAboveStock = product !== null && data.min_quantity > stockQuantity;
    const targetAboveStock =
        product !== null && data.target_quantity > stockQuantity;
    const targetBelowMoq = data.target_quantity < data.min_quantity;

    const applyDiscount = (value: string): void => {
        if (value === 'manual' || !product || retail <= 0) {
            return;
        }

        setData('pool_price', (retail * (1 - Number(value) / 100)).toFixed(2));
    };

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-5 lg:p-6">
            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    2. Harga &amp; Kuantitas
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tentukan harga grosir kolektif, MOQ, dan target maksimal
                    pool.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-1.5 font-body text-label-lg text-warm-brown">
                        <span>Harga Retail (Snapshot)</span>
                        <Lock
                            className="size-4 text-light-on-surface-variant"
                            aria-hidden="true"
                        />
                    </label>
                    <div className="rounded border border-card-border bg-pale-cream px-3 py-2.5 font-body text-body-md text-light-on-surface-variant tabular-nums lg:px-3.5">
                        {product ? formatRupiah(product.retail_price) : '-'}
                    </div>
                    <span className="hidden font-body text-body-sm text-light-on-surface-variant lg:block">
                        Disimpan sebagai harga pembanding saat pool dibuka.
                    </span>
                </div>

                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <label className="font-body text-label-lg text-warm-brown">
                            Harga Pool (Rp)
                        </label>
                        {discountPercent > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-savings-bg px-2.5 py-0.5 font-body text-label-sm text-savings-green tabular-nums">
                                <Tag className="size-3.5" aria-hidden="true" />
                                <span>
                                    Hemat{' '}
                                    {Math.max(1, Math.round(discountPercent))}%
                                </span>
                            </span>
                        ) : null}
                    </div>

                    <select
                        value={String(activeDiscount)}
                        onChange={(event) => applyDiscount(event.target.value)}
                        disabled={locked || !product}
                        aria-label="Pilihan diskon harga pool"
                        className={cn(inputClass, 'disabled:opacity-60')}
                    >
                        <option value="manual">Input harga manual</option>
                        {[5, 10, 15, 20, 25, 30].map((percent) => (
                            <option key={percent} value={percent}>
                                Diskon {percent}%
                            </option>
                        ))}
                    </select>

                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.pool_price}
                        disabled={locked}
                        onChange={(event) =>
                            setData('pool_price', event.target.value)
                        }
                        className={cn(
                            inputClass,
                            'tabular-nums',
                            errors.pool_price && 'border-danger-red',
                        )}
                    />
                    {errors.pool_price ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {errors.pool_price}
                        </p>
                    ) : null}
                    {priceExceedsRetail ? (
                        <p className="font-body text-label-sm text-danger-red">
                            Harga pool tidak boleh lebih mahal dari harga
                            retail.
                        </p>
                    ) : null}
                    {customerSavings > 0 && retail > price ? (
                        <span className="font-body text-body-sm text-savings-green tabular-nums">
                            Customer hemat{' '}
                            {formatRupiah(customerSavings.toFixed(0))} per{' '}
                            {product?.unit ?? 'unit'}.
                        </span>
                    ) : null}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-1.5 font-body text-label-lg text-warm-brown">
                        <span>MOQ (kuantitas minimum agar pool diproses)</span>
                        <span
                            title="Jika total pesanan mencapai MOQ sebelum deadline, pool akan diproses dan dikirim."
                            aria-hidden="true"
                        >
                            <HelpCircle className="size-4 shrink-0 text-light-on-surface-variant" />
                        </span>
                    </label>
                    <input
                        type="number"
                        min="1"
                        value={data.min_quantity}
                        disabled={locked}
                        onChange={(event) =>
                            setData('min_quantity', Number(event.target.value))
                        }
                        className={cn(
                            inputClass,
                            'tabular-nums',
                            (errors.min_quantity || moqAboveStock) &&
                                'border-danger-red',
                        )}
                    />
                    {errors.min_quantity ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {errors.min_quantity}
                        </p>
                    ) : null}
                    {moqAboveStock ? (
                        <p className="font-body text-label-sm text-danger-red">
                            MOQ melebihi stok produk ({stockQuantity}{' '}
                            {product?.unit ?? ''}).
                        </p>
                    ) : (
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                            Batas minimal agar pengiriman berjalan.
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-1.5 font-body text-label-lg text-warm-brown">
                        <span>Target Kuantitas</span>
                        <span
                            title="Kapasitas maksimal unit yang dapat dipesan dalam pool ini. Harus minimal sama dengan MOQ."
                            aria-hidden="true"
                        >
                            <HelpCircle className="size-4 shrink-0 text-light-on-surface-variant" />
                        </span>
                    </label>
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
                        className={cn(
                            inputClass,
                            'tabular-nums',
                            (errors.target_quantity ||
                                targetAboveStock ||
                                targetBelowMoq) &&
                                'border-danger-red',
                        )}
                    />
                    {errors.target_quantity ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {errors.target_quantity}
                        </p>
                    ) : null}
                    {targetAboveStock ? (
                        <p className="font-body text-label-sm text-danger-red tabular-nums">
                            Target melebihi stok produk (maksimal{' '}
                            {stockQuantity} {product?.unit ?? ''}).
                        </p>
                    ) : targetBelowMoq ? (
                        <p className="font-body text-label-sm text-danger-red tabular-nums">
                            Target minimal harus sama dengan MOQ (
                            {data.min_quantity}).
                        </p>
                    ) : (
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                            Target minimal harus sama dengan MOQ (
                            {data.min_quantity}).
                        </span>
                    )}
                </div>
            </div>

            {product ? (
                <div className="flex items-center gap-2.5 rounded-lg border border-card-border bg-pale-cream p-3.5">
                    <Package
                        className="size-4 shrink-0 text-harvest-amber"
                        aria-hidden="true"
                    />
                    <span className="font-body text-body-sm text-warm-brown tabular-nums">
                        Stok produk: {product.stock_quantity} {product.unit}{' '}
                        tersedia
                        <span className="hidden lg:inline">
                            {' '}
                            di gudang untuk dialokasikan
                        </span>
                        .
                    </span>
                </div>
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
    locked,
}: {
    couriers: CourierOption[];
    data: PoolFormData;
    errors: PoolFormErrors;
    setData: (
        field: keyof PoolFormData,
        value: string | number | string[],
    ) => void;
    locked: boolean;
}) {
    const share = data.supplier_shipping_share_percent;
    const customerShare = 100 - share;
    const sharePhrase: Record<number, string> = {
        0: 'tidak menanggung',
        25: 'menanggung seperempat',
        50: 'membayar setengah',
        75: 'menanggung tiga perempat',
        100: 'menanggung seluruh',
    };

    const toggleCourier = (id: string): void => {
        const selected = data.courier_ids.includes(id);

        setData(
            'courier_ids',
            selected
                ? data.courier_ids.filter((item) => item !== id)
                : [...data.courier_ids, id],
        );
    };

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-5 lg:p-6">
            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    3. Jadwal &amp; Ongkir
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Atur masa aktif pool, pembagian subsidi ongkir, dan kurir
                    yang tersedia.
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

            <div className="flex flex-col gap-2.5">
                <span className="font-body text-label-lg text-warm-brown">
                    <span className="lg:hidden">
                        Ongkir ditanggung supplier
                    </span>
                    <span className="hidden lg:inline">
                        Ongkir yang ditanggung supplier
                    </span>
                </span>
                <div
                    role="radiogroup"
                    aria-label="Persentase ongkir ditanggung supplier"
                    className="grid grid-cols-5 gap-1 rounded border border-card-border bg-pale-cream p-1 lg:gap-2 lg:rounded-lg lg:p-1.5"
                >
                    {[0, 25, 50, 75, 100].map((percent) => (
                        <button
                            key={percent}
                            type="button"
                            disabled={locked}
                            aria-checked={share === percent}
                            role="radio"
                            onClick={() =>
                                setData(
                                    'supplier_shipping_share_percent',
                                    percent,
                                )
                            }
                            className={cn(
                                'duration-state-change rounded py-1.5 font-body text-label-sm text-warm-brown tabular-nums transition-colors ease-state-change hover:bg-warm-cream lg:py-2 lg:text-label-lg',
                                share === percent &&
                                    'bg-harvest-amber text-on-harvest-amber hover:bg-harvest-amber',
                                locked && 'cursor-not-allowed opacity-60',
                            )}
                        >
                            {percent}%
                        </button>
                    ))}
                </div>

                <div className="flex flex-col gap-2 rounded-lg border border-card-border bg-pale-cream p-3 lg:gap-2.5 lg:p-4">
                    <div className="flex items-center justify-between font-body text-label-sm tabular-nums">
                        <span className="text-savings-green">
                            Supplier: {share}%
                        </span>
                        <span className="text-warm-brown">
                            Customer: {customerShare}%
                        </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-light-surface-container lg:h-3">
                        <div
                            className="h-full bg-savings-green"
                            style={{ width: `${share}%` }}
                        />
                        <div
                            className="h-full bg-harvest-amber"
                            style={{ width: `${customerShare}%` }}
                        />
                    </div>
                    <p className="font-body text-body-sm text-warm-brown">
                        Dengan {share}%, supplier{' '}
                        {sharePhrase[share] ?? 'bagian'} ongkir tiap pesanan,
                        sisanya dibayar customer.
                    </p>
                    {errors.supplier_shipping_share_percent ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {errors.supplier_shipping_share_percent}
                        </p>
                    ) : null}
                </div>
            </div>

            <div className="flex flex-col gap-2.5">
                <span className="font-body text-label-lg text-warm-brown">
                    Kurir
                </span>

                {couriers.length === 0 ? (
                    <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-card-border bg-pale-cream p-4">
                        <p className="font-body text-body-sm text-warm-brown">
                            Belum ada kurir tersedia. Tambahkan kurir di menu
                            Kurir Saya terlebih dahulu.
                        </p>
                        <Link
                            href={supplier.couriers.index.url()}
                            className="font-body text-label-sm text-amber-hover hover:underline"
                        >
                            Buka Kurir Saya
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-2.5">
                        {couriers.map((courier) => {
                            const checked = data.courier_ids.includes(
                                courier.id,
                            );
                            const isSupplierCourier =
                                courier.courier_type === 'SUPPLIER';

                            return (
                                <label
                                    key={courier.id}
                                    className={cn(
                                        'duration-state-change flex cursor-pointer items-start gap-2.5 rounded border p-3 transition-colors ease-state-change',
                                        checked
                                            ? 'border-harvest-amber bg-harvest-amber/10'
                                            : 'border-card-border bg-light-surface-container-lowest hover:bg-warm-cream',
                                        locked &&
                                            'cursor-not-allowed opacity-60',
                                    )}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        disabled={locked}
                                        onChange={() =>
                                            toggleCourier(courier.id)
                                        }
                                        className="mt-0.5 rounded-sm text-harvest-amber"
                                        aria-label={`Pilih kurir ${courier.courier_name}`}
                                    />
                                    <span className="flex min-w-0 flex-col">
                                        <span className="font-body text-label-lg text-warm-brown">
                                            {courier.courier_name}
                                        </span>
                                        <span
                                            className={cn(
                                                'font-body text-body-sm',
                                                isSupplierCourier
                                                    ? 'text-savings-green'
                                                    : 'text-light-on-surface-variant',
                                            )}
                                        >
                                            {isSupplierCourier
                                                ? 'Kurir Saya'
                                                : 'Kurir Platform'}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
                {errors.courier_ids ? (
                    <p className="font-body text-label-sm text-danger-red">
                        {errors.courier_ids}
                    </p>
                ) : null}
            </div>
        </section>
    );
}

export function StepReview({
    data,
    product,
    error,
}: {
    data: PoolFormData;
    product: ProductOption | null;
    error?: string;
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

            {error ? (
                <p
                    role="alert"
                    className="rounded border border-danger-red/30 bg-danger-red/5 p-3 font-body text-body-sm text-danger-red"
                >
                    {error}
                </p>
            ) : null}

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
