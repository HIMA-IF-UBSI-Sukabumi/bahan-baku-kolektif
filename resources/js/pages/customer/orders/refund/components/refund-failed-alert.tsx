import { AlertTriangle } from 'lucide-react';

export function RefundFailedAlert() {
    return (
        <div
            role="alert"
            className="flex flex-wrap items-start gap-3 rounded-xl border border-danger-red/20 bg-light-error-container p-4 sm:p-5"
        >
            <AlertTriangle
                className="mt-0.5 size-5 shrink-0 text-danger-red"
                aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
                <p className="font-body text-body-sm text-danger-red">
                    Refund gagal diproses. Tim kami akan mencoba kembali.
                </p>
            </div>
            {/* TODO: [CUSTOMER-7] wire help channel when available */}
            <button
                type="button"
                disabled
                title="Kanal bantuan belum tersedia"
                className="inline-flex cursor-not-allowed items-center justify-center rounded border border-danger-red/30 bg-white px-4 py-2 font-body text-label-lg text-danger-red opacity-70"
            >
                Hubungi Bantuan
            </button>
        </div>
    );
}
