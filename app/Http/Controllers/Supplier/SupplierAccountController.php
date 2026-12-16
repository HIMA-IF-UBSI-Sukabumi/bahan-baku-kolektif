<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Http\Requests\Supplier\UpdateSupplierBannerRequest;
use App\Http\Requests\Supplier\UpdateSupplierBusinessProfileRequest;
use App\Http\Requests\Supplier\UpdateSupplierPasswordRequest;
use App\Http\Requests\Supplier\UpdateSupplierPhotoRequest;
use App\Http\Requests\Supplier\UpdateSupplierProfileRequest;
use App\Models\User;
use App\Services\SupplierAccountService;
use App\Services\SupplierNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;

class SupplierAccountController extends SupplierController
{
    public function __construct(
        private readonly SupplierAccountService $account,
        private readonly SupplierNotificationService $notifications,
    ) {}

    public function profile(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $supplier = $this->supplier($request);

        return Inertia::render('supplier/account/index', [
            'title' => 'Profil Saya',
            'businessName' => $supplier->business_name,
            'tab' => $request->query('tab') === 'business' ? 'business' : 'profil',
            'profile' => $this->account->profile($user, $supplier),
            'businessProfile' => $this->account->businessProfile($supplier),
            'notificationCount' => $this->notifications->unreadCount($user),
        ]);
    }

    public function updateProfile(UpdateSupplierProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $this->account->updateProfile($user, [
            'name' => (string) $request->validated('name'),
        ]);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updateBusinessProfile(
        UpdateSupplierBusinessProfileRequest $request,
    ): RedirectResponse {
        $data = $request->validated();

        $this->account->updateBusinessProfile($this->supplier($request), [
            'business_name' => (string) $data['business_name'],
            'contact_name' => (string) $data['contact_name'],
            'business_email' => isset($data['business_email'])
                ? (string) $data['business_email']
                : null,
            'phone' => isset($data['phone']) ? (string) $data['phone'] : null,
            'address' => isset($data['address']) ? (string) $data['address'] : null,
        ]);

        return back()->with('success', 'Profil bisnis berhasil diperbarui.');
    }

    public function updatePassword(UpdateSupplierPasswordRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $this->account->updatePassword($user, (string) $request->validated('password'));

        return back()->with('success', 'Kata sandi berhasil diperbarui.');
    }

    public function updatePhoto(UpdateSupplierPhotoRequest $request): RedirectResponse
    {
        $photo = $request->file('photo');
        abort_unless($photo instanceof UploadedFile, 422);

        $this->account->updatePhoto($this->supplier($request), $photo);

        return back()->with('success', 'Foto profil berhasil diperbarui.');
    }

    public function updateBanner(UpdateSupplierBannerRequest $request): RedirectResponse
    {
        $banner = $request->file('banner');
        abort_unless($banner instanceof UploadedFile, 422);

        $this->account->updateBanner($this->supplier($request), $banner);

        return back()->with('success', 'Banner profil berhasil diperbarui.');
    }
}
