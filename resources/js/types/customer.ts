export interface CustomerAddress {
    id: string;
    label: string;
    contactName: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    postalCode: string | null;
    fullAddress: string;
    note: string | null;
    isDefault: boolean;
}

export interface AddressFormValues {
    label: string;
    contact_name: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    postal_code: string;
    full_address: string;
    note: string;
    is_default: boolean;
    [key: string]: string | boolean;
}
