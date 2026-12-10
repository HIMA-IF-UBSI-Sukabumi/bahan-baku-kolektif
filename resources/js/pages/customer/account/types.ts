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
