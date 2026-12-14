import { Link } from '@inertiajs/react';
import { CircleCheck, Clock3, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { SupplierSummary } from '../types';

interface VerificationBannerProps {
    supplier: SupplierSummary;
}

export function VerificationBanner({
    supplier: data,
}: VerificationBannerProps) {
    if (data.verificationStatus === 'VERIFIED') {
        return (
            <section
                role="status"
                className="flex items-center gap-3 rounded-lg border border-amber-gold bg-pale-cream p-3.5 text-on-amber-gold lg:p-4"
            >
                <span className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-light-secondary-container text-on-amber-gold lg:flex">
                    <CircleCheck className="size-4" aria-hidden="true" />
                </span>
                <CircleCheck
                    className="size-4 shrink-0 lg:hidden"
                    aria-hidden="true"
                />
                <p className="font-body text-body-sm text-pretty text-warm-brown lg:text-body-md">
                    Akun supplier terverifikasi. Semua fitur pembukaan pool
                    sudah aktif.
                </p>
            </section>
        );
    }

    const isRejected = data.verificationStatus === 'REJECTED';
    const Icon = isRejected ? ShieldAlert : Clock3;

    return (
        <section
            role="status"
            className={cn(
                'flex items-start gap-2.5 rounded-lg border p-3.5 lg:items-center lg:gap-3 lg:p-4',
                isRejected
                    ? 'border-danger-red/30 bg-light-error-container text-danger-red'
                    : 'border-amber-gold bg-pale-cream text-on-amber-gold',
            )}
        >
            <span
                className={cn(
                    'hidden size-9 shrink-0 items-center justify-center rounded-full lg:flex',
                    isRejected
                        ? 'bg-danger-red text-light-on-error'
                        : 'bg-light-secondary-container text-on-amber-gold',
                )}
            >
                <Icon className="size-4" aria-hidden="true" />
            </span>
            <Icon className="size-4 shrink-0 lg:hidden" aria-hidden="true" />

            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p
                    className={cn(
                        'font-body text-body-sm text-pretty lg:text-body-md',
                        isRejected ? 'text-danger-red' : 'text-warm-brown',
                    )}
                >
                    {isRejected
                        ? data.rejectionReason
                            ? `Verifikasi ditolak: ${data.rejectionReason}`
                            : 'Verifikasi ditolak. Perbarui data usaha Anda.'
                        : 'Akun sedang diverifikasi. Kamu bisa membuat draft produk dan pool, tetapi pool belum bisa dibuka.'}
                </p>
                {isRejected ? (
                    <Link
                        href={supplier.profile.show.url()}
                        className="inline-flex w-fit items-center justify-center rounded border border-current px-3 py-1.5 font-body text-label-sm hover:bg-white/40"
                    >
                        Perbarui Data
                    </Link>
                ) : null}
            </div>
        </section>
    );
}
