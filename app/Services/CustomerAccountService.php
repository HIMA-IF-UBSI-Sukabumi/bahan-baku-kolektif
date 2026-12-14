<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CustomerAccountService
{
    /**
     * @return array{
     *     fullName: string,
     *     phone: string|null,
     *     email: string,
     *     username: string,
     *     avatarUrl: string|null,
     *     joinedAt: string|null
     * }
     */
    public function profile(User $user): array
    {
        $user->loadMissing('customer');
        $customer = $user->customer;

        return [
            'fullName' => $customer?->full_name ?? $user->name,
            'phone' => $customer?->phone,
            'email' => $user->email,
            'username' => $user->username,
            'avatarUrl' => $this->avatarUrl($customer?->profile_img),
            'joinedAt' => $customer?->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<int, array{
     *     id: string,
     *     label: string,
     *     contactName: string,
     *     phone: string,
     *     province: string,
     *     city: string,
     *     district: string,
     *     postalCode: string|null,
     *     fullAddress: string,
     *     note: string|null,
     *     isDefault: bool
     * }>
     */
    public function addresses(Customer $customer): array
    {
        return $customer->addresses()
            ->orderByDesc('is_default')
            ->orderByDesc('updated_at')
            ->get()
            ->map(fn ($address): array => [
                'id' => $address->id,
                'label' => $address->label,
                'contactName' => $address->contact_name,
                'phone' => $address->phone,
                'province' => $address->province,
                'city' => $address->city,
                'district' => $address->district,
                'postalCode' => $address->postal_code,
                'fullAddress' => $address->full_address,
                'note' => $address->note,
                'isDefault' => (bool) $address->is_default,
            ])
            ->values()
            ->all();
    }

    /**
     * @param  array{full_name: string, phone: string}  $data
     */
    public function updateProfile(User $user, array $data): void
    {
        $customer = $user->customer;

        abort_unless($customer instanceof Customer, 403);

        DB::transaction(function () use ($user, $customer, $data): void {
            $customer->update([
                'full_name' => $data['full_name'],
                'phone' => $data['phone'],
            ]);

            $user->update(['name' => $data['full_name']]);
        });
    }

    public function updatePhoto(User $user, UploadedFile $photo): void
    {
        $customer = $user->customer;

        abort_unless($customer instanceof Customer, 403);

        $oldPath = $customer->profile_img;
        $newPath = $photo->store('customer/avatars', 'public');

        $customer->update(['profile_img' => $newPath]);

        if (
            $oldPath !== null
            && $oldPath !== ''
            && $oldPath !== $newPath
            && filter_var($oldPath, FILTER_VALIDATE_URL) === false
        ) {
            Storage::disk('public')->delete($oldPath);
        }
    }

    public function updatePassword(User $user, string $password): void
    {
        $user->update(['password' => $password]);
    }

    public function notificationCount(User $user): int
    {
        return Notification::query()
            ->where('user_id', $user->id)
            ->where('is_read', false)
            ->count();
    }

    private function avatarUrl(?string $path): ?string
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
