import type { SupplierProfile } from '../types';
import { ProfileForm } from './profile-form';
import { ProfilePhotoUpload } from './profile-photo-upload';

interface ProfilePanelProps {
    profile: SupplierProfile;
}

function formatJoinedAt(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return `Bergabung sejak ${new Intl.DateTimeFormat('id-ID', {
        month: 'short',
        year: 'numeric',
    }).format(date)}`;
}

export function ProfilePanel({ profile }: ProfilePanelProps) {
    return (
        <section className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-6">
            <ProfilePhotoUpload
                avatarUrl={profile.avatarUrl}
                name={profile.fullName}
                joinedLabel={formatJoinedAt(profile.joinedAt)}
            />
            <ProfileForm profile={profile} />
        </section>
    );
}
