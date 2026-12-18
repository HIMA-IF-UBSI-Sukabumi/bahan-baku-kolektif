<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Requests\Auth\SendPasswordResetLinkRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetController extends Controller
{
    private const CACHE_PREFIX = 'password-reset:';

    private const TTL_MINUTES = 30;

    public function sendLink(SendPasswordResetLinkRequest $request): Response
    {
        $user = User::query()
            ->where('email', $request->validated('email'))
            ->firstOrFail();

        $token = Str::random(64);
        $expiresAt = Carbon::now()->addMinutes(self::TTL_MINUTES);

        Cache::put(
            $this->cacheKey($token),
            ['user_id' => $user->id, 'email' => $user->email],
            $expiresAt,
        );

        return Inertia::render('login/reset-password/email-terkirim', [
            'email' => $user->email,
            'token' => $token,
            'expiresAt' => $expiresAt->toIso8601String(),
        ]);
    }

    public function reset(ResetPasswordRequest $request): RedirectResponse
    {
        $token = (string) $request->validated('token');
        $payload = Cache::pull($this->cacheKey($token));

        if (! is_array($payload) || ! isset($payload['user_id'])) {
            throw ValidationException::withMessages([
                'token' => 'Tautan tidak valid atau sudah kedaluwarsa.',
            ]);
        }

        /** @var User|null $user */
        $user = User::query()->find($payload['user_id']);

        if ($user === null) {
            throw ValidationException::withMessages([
                'token' => 'Akun tidak ditemukan.',
            ]);
        }

        $user->update(['password' => (string) $request->validated('password')]);

        return to_route('password.changed');
    }

    private function cacheKey(string $token): string
    {
        return self::CACHE_PREFIX.$token;
    }
}
