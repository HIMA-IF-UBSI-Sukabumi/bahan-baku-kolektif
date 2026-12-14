<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OperationalMonitoringController;
use App\Http\Controllers\Admin\SupplierVerificationController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Customer\AccountController as CustomerAccountController;
use App\Http\Controllers\Customer\CheckoutController as CustomerCheckoutController;
use App\Http\Controllers\Customer\CustomerAddressController;
use App\Http\Controllers\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\Customer\PaymentController as CustomerPaymentController;
use App\Http\Controllers\Customer\PoolController as CustomerPoolController;
use App\Http\Controllers\LandingPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingPageController::class)->name('home');

Route::get('/register', [RegisterController::class, 'create'])
    ->middleware('guest')
    ->name('register');
Route::post('/register', [RegisterController::class, 'store'])
    ->middleware('guest')
    ->name('register.store');

Route::get('/login', [LoginController::class, 'create'])
    ->middleware('guest')
    ->name('login');
Route::post('/login', [LoginController::class, 'store'])
    ->middleware('guest')
    ->name('login.store');

Route::inertia('/forgot-password', 'login/forgot-password')
    ->middleware('guest')
    ->name('password.request');

// Admin-only for now. Customer/Supplier dashboards will get their own route.
Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'role:ADMIN'])
    ->name('dashboard');

Route::get('/jelajah-pool', [CustomerPoolController::class, 'index'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.pools.index');

Route::get('/jelajah-pool/{pool}', [CustomerPoolController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.pools.show');

Route::get('/jelajah-pool/{pool}/checkout', [CustomerCheckoutController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.pools.checkout');

Route::post('/jelajah-pool/{pool}/checkout', [CustomerCheckoutController::class, 'store'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.pools.checkout.store');

Route::get('/customer/orders', [CustomerOrderController::class, 'index'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.index');

Route::get('/customer/orders/{participant}/payment', [CustomerPaymentController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.payment');

Route::post('/customer/orders/{participant}/payment', [CustomerPaymentController::class, 'store'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.payment.store');

Route::post('/customer/orders/{participant}/payment/retry', [CustomerPaymentController::class, 'retry'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.payment.retry');

Route::get('/customer/account', [CustomerAccountController::class, 'index'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.index');

Route::put('/customer/account/profile', [CustomerAccountController::class, 'updateProfile'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.profile.update');

Route::post('/customer/account/photo', [CustomerAccountController::class, 'updatePhoto'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.photo.update');

Route::put('/customer/account/password', [CustomerAccountController::class, 'updatePassword'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.password.update');

Route::post('/customer/account/addresses', [CustomerAddressController::class, 'store'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.addresses.store');

Route::put('/customer/account/addresses/{address}', [CustomerAddressController::class, 'update'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.addresses.update');

Route::patch('/customer/account/addresses/{address}/make-default', [CustomerAddressController::class, 'setDefault'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.addresses.make-default');

Route::delete('/customer/account/addresses/{address}', [CustomerAddressController::class, 'destroy'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.account.addresses.destroy');

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:ADMIN'])
    ->group(function () {
        Route::get('/categories', [CategoryController::class, 'index'])
            ->name('categories.index');
        Route::post('/categories', [CategoryController::class, 'store'])
            ->name('categories.store');
        Route::put('/categories/{category}', [CategoryController::class, 'update'])
            ->name('categories.update');
        Route::patch('/categories/{category}/status', [CategoryController::class, 'toggleActive'])
            ->name('categories.status');
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])
            ->name('categories.destroy');
        Route::get('/operational-monitoring', [OperationalMonitoringController::class, 'index'])
            ->name('operational-monitoring.index');
        Route::get('/operational-monitoring/{section}/export', [OperationalMonitoringController::class, 'export'])
            ->whereIn('section', ['pools', 'transactions', 'deliveries', 'refunds', 'payouts'])
            ->name('operational-monitoring.export');
        Route::get('/supplier-verification', [SupplierVerificationController::class, 'index'])
            ->name('supplier-verification.index');
        Route::post('/supplier-verification/{supplier}/approve', [SupplierVerificationController::class, 'approve'])
            ->name('supplier-verification.approve');
        Route::post('/supplier-verification/{supplier}/reject', [SupplierVerificationController::class, 'reject'])
            ->name('supplier-verification.reject');
        Route::get('/users', [UserController::class, 'index'])
            ->name('users.index');
    });

Route::post('/logout', LogoutController::class)
    ->middleware('auth')
    ->name('logout');
