import type { ReactNode } from 'react';
import { BrandPanel } from './brand-panel';
import { MobileBrand } from './mobile-brand';

interface LoginLayoutProps {
    children: ReactNode;
}

export function LoginLayout({ children }: LoginLayoutProps) {
    return (
        <main className="grid min-h-screen grid-cols-1 bg-warm-cream font-body text-warm-brown antialiased lg:grid-cols-2">
            <BrandPanel />

            <section className="flex flex-col items-center justify-center gap-6 bg-warm-cream p-4 lg:p-12">
                <MobileBrand />
                {children}
            </section>
        </main>
    );
}
