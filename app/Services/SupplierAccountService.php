<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Supplier;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class SupplierAccountService
{
    /**
     * @return array{
     *     fullName: string,
     *     email: string,
     *     username: string,
     *     avatarUrl: string|null,
     *     joinedAt: string|null
     * }
     */
    public function profile(User $user, Supplier $supplier): array
    {
        return [
            'fullName' => $user->name,
            'email' => $user->email,
            'username' => $user->username,
            'avatarUrl' => $this->avatarUrl($supplier->profile_img),
            'joinedAt' => $supplier->created_at?->toIso8601String()
                ?? $user->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array{
     *     businessName: string,
     *     contactName: string,
     *     businessEmail: string|null,
     *     phone: string|null,
     *     address: string|null,
     *     profileImageUrl: string|null,
     *     bannerImageUrl: string|null,
     *     verificationStatus: string
     * }
     */
    public function businessProfile(Supplier $supplier): array
    {
        return [
            'businessName' => $supplier->business_name,
            'contactName' => $supplier->contact_name,
            'businessEmail' => $supplier->business_email,
            'phone' => $supplier->phone,
            'address' => $supplier->address,
            'profileImageUrl' => $this->avatarUrl($supplier->profile_img),
            'bannerImageUrl' => $this->avatarUrl($supplier->banner_img),
            'verificationStatus' => $supplier->verification_status->value,
        ];
    }

    /** @param array{name: string} $data */
    public function updateProfile(User $user, array $data): void
    {
        $user->update(['name' => $data['name']]);
    }

    /**
     * @param  array{
     *     business_name: string,
     *     contact_name: string,
     *     business_email: string|null,
     *     phone: string|null,
     *     address: string|null
     * }  $data
     */
    public function updateBusinessProfile(Supplier $supplier, array $data): void
    {
        $supplier->update($data);
    }

    public function updatePassword(User $user, string $password): void
    {
        $user->update(['password' => $password]);
    }

    public function updatePhoto(Supplier $supplier, UploadedFile $photo): void
    {
        $oldPath = $supplier->profile_img;
        $path = $photo->store('supplier/profiles', 'public');

        if ($path === false) {
            throw new \RuntimeException('Foto profil gagal disimpan.');
        }

        $supplier->update(['profile_img' => $path]);

        if ($oldPath !== null && $oldPath !== $path) {
            Storage::disk('public')->delete($oldPath);
        }
    }

    public function updateBanner(Supplier $supplier, UploadedFile $banner): void
    {
        $oldPath = $supplier->banner_img;
        $path = $banner->store('supplier/banners', 'public');

        if ($path === false) {
            throw new \RuntimeException('Banner profil gagal disimpan.');
        }

        $supplier->update(['banner_img' => $path]);

        if ($oldPath !== null && $oldPath !== $path) {
            Storage::disk('public')->delete($oldPath);
        }
    }

    private function avatarUrl(?string $path): ?string
    {
        return $path === null ? null : Storage::disk('public')->url($path);
    }
}
