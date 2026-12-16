export type SupplierAccountTab = 'profil' | 'business';

export interface SupplierProfile {
    fullName: string;
    email: string;
    username: string;
    avatarUrl: string | null;
    joinedAt: string | null;
}

export interface SupplierBusinessProfile {
    businessName: string;
    contactName: string;
    businessEmail: string | null;
    phone: string | null;
    address: string | null;
    profileImageUrl: string | null;
    bannerImageUrl: string | null;
    verificationStatus: string;
}

export interface SupplierAccountPageProps {
    title: string;
    businessName: string;
    tab: SupplierAccountTab;
    profile: SupplierProfile;
    businessProfile: SupplierBusinessProfile;
    notificationCount: number;
}
