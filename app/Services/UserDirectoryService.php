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
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function paginate(array $filters): LengthAwarePaginator
    {
        $role = $filters['role'] ?? 'all';
        $search = trim((string) ($filters['search'] ?? ''));

        $query = User::query()->with([
            'customer' => fn ($relation) => $relation->withCount(['addresses', 'poolParticipants']),
            'supplier' => fn ($relation) => $relation->withCount('products'),
        ]);

        if ($role !== null && $role !== '' && $role !== 'all') {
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
            'all' => $customer + $supplier + $admin,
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
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role->value,
            'registeredAt' => $user->created_at?->toIso8601String(),
            'avatarUrl' => $this->avatarUrl($user),
            'detail' => $this->detailData($user),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function detailData(User $user): array
    {
        return match ($user->role) {
            UserRole::Customer => [
                'full_name' => $user->customer?->full_name,
                'phone' => $user->customer?->phone,
                'address_count' => (int) ($user->customer?->addresses_count ?? 0),
                'joined_pool_count' => (int) ($user->customer?->pool_participants_count ?? 0),
            ],
            UserRole::Supplier => [
                'business_name' => $user->supplier?->business_name,
                'contact_name' => $user->supplier?->contact_name,
                'business_email' => $user->supplier?->business_email,
                'phone' => $user->supplier?->phone,
                'address' => $user->supplier?->address,
                'verification_status' => $user->supplier?->verification_status?->value,
                'product_count' => (int) ($user->supplier?->products_count ?? 0),
            ],
            UserRole::Admin => [],
        };
    }

    private function avatarUrl(User $user): ?string
    {
        $path = $user->customer?->profile_img ?? $user->supplier?->profile_img;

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
