import { Head } from '@inertiajs/react';
import { getDashboardHref } from '@/config/dashboard-navigation';
import { dashboard } from '@/routes';
import { index as poolsIndex } from '@/routes/customer/pools';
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
    auth?: Auth;
}

export default function Landing({ appName, summary, auth }: LandingProps) {
    const isAuthenticated = Boolean(auth?.user);
    const dashboardHref = getDashboardHref(auth?.user?.role);
    const authenticatedHref =
        auth?.user?.role === 'CUSTOMER' ? poolsIndex.url() : dashboard.url();
    const authenticatedLabel =
        auth?.user?.role === 'CUSTOMER' ? 'Jelajah Pool' : 'Dashboard';

    return (
        <>
            <Head title="Belanja Bahan Baku Bareng, Harga Jadi Lebih Hemat" />

            <LandingLayout
                appName={appName}
                isAuthenticated={isAuthenticated}
                dashboardHref={dashboardHref}
                authenticatedHref={authenticatedHref}
                authenticatedLabel={authenticatedLabel}
            >
                <HeroSection />
                <StatsStrip summary={summary} />
                <HowItWorksSection />
                <ActivePoolsSection
                    isAuthenticated={isAuthenticated}
                    dashboardHref={dashboardHref}
                    authenticatedHref={authenticatedHref}
                />
                <BenefitsSection />
                <SupplierSection
                    isAuthenticated={isAuthenticated}
                    dashboardHref={dashboardHref}
                    authenticatedHref={authenticatedHref}
                />
                <TestimonialsFaqSection />
                <CtaBanner
                    isAuthenticated={isAuthenticated}
                    dashboardHref={dashboardHref}
                    authenticatedHref={authenticatedHref}
                />
            </LandingLayout>
        </>
    );
}
