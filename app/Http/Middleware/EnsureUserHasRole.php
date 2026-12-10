<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Minimal role guard until an authorization policy or Gate exists.
 *
 * TODO: Replace this middleware with a dedicated policy/Gate once admin
 * permissions grow beyond a single role comparison.
 */
class EnsureUserHasRole
{
    /**
     * Allow the request only when the authenticated user has one of the given roles.
     *
     * Usage: ->middleware('role:ADMIN') or ->middleware('role:ADMIN,SUPPLIER').
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user === null) {
            abort(401);
        }

        $allowedRoles = array_map(
            static fn (string $role): ?UserRole => UserRole::tryFrom(mb_strtoupper($role)),
            $roles,
        );

        if (! in_array($user->role, $allowedRoles, true)) {
            abort(403);
        }

        return $next($request);
    }
}
