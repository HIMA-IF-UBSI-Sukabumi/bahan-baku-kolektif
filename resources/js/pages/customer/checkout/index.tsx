import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AddressFormModal } from '@/components/address-form-modal';
import { CustomerLayout } from '@/components/customer-layout';
import { show as poolShow } from '@/routes/customer/pools';
import { store as checkoutStore } from '@/routes/customer/pools/checkout';
import { CheckoutAddressSection } from './components/checkout-address-section';
import { CheckoutCourierCard } from './components/checkout-courier-card';
import { CheckoutMobileBar } from './components/checkout-mobile-bar';
import { CheckoutPoolCard } from './components/checkout-pool-card';
import { CheckoutQuantityCard } from './components/checkout-quantity-card';
import { CheckoutSteps } from './components/checkout-steps';
import { CheckoutSummary } from './components/checkout-summary';
import type { CheckoutProps } from './types';

export default function Checkout({
    pool,
    addresses,
    courier,
    selectedAddressId: initialSelectedAddressId,
    initialQuantity,
    notificationCount,
}: CheckoutProps) {
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
        initialSelectedAddressId,
    );
    const [addressModalOpen, setAddressModalOpen] = useState(false);

    const form = useForm({
        quantity: initialQuantity,
        customer_address_id: initialSelectedAddressId ?? '',
    });

    useEffect(() => {
        if (
            initialSelectedAddressId &&
            initialSelectedAddressId !== form.data.customer_address_id
        ) {
            setSelectedAddressId(initialSelectedAddressId);
            form.setData('customer_address_id', initialSelectedAddressId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialSelectedAddressId]);

    const selectedAddress =
        addresses.find((address) => address.id === selectedAddressId) ?? null;

    const quantity = form.data.quantity;
    const quantityError = ((): string | null => {
        if (quantity < 1) {
            return 'Jumlah minimal 1.';
        }

        if (pool.remainingQuantity <= 0) {
            return 'Kuota pool sudah habis.';
        }

        if (quantity > pool.remainingQuantity) {
            return `Kuota tersisa ${pool.remainingQuantity} ${pool.unit}. Kurangi jumlah pesananmu.`;
        }

        return null;
    })();

    const canSubmit =
        selectedAddress !== null &&
        quantityError === null &&
        form.data.customer_address_id !== '' &&
        !form.processing;

    const setQuantity = (next: number): void => {
        form.setData('quantity', Number.isNaN(next) ? 1 : next);
    };

    const selectAddress = (addressId: string): void => {
        setSelectedAddressId(addressId);
        form.setData('customer_address_id', addressId);
    };

    const submit = (): void => {
        if (!canSubmit) {
            return;
        }

        form.post(checkoutStore.url({ pool: pool.id }), {
            preserveScroll: true,
        });
    };

    const shippingCost = selectedAddress?.shippingCost ?? 0;

    return (
        <>
            <Head title="Checkout Gabung Pool" />

            <CustomerLayout notificationCount={notificationCount}>
                <div className="flex flex-col gap-4 pb-28 sm:gap-6 lg:pb-0">
                    <Link
                        href={poolShow.url({ pool: pool.id })}
                        className="inline-flex w-fit items-center gap-2 rounded-sm font-body text-label-lg text-warm-brown underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        <span>Kembali ke Detail Pool</span>
                    </Link>

                    <section className="flex flex-col gap-3">
                        <h1 className="font-headline text-headline-lg-mobile text-balance text-warm-brown sm:text-headline-lg">
                            Checkout Gabung Pool
                        </h1>
                        <CheckoutSteps currentStep={1} />
                    </section>

                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                        <div className="flex flex-col gap-4 sm:gap-6 lg:col-span-7">
                            <CheckoutPoolCard pool={pool} />

                            <CheckoutQuantityCard
                                value={quantity}
                                max={pool.remainingQuantity}
                                unit={pool.unit}
                                onChange={setQuantity}
                                error={
                                    form.errors.quantity ??
                                    quantityError ??
                                    undefined
                                }
                            />

                            <CheckoutAddressSection
                                addresses={addresses}
                                selectedAddressId={selectedAddressId}
                                onSelect={selectAddress}
                                onAddAddress={() => setAddressModalOpen(true)}
                            />

                            <CheckoutCourierCard
                                courier={courier}
                                shippingCost={
                                    selectedAddress === null
                                        ? null
                                        : shippingCost
                                }
                            />
                        </div>

                        <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
                            <CheckoutSummary
                                quantity={quantity}
                                unitPrice={pool.poolPrice}
                                unit={pool.unit}
                                shippingCost={shippingCost}
                                supplierSharePercent={
                                    pool.supplierShippingSharePercent
                                }
                                canSubmit={canSubmit}
                                processing={form.processing}
                                onSubmit={submit}
                                className="lg:sticky lg:top-24"
                            />
                        </aside>
                    </div>
                </div>

                <CheckoutMobileBar
                    quantity={quantity}
                    unitPrice={pool.poolPrice}
                    unit={pool.unit}
                    shippingCost={shippingCost}
                    supplierSharePercent={pool.supplierShippingSharePercent}
                    canSubmit={canSubmit}
                    processing={form.processing}
                    onSubmit={submit}
                />

                <AddressFormModal
                    key={addressModalOpen ? 'open' : 'closed'}
                    open={addressModalOpen}
                    mode="create"
                    address={null}
                    onClose={() => setAddressModalOpen(false)}
                />
            </CustomerLayout>
        </>
    );
}
