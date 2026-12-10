import { MapPin, Plus } from 'lucide-react';

interface AccountEmptyStateProps {
    onAdd?: () => void;
}

export function AccountEmptyState({ onAdd }: AccountEmptyStateProps) {
    return (
        <article className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm">
            <span className="flex size-20 items-center justify-center rounded-lg border border-card-border bg-pale-cream text-amber-hover">
                <MapPin className="size-9" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
                <p className="font-headline text-title-md text-warm-brown">
                    Belum ada alamat
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tambahkan alamat pengiriman agar checkout lebih cepat.
                </p>
            </div>
            <button
                type="button"
                onClick={onAdd}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover"
            >
                <Plus className="size-4" aria-hidden="true" />
                <span>Tambah Alamat Pertama</span>
            </button>
        </article>
    );
}
