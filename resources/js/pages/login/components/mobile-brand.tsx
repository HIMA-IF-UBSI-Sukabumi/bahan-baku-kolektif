import { BasketIcon } from '@/components/icons';

export function MobileBrand() {
    return (
        <div className="flex items-center gap-2.5 text-warm-brown lg:hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-pale-cream border border-card-border text-harvest-amber">
                <BasketIcon className="text-title-lg" />
            </span>
            <span className="font-headline text-title-lg text-warm-brown">
                BahanBakuKolektif
            </span>
        </div>
    );
}
