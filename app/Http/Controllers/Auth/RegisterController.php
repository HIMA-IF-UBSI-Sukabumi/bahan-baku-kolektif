<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\StoreRegisterRequest;
use App\Models\User;
use App\Support\DashboardRedirect;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class RegisterController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('register/index');
    }

    public function store(StoreRegisterRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $isSupplier = $validated['role'] === 'supplier';

        $user = DB::transaction(function () use ($validated, $isSupplier): User {
            $user = User::query()->create([
                'name' => $isSupplier
                    ? (string) $validated['business_name']
                    : (string) $validated['full_name'],
                'username' => (string) $validated['username'],
                'email' => (string) $validated['email'],
                'password' => (string) $validated['password'],
                'role' => $isSupplier ? UserRole::Supplier : UserRole::Customer,
            ]);

            if ($isSupplier) {
                $user->supplier()->create([
                    'business_name' => (string) $validated['business_name'],
                    'contact_name' => (string) $validated['contact_name'],
                    'business_email' => isset($validated['business_email'])
                        ? (string) $validated['business_email']
                        : null,
                    'phone' => isset($validated['business_phone'])
                        ? (string) $validated['business_phone']
                        : null,
                    'verification_status' => VerificationStatus::Pending,
                ]);

                return $user;
            }

            $user->customer()->create([
                'full_name' => (string) $validated['full_name'],
                'phone' => isset($validated['phone']) ? (string) $validated['phone'] : null,
            ]);

            return $user;
        });

        Auth::login($user);

        $redirectRoute = $user->role === UserRole::Customer
            ? 'customer.pools.index'
            : 'dashboard';

        return redirect()
            ->to(DashboardRedirect::for($user->role))
            ->with('success', 'Akun berhasil dibuat.');
    }
}
