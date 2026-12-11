import { Link } from '@inertiajs/react';
import { CircleAlert, CircleCheck, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { SupplierSummary } from '../types';

interface VerificationBannerProps {
    supplier: SupplierSummary;
}

export function VerificationBanner({
    supplier: data,
}: VerificationBannerProps) {
    const isPending = data.verificationStatus === 'PENDING';
    const isRejected = data.verificationStatus === 'REJECTED';

    if (data.verificationStatus === 'VERIFIED') {
        return (
            <div className="flex items-start gap-3 rounded-xl border border-card-border bg-savings-bg p-4 text-savings-green sm:items-center">
                <CircleCheck
                    className="mt-0.5 size-5 shrink-0 sm:mt-0"
                    aria-hidden="true"
                />
                <p className="font-body text-body-sm">
                    Akun supplier terverifikasi. Semua fitur pembukaan pool
                    sudah aktif.
                </p>
            </div>
        );
    }

    const Icon = isRejected ? ShieldAlert : CircleAlert;

    return (
        <div
            className={cn(
                'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
                isRejected
                    ? 'border-danger-red/30 bg-light-error-container text-danger-red'
                    : 'border-card-border bg-light-primary-container text-warm-brown',
            )}
            role="status"
        >
            <div className="flex items-start gap-3">
                <Icon
                    className="mt-0.5 size-5 shrink-0 sm:mt-0"
                    aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                    <p className="font-body text-body-sm">
                        {isRejected
                            ? data.rejectionReason
                                ? `Verifikasi ditolak: ${data.rejectionReason}`
                                : 'Verifikasi ditolak. Perbarui data usaha Anda.'
                            : 'Akun sedang diverifikasi. Kamu bisa membuat draft produk dan pool, tetapi pool belum bisa dibuka.'}
                    </p>
                    {isRejected ? (
                        <p className="font-body text-label-sm opacity-80">
                            Perbarui data usaha untuk mengajukan verifikasi
                            ulang.
                        </p>
                    ) : null}
                </div>
            </div>

            <Link
                href={supplier.profile.show.url()}
                className="duration-state-change inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md border border-current px-4 py-2 font-body text-label-lg transition-colors ease-state-change hover:bg-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:w-auto"
            >
                Perbarui Data
            </Link>
        </div>
    );
}
