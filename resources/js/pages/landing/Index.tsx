import { Head } from '@inertiajs/react';
import type { Auth } from '@/types';
import { ActivePoolsSection } from './components/active-pools-section';
import { BenefitsSection } from './components/benefits-section';
import { CtaBanner } from './components/cta-banner';
import { HeroSection } from './components/hero-section';
import { HowItWorksSection } from './components/how-it-works-section';
import { LandingFooter } from './components/landing-footer';
import { LandingNavbar } from './components/landing-navbar';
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

    return (
        <>
            <Head title="Belanja Bahan Baku Bareng, Harga Jadi Lebih Hemat" />

            <div className="flex min-h-screen flex-col bg-warm-cream font-body text-warm-brown antialiased p-4 lg:p-0">
                <LandingNavbar
                    appName={appName}
                    isAuthenticated={isAuthenticated}
                />

                <main className="flex-1">
                    <HeroSection />
                    <StatsStrip summary={summary} />
                    <HowItWorksSection />
                    <ActivePoolsSection isAuthenticated={isAuthenticated} />
                    <BenefitsSection />
                    <SupplierSection isAuthenticated={isAuthenticated} />
                    <TestimonialsFaqSection />
                    <CtaBanner isAuthenticated={isAuthenticated} />
                </main>

                <LandingFooter appName={appName} />
            </div>
        </>
    );
}
