import type { CustomerAddress } from '@/types/customer';

export interface CheckoutAddress extends CustomerAddress {
    shippingCost: number;
}

export interface CheckoutPool {
    id: string;
    title: string;
    unit: string;
    poolPrice: number;
    supplierName: string;
    supplierVerified: boolean;
    imageUrl: string | null;
    supplierShippingSharePercent: number;
    remainingQuantity: number;
}

export interface CheckoutCourier {
    name: string;
    description: string;
    estimate: string;
}

export interface CheckoutProps {
    pool: CheckoutPool;
    addresses: CheckoutAddress[];
    courier: CheckoutCourier;
    selectedAddressId: string | null;
    initialQuantity: number;
    notificationCount: number;
    [key: string]: unknown;
}
