<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Http\Request;

abstract class SupplierController extends Controller
{
    protected function supplier(Request $request): Supplier
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        return Supplier::query()->where('user_id', $user->getKey())->firstOrFail();
    }
}
