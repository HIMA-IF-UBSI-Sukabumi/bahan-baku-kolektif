<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\UpdateCustomerProfileRequest;
use App\Models\Customer;
use App\Models\User;
use App\Services\CustomerAccountService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function __construct(
        private readonly CustomerAccountService $account,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $customer = $user?->customer;

        abort_unless($user instanceof User && $customer instanceof Customer, 403);

        $tab = $request->query('tab') === 'alamat' ? 'alamat' : 'profil';

        return Inertia::render('customer/account/index', [
            'tab' => $tab,
            'profile' => $this->account->profile($user),
            'addresses' => $this->account->addresses($customer),
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }

    public function updateProfile(UpdateCustomerProfileRequest $request): RedirectResponse
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $this->account->updateProfile($user, [
            'full_name' => (string) $request->validated('full_name'),
            'phone' => (string) $request->validated('phone'),
        ]);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }
}
