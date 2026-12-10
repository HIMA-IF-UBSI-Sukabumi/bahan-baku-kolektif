import type { UserRow } from '../types';
import { RoleBadge } from './role-badge';
import { UserAvatar } from './user-avatar';

interface UserCardsProps {
    users: UserRow[];
    onSelect: (user: UserRow) => void;
}

export function UserCards({ users, onSelect }: UserCardsProps) {
    return (
        <div className="flex flex-col gap-3">
            {users.map((user) => (
                <article
                    key={user.id}
                    className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm"
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <UserAvatar
                                name={user.name}
                                avatarUrl={user.avatarUrl}
                                size="md"
                            />
                            <div className="flex min-w-0 flex-col">
                                <h2 className="font-headline text-title-md text-warm-brown">
                                    {user.name}
                                </h2>
                                <span className="truncate font-body text-body-sm text-medium-brown">
                                    @{user.username} • {user.email}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-card-border pt-2">
                        <RoleBadge role={user.role} />
                        <button
                            type="button"
                            onClick={() => onSelect(user)}
                            className="cursor-pointer rounded bg-harvest-amber px-3.5 py-1.5 font-body text-label-sm text-on-harvest-amber transition-colors hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-amber-hover"
                        >
                            Lihat
                        </button>
                    </div>
                </article>
            ))}
        </div>
    );
}
