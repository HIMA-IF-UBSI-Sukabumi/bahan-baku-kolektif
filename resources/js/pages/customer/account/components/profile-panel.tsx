import { Camera, Lock } from 'lucide-react';
import type { AccountProfile } from '../types';

interface ProfilePanelProps {
    profile: AccountProfile;
}

function formatJoinedAt(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return new Intl.DateTimeFormat('id-ID', {
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

const readOnlyInputClass =
    'w-full rounded border border-card-border bg-pale-cream px-3 py-2.5 font-body text-body-md text-light-on-surface-variant';

export function ProfilePanel({ profile }: ProfilePanelProps) {
    const joinedAt = formatJoinedAt(profile.joinedAt);

    return (
        <div className="flex flex-col gap-4 sm:gap-6">
            <section className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-card-border pb-5">
                    <div className="flex items-center gap-4">
                        {profile.avatarUrl ? (
                            <img
                                src={profile.avatarUrl}
                                alt={profile.fullName}
                                className="size-16 shrink-0 rounded-full border-2 border-card-border object-cover sm:size-20"
                            />
                        ) : (
                            <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-card-border bg-light-primary-container font-headline text-title-lg text-warm-brown sm:size-20">
                                {getInitials(profile.fullName)}
                            </span>
                        )}

                        <div className="flex flex-col gap-1">
                            <h2 className="font-headline text-title-md text-warm-brown sm:text-title-lg">
                                {profile.fullName}
                            </h2>
                            {joinedAt ? (
                                <p className="font-body text-body-sm text-light-on-surface-variant">
                                    Bergabung sejak {joinedAt}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    <button
                        type="button"
                        className="inline-flex cursor-pointer items-center gap-2 rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream"
                    >
                        <Camera className="size-4" aria-hidden="true" />
                        <span>Ganti Foto</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className="font-body text-label-lg text-warm-brown">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            value={profile.fullName}
                            readOnly
                            className={readOnlyInputClass}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="font-body text-label-lg text-warm-brown">
                            Nomor Telepon
                        </label>
                        <input
                            type="tel"
                            value={profile.phone ?? ''}
                            readOnly
                            className={`${readOnlyInputClass} tabular-nums`}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="font-body text-label-lg text-warm-brown">
                            Email
                        </label>
                        <div className="relative flex items-center">
                            <input
                                type="email"
                                value={profile.email}
                                readOnly
                                className={`${readOnlyInputClass} pr-10`}
                            />
                            <Lock
                                className="absolute right-3 size-4 text-light-on-surface-variant"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Email akun tidak dapat diubah di sini
                        </p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="font-body text-label-lg text-warm-brown">
                            Username
                        </label>
                        <input
                            type="text"
                            value={profile.username}
                            readOnly
                            className={readOnlyInputClass}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}
