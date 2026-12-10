export type AccountTab = 'profil' | 'alamat';

export interface AccountProfile {
    fullName: string;
    phone: string | null;
    email: string;
    username: string;
    avatarUrl: string | null;
    joinedAt: string | null;
}

export interface AccountAddress {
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

export interface AccountPageProps {
    tab: AccountTab;
    profile: AccountProfile;
    addresses: AccountAddress[];
    notificationCount: number;
    [key: string]: unknown;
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
