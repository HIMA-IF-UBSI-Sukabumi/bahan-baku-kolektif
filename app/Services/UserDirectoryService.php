<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;

class UserDirectoryService
{
    /**
     * @param  array{role?: string|null, search?: string|null}  $filters
     * @return LengthAwarePaginator<int, array{
     *     id: string,
     *     name: string,
     *     username: string,
     *     email: string,
     *     role: string,
     *     registeredAt: string|null,
     *     avatarUrl: string|null,
     *     detail: array<string, mixed>
     * }>
     */
    public function paginate(array $filters): LengthAwarePaginator
    {
        $role = $filters['role'] ?? 'all';
        $search = trim((string) ($filters['search'] ?? ''));

        $query = User::query()->with([
            'customer' => fn ($relation) => $relation->withCount(['addresses', 'poolParticipants']),
            'supplier' => fn ($relation) => $relation->withCount('products'),
        ]);

        if ($role !== 'all') {
            $query->where('role', UserRole::from(mb_strtoupper($role)));
        }

        if ($search !== '') {
            $pattern = '%'.addcslashes($search, '%_\\').'%';

            $query->where(function ($inner) use ($pattern): void {
                $inner->whereRaw('name like ? escape ?', [$pattern, '\\'])
                    ->orWhereRaw('username like ? escape ?', [$pattern, '\\'])
                    ->orWhereRaw('email like ? escape ?', [$pattern, '\\']);
            });
        }

        return $query
            ->orderByDesc('created_at')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $user): array => $this->rowData($user));
    }

    /**
     * @return array{all: int, customer: int, supplier: int, admin: int}
     */
    public function counts(): array
    {
        /** @var array<string, int> $aggregates */
        $aggregates = User::query()
            ->selectRaw('role, count(*) as aggregate')
            ->groupBy('role')
            ->pluck('aggregate', 'role')
            ->map(fn ($value): int => (int) $value)
            ->all();

        $customer = $aggregates[UserRole::Customer->value] ?? 0;
        $supplier = $aggregates[UserRole::Supplier->value] ?? 0;
        $admin = $aggregates[UserRole::Admin->value] ?? 0;

        return [
            // A real total, not the sum of known roles: the `role` column is a
            // plain varchar with no CHECK constraint, so a legacy out-of-enum
            // value must still be counted or the "Semua" tab disagrees with the list.
            'all' => User::query()->count(),
            'customer' => $customer,
            'supplier' => $supplier,
            'admin' => $admin,
        ];
    }

    /**
     * @return array{
     *     id: string,
     *     name: string,
     *     username: string,
     *     email: string,
     *     role: string,
     *     registeredAt: string|null,
     *     avatarUrl: string|null,
     *     detail: array<string, mixed>
     * }
     */
    public function rowData(User $user): array
    {
        $role = $this->resolveRole($user);

        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $role === null ? (string) $user->getRawOriginal('role') : $role->value,
            'registeredAt' => $user->created_at?->toIso8601String(),
            'avatarUrl' => $this->avatarUrl($user),
            'detail' => $role === null ? [] : $this->detailData($user, $role),
        ];
    }

    /**
     * Resolve the role without triggering the enum cast, which throws on a
     * value outside the enum (the `role` column has no CHECK constraint, so a
     * legacy row can hold one). Returns null for such a row instead of a 500.
     */
    private function resolveRole(User $user): ?UserRole
    {
        $raw = $user->getRawOriginal('role');

        return is_string($raw) ? UserRole::tryFrom($raw) : null;
    }

    /**
     * @return array<string, mixed>
     */
    private function detailData(User $user, UserRole $role): array
    {
        $customer = $user->customer;
        $supplier = $user->supplier;

        return match ($role) {
            UserRole::Customer => [
                'full_name' => $customer?->full_name,
                'phone' => $customer?->phone,
                'address_count' => $customer === null ? 0 : (int) $customer->addresses_count,
                'joined_pool_count' => $customer === null ? 0 : (int) $customer->pool_participants_count,
            ],
            UserRole::Supplier => [
                'business_name' => $supplier?->business_name,
                'contact_name' => $supplier?->contact_name,
                'business_email' => $supplier?->business_email,
                'phone' => $supplier?->phone,
                'address' => $supplier?->address,
                'verification_status' => $supplier?->verification_status?->value,
                'product_count' => $supplier === null ? 0 : (int) $supplier->products_count,
            ],
            UserRole::Admin => [],
        };
    }

    private function avatarUrl(User $user): ?string
    {
        $customer = $user->customer;
        $supplier = $user->supplier;

        $path = $customer === null ? null : $customer->profile_img;
        $path ??= $supplier === null ? null : $supplier->profile_img;

        return $this->imageUrl($path);
    }

    private function imageUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (filter_var($path, FILTER_VALIDATE_URL) !== false) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }
}
