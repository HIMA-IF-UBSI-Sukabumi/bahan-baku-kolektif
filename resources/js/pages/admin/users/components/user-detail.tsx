import { Badge } from '@/components/badge';
import type { UserDetailValue, UserRow } from '../types';
import { formatRegisteredAt, roleLabels } from '../utils';
import { RoleBadge } from './role-badge';
import { UserAvatar } from './user-avatar';

interface UserDetailProps {
    user: UserRow | null;
}

const verificationLabels: Record<string, string> = {
    PENDING: 'Menunggu verifikasi',
    VERIFIED: 'Terverifikasi',
    REJECTED: 'Ditolak',
};

const verificationTones: Record<string, 'warning' | 'positive' | 'negative'> = {
    PENDING: 'warning',
    VERIFIED: 'positive',
    REJECTED: 'negative',
};

function displayValue(value: UserDetailValue): string {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    return String(value);
}

interface DetailRowProps {
    label: string;
    value: UserDetailValue;
}

function DetailRow({ label, value }: DetailRowProps) {
    return (
        <div className="flex flex-col gap-0.5">
            <dt className="font-body text-label-sm text-medium-brown">
                {label}
            </dt>
            <dd className="font-body text-body-sm break-words text-warm-brown">
                {displayValue(value)}
            </dd>
        </div>
    );
}

export function UserDetail({ user }: UserDetailProps) {
    if (!user) {
        return (
            <aside
                aria-label="Detail Pengguna"
                className="rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm"
            >
                <p className="font-body text-body-sm text-medium-brown">
                    Pilih pengguna untuk melihat detailnya.
                </p>
            </aside>
        );
    }

    const verificationStatus = user.detail.verification_status;

    return (
        <aside
            aria-label="Detail Pengguna"
            className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm"
        >
            <div className="flex items-center gap-3 border-b border-card-border pb-3">
                <UserAvatar
                    name={user.name}
                    avatarUrl={user.avatarUrl}
                    size="lg"
                />
                <div className="flex min-w-0 flex-col">
                    <h2 className="font-headline text-title-md text-warm-brown">
                        {user.name}
                    </h2>
                    <span className="font-body text-body-sm text-medium-brown">
                        @{user.username} • {roleLabels[user.role as keyof typeof roleLabels] ?? user.role}
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <RoleBadge role={user.role} />
                <span className="font-body text-label-sm text-medium-brown">
                    Daftar {formatRegisteredAt(user.registeredAt)}
                </span>
            </div>

            {user.role === 'CUSTOMER' ? (
                <>
                    <div className="flex flex-col gap-2">
                        <h3 className="font-body text-label-sm text-warm-brown">
                            Profil Customer
                        </h3>
                        <dl className="flex flex-col gap-2">
                            <DetailRow
                                label="Nama lengkap"
                                value={user.detail.full_name ?? null}
                            />
                            <DetailRow
                                label="Telepon"
                                value={user.detail.phone ?? null}
                            />
                        </dl>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-card-border pt-3">
                        <h3 className="font-body text-label-sm text-warm-brown">
                            Aktivitas
                        </h3>
                        <dl className="flex flex-col gap-2">
                            <DetailRow
                                label="Jumlah alamat"
                                value={user.detail.address_count ?? 0}
                            />
                            <DetailRow
                                label="Pool diikuti"
                                value={user.detail.joined_pool_count ?? 0}
                            />
                        </dl>
                    </div>
                </>
            ) : null}

            {user.role === 'SUPPLIER' ? (
                <>
                    <div className="flex flex-col gap-2">
                        <h3 className="font-body text-label-sm text-warm-brown">
                            Profil Supplier
                        </h3>
                        <dl className="flex flex-col gap-2">
                            <DetailRow
                                label="Nama usaha"
                                value={user.detail.business_name ?? null}
                            />
                            <DetailRow
                                label="Nama kontak"
                                value={user.detail.contact_name ?? null}
                            />
                            <DetailRow
                                label="Email usaha"
                                value={user.detail.business_email ?? null}
                            />
                            <DetailRow
                                label="Telepon"
                                value={user.detail.phone ?? null}
                            />
                            <DetailRow
                                label="Alamat"
                                value={user.detail.address ?? null}
                            />
                        </dl>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-card-border pt-3">
                        <h3 className="font-body text-label-sm text-warm-brown">
                            Verifikasi
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                            {typeof verificationStatus === 'string' ? (
                                <Badge
                                    tone={
                                        verificationTones[verificationStatus] ??
                                        'warning'
                                    }
                                >
                                    {verificationLabels[verificationStatus] ??
                                        verificationStatus}
                                </Badge>
                            ) : (
                                <Badge tone="neutral">Belum ada profil</Badge>
                            )}
                        </div>
                        <dl className="flex flex-col gap-2">
                            <DetailRow
                                label="Jumlah produk"
                                value={user.detail.product_count ?? 0}
                            />
                        </dl>
                    </div>
                </>
            ) : null}

            {user.role === 'ADMIN' ? (
                <p className="font-body text-body-sm text-medium-brown">
                    Akun admin tidak memiliki profil tambahan.
                </p>
            ) : null}
        </aside>
    );
}
