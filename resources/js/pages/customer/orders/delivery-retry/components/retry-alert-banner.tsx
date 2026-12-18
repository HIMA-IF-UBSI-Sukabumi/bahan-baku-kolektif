import { TriangleAlert } from 'lucide-react';

interface RetryAlertBannerProps {
    reason: string;
    attemptNumber: number;
}

export function RetryAlertBanner({
    reason,
    attemptNumber,
}: RetryAlertBannerProps) {
    return (
        <div
            role="alert"
            className="rounded-xl border border-danger-red/20 bg-light-error-container px-4 py-4 sm:px-5"
        >
            <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-danger-red/10 text-danger-red">
                    <TriangleAlert size={18} aria-hidden="true" />
                </span>
                <div>
                    <p className="font-heading text-title-sm text-danger-red">
                        Pengiriman gagal (Percobaan {attemptNumber})
                    </p>
                    <p className="mt-1 font-body text-body-sm text-warm-brown">
                        Paket tidak berhasil diterima pada percobaan ini.
                    </p>
                    <p className="mt-2 font-body text-body-sm text-medium-brown">
                        <span className="font-semibold text-warm-brown">
                            Alasan dari kurir:
                        </span>{' '}
                        {reason}
                    </p>
                </div>
            </div>
        </div>
    );
}
