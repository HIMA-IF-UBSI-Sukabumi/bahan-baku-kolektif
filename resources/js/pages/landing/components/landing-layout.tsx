import type { ReactNode } from 'react';
import { LandingFooter } from './landing-footer';
import { LandingNavbar } from './landing-navbar';

interface LandingLayoutProps {
    appName: string;
    isAuthenticated: boolean;
    authenticatedHref: string;
    authenticatedLabel: string;
    children: ReactNode;
}

export function LandingLayout({
    appName,
    isAuthenticated,
    authenticatedHref,
    authenticatedLabel,
    children,
}: LandingLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-warm-cream font-body text-warm-brown antialiased">
            <LandingNavbar
                appName={appName}
                isAuthenticated={isAuthenticated}
                authenticatedHref={authenticatedHref}
                authenticatedLabel={authenticatedLabel}
            />

            <main className="flex-1">{children}</main>

            <LandingFooter appName={appName} />
        </div>
    );
}
