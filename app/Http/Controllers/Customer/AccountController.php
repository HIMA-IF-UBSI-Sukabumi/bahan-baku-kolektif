<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\User;
use App\Services\CustomerAccountService;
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
}
