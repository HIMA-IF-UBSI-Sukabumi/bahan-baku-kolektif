import { cn } from '@/lib/utils';
import type { UserRow } from '../types';
import { formatRegisteredAt } from '../utils';
import { RoleBadge } from './role-badge';
import { UserAvatar } from './user-avatar';

interface UserTableProps {
    users: UserRow[];
    selectedUserId: string | null;
    onSelect: (user: UserRow) => void;
}

export function UserTable({ users, selectedUserId, onSelect }: UserTableProps) {
    return (
        <div className="overflow-x-auto rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-card-border bg-pale-cream">
                        <th
                            scope="col"
                            className="px-3 py-3 font-body text-label-sm text-warm-brown"
                        >
                            Pengguna
                        </th>
                        <th
                            scope="col"
                            className="px-3 py-3 font-body text-label-sm text-warm-brown"
                        >
                            Peran
                        </th>
                        <th
                            scope="col"
                            className="px-3 py-3 font-body text-label-sm text-warm-brown"
                        >
                            Daftar
                        </th>
                        <th
                            scope="col"
                            className="px-3 py-3 text-right font-body text-label-sm text-warm-brown"
                        >
                            Aksi
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-card-border font-body text-body-sm">
                    {users.map((user) => {
                        const isSelected = user.id === selectedUserId;

                        return (
                            <tr
                                key={user.id}
                                onClick={() => onSelect(user)}
                                className={cn(
                                    'cursor-pointer transition-colors',
                                    isSelected
                                        ? 'bg-light-primary-container/30'
                                        : 'hover:bg-pale-cream/60',
                                )}
                            >
                                <td className="px-3 py-3">
                                    <div className="flex items-center gap-2.5">
                                        <UserAvatar
                                            name={user.name}
                                            avatarUrl={user.avatarUrl}
                                        />
                                        <div className="flex min-w-0 flex-col">
                                            <span className="font-body text-label-lg text-warm-brown">
                                                {user.name}
                                            </span>
                                            <span className="truncate text-medium-brown">
                                                @{user.username} • {user.email}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-3 py-3">
                                    <RoleBadge role={user.role} />
                                </td>
                                <td className="px-3 py-3 whitespace-nowrap text-medium-brown tabular-nums">
                                    {formatRegisteredAt(user.registeredAt)}
                                </td>
                                <td className="px-3 py-3 text-right">
                                    <button
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onSelect(user);
                                        }}
                                        className={cn(
                                            'cursor-pointer rounded px-3 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-amber-hover',
                                            isSelected
                                                ? 'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover'
                                                : 'border border-card-border bg-pale-cream text-warm-brown hover:bg-light-primary-container',
                                        )}
                                    >
                                        Lihat
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
