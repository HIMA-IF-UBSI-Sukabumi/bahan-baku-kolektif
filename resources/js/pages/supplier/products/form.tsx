import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Upload, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { SupplierLayout } from '../components/supplier-layout';
import type { ProductFormProps } from './types';
import { productImageUrl } from './utils';

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none lg:px-3.5';
const labelClass = 'font-body text-label-lg text-warm-brown';
const units = ['karung', 'kg', 'liter', 'pcs', 'dus'];
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageBytes = 10 * 1024 * 1024;

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p className="flex items-center gap-1 font-body text-label-sm text-danger-red">
            <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{message}</span>
        </p>
    );
}

export default function ProductForm({
    title,
    businessName,
    isEdit,
    product,
    categories,
}: ProductFormProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const [newImages, setNewImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [primaryIndex, setPrimaryIndex] = useState(0);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const form = useForm({
        name: product?.name ?? '',
        category_id: product?.category_id ?? '',
        unit: product?.unit ?? 'karung',
        retail_price: product?.retail_price ?? '',
        stock_quantity: product?.stock_quantity ?? 0,
        description: product?.description ?? '',
        is_active: product?.is_active ?? true,
        images: [] as File[],
    });

    useEffect(() => {
        const urls = newImages.map((file) => URL.createObjectURL(file));
        setPreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [newImages]);

    form.transform((data) => {
        const files = [...data.images];
        const primary = files.splice(primaryIndex, 1);

        if (primary.length > 0) {
            files.unshift(primary[0]);
        }

        return { ...data, images: files };
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (isEdit && product) {
            form.put(supplier.products.update.url(product.id));

            return;
        }

        form.post(supplier.products.store.url());
    };

    const availableUnits = units.includes(form.data.unit)
        ? units
        : [form.data.unit, ...units];

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                headerBack={{
                    href: supplier.products.index.url(),
                    label: 'Produk Saya',
                }}
            >
                <form
                    onSubmit={submit}
                    className="mx-auto flex w-full max-w-4xl flex-col gap-4 lg:gap-6"
                >
                    <section className="flex flex-col gap-3.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-5 lg:p-6">
                        <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                            Informasi Produk
                        </h2>

                        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2 lg:gap-4">
                            <div className="flex flex-col gap-1 lg:col-span-2 lg:gap-1.5">
                                <label
                                    htmlFor="product-name"
                                    className={labelClass}
                                >
                                    Nama Produk
                                </label>
                                <div className="relative flex items-center">
                                    <input
                                        id="product-name"
                                        type="text"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        className={cn(inputClass, 'pr-10')}
                                    />
                                    {form.data.name.length > 0 &&
                                    !form.errors.name ? (
                                        <CheckCircle
                                            className="absolute right-3 size-4 text-savings-green"
                                            aria-hidden="true"
                                        />
                                    ) : null}
                                </div>
                                <FieldError message={form.errors.name} />
                            </div>

                            <div className="flex flex-col gap-1 lg:gap-1.5">
                                <label
                                    htmlFor="product-category"
                                    className={labelClass}
                                >
                                    Kategori
                                </label>
                                <select
                                    id="product-category"
                                    value={form.data.category_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'category_id',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="">Pilih kategori</option>
                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.category_id} />
                            </div>

                            <div className="flex flex-col gap-1 lg:gap-1.5">
                                <label
                                    htmlFor="product-unit"
                                    className={labelClass}
                                >
                                    Satuan
                                </label>
                                <select
                                    id="product-unit"
                                    value={form.data.unit}
                                    onChange={(event) =>
                                        form.setData('unit', event.target.value)
                                    }
                                    className={inputClass}
                                >
                                    {availableUnits.map((unit) => (
                                        <option key={unit} value={unit}>
                                            {unit}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.unit} />
                            </div>

                            <div className="flex flex-col gap-1 lg:gap-1.5">
                                <label
                                    htmlFor="product-price"
                                    className={labelClass}
                                >
                                    Harga Retail (Rp)
                                </label>
                                <input
                                    id="product-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.data.retail_price}
                                    onChange={(event) =>
                                        form.setData(
                                            'retail_price',
                                            event.target.value,
                                        )
                                    }
                                    className={cn(
                                        inputClass,
                                        'tabular-nums',
                                        form.errors.retail_price &&
                                            'border-danger-red',
                                    )}
                                />
                                <FieldError
                                    message={form.errors.retail_price}
                                />
                            </div>

                            <div className="flex flex-col gap-1 lg:gap-1.5">
                                <label
                                    htmlFor="product-stock"
                                    className={labelClass}
                                >
                                    Stok
                                </label>
                                <input
                                    id="product-stock"
                                    type="number"
                                    min="0"
                                    value={form.data.stock_quantity}
                                    onChange={(event) =>
                                        form.setData(
                                            'stock_quantity',
                                            Number(event.target.value),
                                        )
                                    }
                                    className={cn(inputClass, 'tabular-nums')}
                                />
                                <FieldError
                                    message={form.errors.stock_quantity}
                                />
                            </div>

                            <div className="flex flex-col gap-1 lg:col-span-2 lg:gap-1.5">
                                <label
                                    htmlFor="product-description"
                                    className={labelClass}
                                >
                                    Deskripsi
                                </label>
                                <textarea
                                    id="product-description"
                                    rows={3}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    className={cn(inputClass, 'p-3')}
                                />
                                <FieldError message={form.errors.description} />
                            </div>
                        </div>
                    </section>

                    <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-4 lg:p-6">
                        <div className="flex flex-col gap-0.5">
                            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                                Foto Produk
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Foto pertama dipakai sebagai gambar utama.
                            </p>
                        </div>

                        <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-card-border bg-pale-cream px-3 py-3.5 text-center lg:gap-2 lg:p-5">
                            <Upload
                                className="size-5 text-harvest-amber lg:size-6 lg:text-warm-brown"
                                aria-hidden="true"
                            />
                            <span className="font-body text-label-lg text-warm-brown">
                                <span className="lg:hidden">
                                    Unggah foto produk
                                </span>
                                <span className="hidden lg:inline">
                                    Tarik &amp; lepas foto di sini, atau klik
                                    untuk unggah
                                </span>
                            </span>
                            <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(event) => {
                                    const picked = Array.from(
                                        event.target.files ?? [],
                                    );
                                    const wrongType = picked.filter(
                                        (file) =>
                                            !allowedImageTypes.includes(
                                                file.type,
                                            ),
                                    );
                                    const tooLarge = picked.filter(
                                        (file) => file.size > maxImageBytes,
                                    );
                                    const accepted = picked.filter(
                                        (file) =>
                                            allowedImageTypes.includes(
                                                file.type,
                                            ) && file.size <= maxImageBytes,
                                    );

                                    const messages: string[] = [];
                                    if (wrongType.length > 0) {
                                        messages.push(
                                            `${wrongType.length} file ditolak: hanya format JPG, PNG, atau WebP.`,
                                        );
                                    }
                                    if (tooLarge.length > 0) {
                                        messages.push(
                                            `${tooLarge.length} file ditolak: ukuran maksimal 10 MB per file.`,
                                        );
                                    }
                                    setUploadError(messages.join(' '));

                                    form.setData('images', accepted);
                                    setNewImages(accepted);
                                    setPrimaryIndex(0);
                                    event.target.value = '';
                                }}
                            />
                        </label>
                        <FieldError message={form.errors.images} />
                        {uploadError ? (
                            <p className="font-body text-label-sm text-danger-red">
                                {uploadError}
                            </p>
                        ) : null}

                        {(product?.images.length ?? 0) > 0 ||
                        previews.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-3 lg:gap-4">
                                {product?.images.map((image) => (
                                    <div
                                        key={image.id}
                                        className="flex flex-col gap-1.5 rounded border border-card-border bg-pale-cream p-2 lg:gap-2"
                                    >
                                        <img
                                            src={productImageUrl(
                                                image.image_path,
                                            )}
                                            alt="Foto produk"
                                            className="size-20 rounded object-cover lg:size-24"
                                        />
                                        <label className="inline-flex items-center gap-1 font-body text-label-sm text-warm-brown lg:gap-1.5">
                                            <input
                                                type="radio"
                                                name="primary-image"
                                                checked={image.is_primary}
                                                readOnly
                                                className="text-harvest-amber"
                                            />
                                            <span>Utama</span>
                                        </label>
                                    </div>
                                ))}

                                {previews.map((url, index) => (
                                    <div
                                        key={`${url}-${index}`}
                                        className="relative flex flex-col gap-1.5 rounded border border-card-border bg-pale-cream p-2 lg:gap-2"
                                    >
                                        <button
                                            type="button"
                                            aria-label="Hapus foto"
                                            onClick={() => {
                                                const files = newImages.filter(
                                                    (_, itemIndex) =>
                                                        itemIndex !== index,
                                                );

                                                form.setData('images', files);
                                                setNewImages(files);
                                                setPrimaryIndex(0);
                                            }}
                                            className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-warm-brown text-on-warm-brown"
                                        >
                                            <X
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                        <img
                                            src={url}
                                            alt={`Foto baru ${index + 1}`}
                                            className="size-20 rounded object-cover lg:size-24"
                                        />
                                        <label className="inline-flex items-center gap-1 font-body text-label-sm text-warm-brown lg:gap-1.5">
                                            <input
                                                type="radio"
                                                name="primary-image"
                                                checked={primaryIndex === index}
                                                onChange={() =>
                                                    setPrimaryIndex(index)
                                                }
                                                className="text-harvest-amber"
                                            />
                                            <span>Utama</span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        ) : null}
                    </section>

                    <section className="flex items-center justify-between gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-5">
                        <div className="flex flex-col">
                            <span className="font-headline text-title-md text-warm-brown">
                                Produk aktif
                            </span>
                            <span className="hidden font-body text-body-sm text-light-on-surface-variant lg:block">
                                Produk aktif dapat dipilih untuk membuat pool
                                baru.
                            </span>
                        </div>
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(event) =>
                                form.setData('is_active', event.target.checked)
                            }
                            aria-label="Produk aktif"
                            className="size-5 rounded-sm border-card-border text-harvest-amber"
                        />
                    </section>

                    <footer className="sticky bottom-0 -mx-4 mt-auto grid grid-cols-2 gap-2.5 border-t border-card-border bg-pale-cream p-4 lg:static lg:mx-0 lg:flex lg:items-center lg:justify-end lg:gap-3 lg:p-0">
                        <Link
                            href={supplier.products.index.url()}
                            className="rounded border border-card-border bg-light-surface-container-lowest px-4 py-3 text-center font-body text-label-lg text-warm-brown lg:px-5"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="duration-state-change inline-flex items-center justify-center rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover disabled:opacity-60"
                        >
                            Simpan Produk
                        </button>
                    </footer>
                </form>
            </SupplierLayout>
        </>
    );
}
