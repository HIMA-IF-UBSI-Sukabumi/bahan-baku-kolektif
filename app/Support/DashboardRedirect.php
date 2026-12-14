<?php

declare(strict_types=1);

namespace App\Support;

use App\Enums\UserRole;

final class DashboardRedirect
{
    /** Resolve the landing route for each role after authentication. */
    public static function for(UserRole $role): string
    {
        return match ($role) {
            UserRole::Admin => route('dashboard', absolute: false),
            UserRole::Supplier => route('supplier.dashboard', absolute: false),
            UserRole::Customer => route('customer.pools.index', absolute: false),
        };
    }
}
