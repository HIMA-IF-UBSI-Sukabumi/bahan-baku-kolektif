import { LoaderCircle } from 'lucide-react';

export function LoadingState() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest px-4 py-8 font-body text-body-sm text-medium-brown"
        >
            <LoaderCircle
                className="animate-spin"
                size={18}
                aria-hidden="true"
            />
            <span>Memuat data supplier...</span>
        </div>
    );
}
