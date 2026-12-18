<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardAttentionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OperationalMonitoringController;
use App\Http\Controllers\Admin\SupplierVerificationController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Customer\AccountController as CustomerAccountController;
use App\Http\Controllers\Customer\CheckoutController as CustomerCheckoutController;
use App\Http\Controllers\Customer\CustomerAddressController;
use App\Http\Controllers\Customer\DeliveryRetryController as CustomerDeliveryRetryController;
use App\Http\Controllers\Customer\NotificationController as CustomerNotificationController;
use App\Http\Controllers\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\Customer\PaymentController as CustomerPaymentController;
use App\Http\Controllers\Customer\PoolController as CustomerPoolController;
use App\Http\Controllers\Customer\RefundController as CustomerRefundController;
use App\Http\Controllers\Customer\ReviewController as CustomerReviewController;
use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\Supplier\CourierController as SupplierCourierController;
use App\Http\Controllers\Supplier\DashboardController as SupplierDashboardController;
use App\Http\Controllers\Supplier\DeliveryController as SupplierDeliveryController;
use App\Http\Controllers\Supplier\PayoutController as SupplierPayoutController;
use App\Http\Controllers\Supplier\PoolController as SupplierPoolController;
use App\Http\Controllers\Supplier\ProductController as SupplierProductController;
use App\Http\Controllers\Supplier\RetryDecisionController as SupplierRetryDecisionController;
use App\Http\Controllers\Supplier\SupplierAccountController;
use App\Http\Controllers\Supplier\SupplierNotificationController;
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
Route::post('/forgot-password', [PasswordResetController::class, 'sendLink'])
    ->middleware('guest')
    ->name('password.email');

Route::inertia('/reset-password/email-terkirim', 'login/reset-password/email-terkirim')
    ->middleware('guest')
    ->name('password.email-sent');
Route::inertia('/reset-password/tautan-kedaluwarsa', 'login/reset-password/tautan-kedaluwarsa')
    ->middleware('guest')
    ->name('password.link-expired');
Route::inertia('/reset-password', 'login/reset-password/index')
    ->middleware('guest')
    ->name('password.reset');
Route::post('/reset-password', [PasswordResetController::class, 'reset'])
    ->middleware('guest')
    ->name('password.update');
Route::inertia('/reset-password/berhasil', 'login/reset-password/berhasil')
    ->middleware('guest')
    ->name('password.changed');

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

Route::get('/customer/notifications', [CustomerNotificationController::class, 'index'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.notifications.index');

Route::patch('/customer/notifications/read-all', [CustomerNotificationController::class, 'readAll'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.notifications.read-all');

Route::patch('/customer/notifications/{notification}/read', [CustomerNotificationController::class, 'read'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.notifications.read');

Route::get('/customer/orders/{participant}', [CustomerOrderController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.show');

Route::get('/customer/orders/{participant}/review', [CustomerReviewController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.review');

Route::post('/customer/orders/{participant}/review', [CustomerReviewController::class, 'store'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.review.store');

Route::get('/customer/orders/{participant}/delivery-retry', [CustomerDeliveryRetryController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.delivery-retry');

Route::post('/customer/orders/{participant}/delivery-retry/approve', [CustomerDeliveryRetryController::class, 'approve'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.delivery-retry.approve');

Route::post('/customer/orders/{participant}/delivery-retry/reject', [CustomerDeliveryRetryController::class, 'reject'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.delivery-retry.reject');

Route::get('/customer/orders/{participant}/payment', [CustomerPaymentController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.payment');

Route::post('/customer/orders/{participant}/payment', [CustomerPaymentController::class, 'store'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.payment.store');

Route::post('/customer/orders/{participant}/payment/retry', [CustomerPaymentController::class, 'retry'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.payment.retry');

Route::get('/customer/orders/{participant}/refund', [CustomerRefundController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.refund');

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

Route::prefix('supplier')
    ->name('supplier.')
    ->middleware(['auth', 'role:SUPPLIER'])
    ->group(function (): void {
        Route::get('/dashboard', SupplierDashboardController::class)
            ->name('dashboard');

        Route::get('/profile', [SupplierAccountController::class, 'profile'])
            ->name('profile.show');
        Route::put('/profile', [SupplierAccountController::class, 'updateProfile'])
            ->name('profile.update');
        Route::put('/profile/business', [SupplierAccountController::class, 'updateBusinessProfile'])
            ->name('profile.business.update');
        Route::post('/profile/photo', [SupplierAccountController::class, 'updatePhoto'])
            ->name('profile.photo.update');
        Route::post('/profile/banner', [SupplierAccountController::class, 'updateBanner'])
            ->name('profile.banner.update');
        Route::put('/profile/password', [SupplierAccountController::class, 'updatePassword'])
            ->name('profile.password.update');

        Route::get('/products', [SupplierProductController::class, 'index'])
            ->name('products.index');
        Route::get('/products/create', [SupplierProductController::class, 'create'])
            ->name('products.create');
        Route::post('/products', [SupplierProductController::class, 'store'])
            ->name('products.store');
        Route::get('/products/{product}/edit', [SupplierProductController::class, 'edit'])
            ->name('products.edit');
        Route::put('/products/{product}', [SupplierProductController::class, 'update'])
            ->name('products.update');
        Route::patch('/products/{product}/toggle-active', [SupplierProductController::class, 'toggleActive'])
            ->name('products.toggle-active');
        Route::delete('/products/{product}', [SupplierProductController::class, 'destroy'])
            ->name('products.destroy');

        Route::get('/pools', [SupplierPoolController::class, 'index'])
            ->name('pools.index');
        Route::get('/pools/create', [SupplierPoolController::class, 'create'])
            ->name('pools.create');
        Route::post('/pools', [SupplierPoolController::class, 'store'])
            ->name('pools.store');
        Route::get('/pools/{pool}/edit', [SupplierPoolController::class, 'edit'])
            ->name('pools.edit');
        Route::put('/pools/{pool}', [SupplierPoolController::class, 'update'])
            ->name('pools.update');
        Route::get('/pools/{pool}', [SupplierPoolController::class, 'show'])
            ->name('pools.show');
        Route::post('/pools/{pool}/lock', [SupplierPoolController::class, 'lock'])
            ->name('pools.lock');
        Route::patch('/pools/{pool}/extend-deadline', [SupplierPoolController::class, 'extendDeadline'])
            ->name('pools.extend-deadline');

        Route::get('/deliveries', [SupplierDeliveryController::class, 'index'])
            ->name('deliveries.index');
        Route::get('/retry-decisions', [SupplierRetryDecisionController::class, 'index'])
            ->name('retry-decisions.index');
        Route::post('/pools/{pool}/deliveries', [SupplierDeliveryController::class, 'store'])
            ->name('deliveries.store');
        Route::patch('/deliveries/{delivery}/details', [SupplierDeliveryController::class, 'updateDetails'])
            ->name('deliveries.update-details');
        Route::post('/deliveries/{delivery}/tracking', [SupplierDeliveryController::class, 'addTracking'])
            ->name('deliveries.add-tracking');
        Route::post('/deliveries/bulk-ready', [SupplierDeliveryController::class, 'bulkReady'])
            ->name('deliveries.bulk-ready');
        Route::patch('/deliveries/bulk-courier', [SupplierDeliveryController::class, 'bulkCourier'])
            ->name('deliveries.bulk-courier');
        Route::get('/deliveries/{delivery}', [SupplierDeliveryController::class, 'show'])
            ->name('deliveries.show');
        Route::patch('/deliveries/{delivery}/status', [SupplierDeliveryController::class, 'updateStatus'])
            ->name('deliveries.update-status');
        Route::post('/deliveries/{delivery}/fail', [SupplierDeliveryController::class, 'fail'])
            ->name('deliveries.fail');
        Route::post('/deliveries/{delivery}/retry-decision', [SupplierDeliveryController::class, 'retryDecision'])
            ->name('deliveries.retry-decision');

        Route::get('/couriers', [SupplierCourierController::class, 'index'])
            ->name('couriers.index');
        Route::post('/couriers', [SupplierCourierController::class, 'store'])
            ->name('couriers.store');
        Route::put('/couriers/{courier}', [SupplierCourierController::class, 'update'])
            ->name('couriers.update');
        Route::patch('/couriers/{courier}/toggle-active', [SupplierCourierController::class, 'toggleActive'])
            ->name('couriers.toggle-active');
        Route::delete('/couriers/{courier}', [SupplierCourierController::class, 'destroy'])
            ->name('couriers.destroy');

        Route::get('/payouts', [SupplierPayoutController::class, 'index'])
            ->name('payouts.index');
        Route::post('/payouts', [SupplierPayoutController::class, 'store'])
            ->name('payouts.store');
        Route::post('/payout-accounts', [SupplierPayoutController::class, 'storeAccount'])
            ->name('payout-accounts.store');
        Route::put('/payout-accounts/{payoutAccount}', [SupplierPayoutController::class, 'updateAccount'])
            ->name('payout-accounts.update');
        Route::delete('/payout-accounts/{payoutAccount}', [SupplierPayoutController::class, 'destroyAccount'])
            ->name('payout-accounts.destroy');
        Route::patch('/payout-accounts/{payoutAccount}/default', [SupplierPayoutController::class, 'setDefaultAccount'])
            ->name('payout-accounts.set-default');

        Route::get('/notifications', [SupplierNotificationController::class, 'index'])
            ->name('notifications.index');
        Route::patch('/notifications/read-all', [SupplierNotificationController::class, 'readAll'])
            ->name('notifications.read-all');
        Route::patch('/notifications/{notification}/read', [SupplierNotificationController::class, 'read'])
            ->name('notifications.read');
    });

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:ADMIN'])
    ->group(function () {
        Route::get('/dashboard', DashboardController::class)
            ->name('dashboard');
        Route::post('/dashboard/attention/{item}/handle', DashboardAttentionController::class)
            ->name('dashboard.attention.handle');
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
