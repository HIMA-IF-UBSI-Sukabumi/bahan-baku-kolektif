import { Head, router, setLayoutProps } from '@inertiajs/react';
import { SearchX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '@/components/admin-layout';
import { Modal } from '@/components/modal';
import { index as usersIndex } from '@/routes/admin/users';
import { RoleTabs } from './components/role-tabs';
import { UserCards } from './components/user-cards';
import { UserDetail } from './components/user-detail';
import { UserPagination } from './components/user-pagination';
import { UserSearch } from './components/user-search';
import { UserTable } from './components/user-table';
import type {
    UserDirectoryPageComponent,
    UserRoleFilter,
    UserRow,
} from './types';

const UserDirectory: UserDirectoryPageComponent = ({
    users,
    filters,
    counts,
    notificationCount,
    pendingSupplierCount,
}) => {
    const [selectedUserId, setSelectedUserId] = useState<string | null>(
        users.data[0]?.id ?? null,
    );
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    setLayoutProps({
        title: 'Pengguna',
        notificationCount,
        pendingSupplierCount,
        showSearch: false,
    });

    useEffect(() => {
        setSelectedUserId((current) => {
            if (current && users.data.some((user) => user.id === current)) {
                return current;
            }

            return users.data[0]?.id ?? null;
        });
    }, [users.data]);

    const selectedUser = useMemo(
        () => users.data.find((user) => user.id === selectedUserId) ?? null,
        [users.data, selectedUserId],
    );

    const applyFilters = useCallback(
        (next: { role?: UserRoleFilter; search?: string }): void => {
            router.get(
                usersIndex.url(),
                {
                    role: next.role ?? filters.role,
                    search: next.search ?? filters.search,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        },
        [filters.role, filters.search],
    );

    const selectUser = (user: UserRow): void => {
        setSelectedUserId(user.id);
        setIsDetailOpen(window.matchMedia('(max-width: 1023px)').matches);
    };

    const hasSearch = filters.search.trim() !== '';

    return (
        <>
            <Head title="Pengguna" />

            <section className="flex flex-col gap-4">
                <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
                    <RoleTabs
                        currentRole={filters.role}
                        counts={counts}
                        onChange={(role) => applyFilters({ role })}
                    />
                    <UserSearch
                        initialValue={filters.search}
                        onSearch={(search) => applyFilters({ search })}
                    />
                </div>

                {users.data.length === 0 ? (
                    <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest px-5 py-10 text-center shadow-sm">
                        <span className="flex size-14 items-center justify-center rounded-full bg-pale-cream text-harvest-amber">
                            <SearchX size={28} aria-hidden="true" />
                        </span>
                        <div className="flex max-w-lg flex-col gap-1">
                            <h2 className="font-headline text-title-md text-warm-brown">
                                Pengguna tidak ditemukan
                            </h2>
                            <p className="font-body text-body-sm text-medium-brown">
                                {hasSearch
                                    ? 'Coba ubah kata pencarian atau pilih peran lain.'
                                    : 'Belum ada pengguna pada peran ini.'}
                            </p>
                        </div>
                    </section>
                ) : (
                    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
                            <div className="hidden lg:block">
                                <UserTable
                                    users={users.data}
                                    selectedUserId={selectedUserId}
                                    onSelect={selectUser}
                                />
                            </div>
                            <div className="lg:hidden">
                                <UserCards
                                    users={users.data}
                                    onSelect={selectUser}
                                />
                            </div>
                            <UserPagination
                                links={users.links}
                                onNavigate={(url) =>
                                    router.get(
                                        url,
                                        {},
                                        {
                                            preserveState: true,
                                            preserveScroll: true,
                                        },
                                    )
                                }
                            />
                        </div>

                        <div className="hidden lg:col-span-4 lg:block">
                            <UserDetail user={selectedUser} />
                        </div>
                    </div>
                )}
            </section>

            <Modal
                open={isDetailOpen && selectedUser !== null}
                title="Detail Pengguna"
                onClose={() => setIsDetailOpen(false)}
                width="lg"
            >
                <UserDetail user={selectedUser} />
            </Modal>
        </>
    );
};

UserDirectory.layout = [[AdminLayout, { title: 'Pengguna' }]];

export default UserDirectory;
