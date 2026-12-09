import type { ReactNode } from 'react';
import { BrandPanel } from './brand-panel';
import { MobileBrand } from './mobile-brand';

interface RegisterLayoutProps {
    isSupplier: boolean;
    children: ReactNode;
}

export function RegisterLayout({ isSupplier, children }: RegisterLayoutProps) {
    return (
        <main className="grid min-h-screen grid-cols-1 bg-warm-cream font-body text-warm-brown antialiased lg:grid-cols-2">
            <BrandPanel isSupplier={isSupplier} />

            <section className="flex flex-col items-center justify-center gap-6 bg-warm-cream p-4 lg:p-10">
                <MobileBrand />
                {children}
            </section>
        </main>
    );
}
