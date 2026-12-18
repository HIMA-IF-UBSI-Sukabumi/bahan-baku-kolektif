import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { index as poolsIndex } from '@/routes/customer/pools';
import supplier from '@/routes/supplier';
import type { PoolCardItem } from '@/pages/customer/pools/types';
import type { Auth } from '@/types';
import { ActivePoolsSection } from './components/active-pools-section';
import { BenefitsSection } from './components/benefits-section';
import { CtaBanner } from './components/cta-banner';
import { HeroSection } from './components/hero-section';
import { HowItWorksSection } from './components/how-it-works-section';
import { LandingLayout } from './components/landing-layout';
import { StatsStrip, type LandingSummary } from './components/stats-strip';
import { SupplierSection } from './components/supplier-section';
import { TestimonialsFaqSection } from './components/testimonials-faq-section';

interface LandingProps {
    appName: string;
    summary: LandingSummary;
    activePools: PoolCardItem[];
    auth?: Auth;
}

export default function Landing({
    appName,
    summary,
    activePools,
    auth,
}: LandingProps) {
    const isAuthenticated = Boolean(auth?.user);
    const role = auth?.user?.role;
    const authenticatedHref =
        role === 'CUSTOMER'
            ? poolsIndex.url()
            : role === 'SUPPLIER'
              ? supplier.dashboard.url()
              : dashboard.url();
    const authenticatedLabel =
        role === 'CUSTOMER' ? 'Jelajah Pool' : 'Dashboard';

    return (
        <>
            <Head title="Belanja Bahan Baku Bareng, Harga Jadi Lebih Hemat" />

            <LandingLayout
                appName='BahanBakuKolektif'
                isAuthenticated={isAuthenticated}

                authenticatedHref={authenticatedHref}
                authenticatedLabel={authenticatedLabel}
            >
                <HeroSection />
                <StatsStrip summary={summary} />
                <HowItWorksSection />
                <ActivePoolsSection
                    activePools={activePools}
                    isAuthenticated={isAuthenticated}
                    authenticatedHref={authenticatedHref}
                />
                <BenefitsSection />
                <SupplierSection
                    isAuthenticated={isAuthenticated}

                    authenticatedHref={authenticatedHref}
                />
                <TestimonialsFaqSection />
                <CtaBanner
                    isAuthenticated={isAuthenticated}

                    authenticatedHref={authenticatedHref}
                />
            </LandingLayout>
        </>
    );
}
