export interface PlatformCourier {
    id: string;
    courierName: string;
    courierCode: string | null;
    description: string | null;
}

export interface SupplierCourier {
    id: string;
    courierName: string;
    courierCode: string | null;
    logoUrl: string | null;
    description: string | null;
    isActive: boolean;
    activeDeliveryCount: number;
    canDelete: boolean;
}

export interface CouriersIndexProps {
    title: string;
    businessName: string;
    platformCouriers: PlatformCourier[];
    couriers: SupplierCourier[];
}
