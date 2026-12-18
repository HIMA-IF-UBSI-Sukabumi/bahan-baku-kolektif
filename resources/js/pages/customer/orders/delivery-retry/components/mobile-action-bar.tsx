import { Loader2 } from 'lucide-react';

interface MobileActionBarProps {
    processing: 'approve' | 'reject' | null;
    onApprove: () => void;
    onReject: () => void;
}

export function MobileActionBar({
    processing,
    onApprove,
    onReject,
}: MobileActionBarProps) {
    const busy = processing !== null;

    return (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-card-border bg-white/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(74,55,40,0.08)] backdrop-blur lg:hidden">
            <div className="mx-auto flex max-w-[560px] flex-col gap-2">
                <button
                    type="button"
                    onClick={onApprove}
                    disabled={busy}
                    className="bg-primary-green hover:bg-dark-green inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 font-body text-label-lg text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing === 'approve' && (
                        <Loader2
                            size={16}
                            className="animate-spin"
                            aria-hidden="true"
                        />
                    )}
                    Setuju Kirim Ulang
                </button>
                <button
                    type="button"
                    onClick={onReject}
                    disabled={busy}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-danger-red/40 bg-white px-4 py-3 font-body text-label-lg text-danger-red transition-colors hover:bg-light-error-container disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing === 'reject' && (
                        <Loader2
                            size={16}
                            className="animate-spin"
                            aria-hidden="true"
                        />
                    )}
                    Tolak dan Minta Refund
                </button>
                <p className="text-caption text-muted-brown text-center font-body">
                    Jika salah satu pihak menolak, refund diproses otomatis.
                </p>
            </div>
        </div>
    );
}
