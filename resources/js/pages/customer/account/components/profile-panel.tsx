import { AvatarUpload } from './avatar-upload';
import { ProfileForm } from './profile-form';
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

    return `Bergabung sejak ${new Intl.DateTimeFormat('id-ID', {
        month: 'short',
        year: 'numeric',
    }).format(date)}`;
}

export function ProfilePanel({ profile }: ProfilePanelProps) {
    return (
        <section className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-6">
            <AvatarUpload
                avatarUrl={profile.avatarUrl}
                name={profile.fullName}
                joinedLabel={formatJoinedAt(profile.joinedAt)}
            />

            <ProfileForm profile={profile} />
        </section>
    );
}
