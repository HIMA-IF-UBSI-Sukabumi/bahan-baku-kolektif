import type { CustomerAddress } from '@/types/customer';

export type AccountTab = 'profil' | 'alamat';

export interface AccountProfile {
    fullName: string;
    phone: string | null;
    email: string;
    username: string;
    avatarUrl: string | null;
    joinedAt: string | null;
}

export type AccountAddress = CustomerAddress;
export type { AddressFormValues } from '@/types/customer';

export interface AccountPageProps {
    tab: AccountTab;
    profile: AccountProfile;
    addresses: AccountAddress[];
    notificationCount: number;
    [key: string]: unknown;
}
