import type { SupplierBusinessProfile } from '../types';
import { BusinessBannerUpload } from './business-banner-upload';
import { BusinessForm } from './business-form';

interface BusinessProfilePanelProps {
    business: SupplierBusinessProfile;
}

export function BusinessProfilePanel({ business }: BusinessProfilePanelProps) {
    return (
        <section className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-6">
            <BusinessBannerUpload
                bannerUrl={business.bannerImageUrl}
                businessName={business.businessName}
            />
            <BusinessForm business={business} />
        </section>
    );
}
