<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectSupplierVerificationRequest;
use App\Models\Notification;
use App\Models\Supplier;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SupplierVerificationController extends Controller
{
    public function index(Request $request): Response
    {
        $admin = $this->authorizeAdmin($request);

        /** @var array{status?: string, search?: string, date_from?: string, date_to?: string} $filters */
        $filters = $request->validate([
            'status' => ['nullable', 'string', Rule::in(['pending', 'verified', 'rejected'])],
            'search' => ['nullable', 'string', 'max:100'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
        ]);

        $statusFilter = $filters['status'] ?? 'pending';
        $search = trim($filters['search'] ?? '');
        $dateFrom = $filters['date_from'] ?? null;
        $dateTo = $filters['date_to'] ?? null;
        $verificationStatus = VerificationStatus::from(mb_strtoupper($statusFilter));

        $suppliers = Supplier::query()
            ->with([
                'user:id,name,username,email',
                'verifiedBy:id,name',
                'payoutAccounts' => static function (HasMany $query): void {
                    $query->select([
                        'id',
                        'supplier_id',
                        'payment_type',
                        'provider_name',
                        'account_identifier',
                        'account_holder_name',
                        'qris_image_path',
                        'is_default',
                        'verification_status',
                        'created_at',
                    ])
                        ->orderByDesc('is_default')
                        ->latest()
                        ->orderByDesc('id');
                },
            ])
            ->where('verification_status', $verificationStatus)
            ->when($search !== '', function (Builder $query) use ($search): void {
                $pattern = "%{$search}%";

                $query->where(function (Builder $query) use ($pattern): void {
                    $query->whereLike('business_name', $pattern)
                        ->orWhereLike('contact_name', $pattern)
                        ->orWhereLike('business_email', $pattern)
                        ->orWhereHas('user', static function (Builder $userQuery) use ($pattern): void {
                            $userQuery->whereLike('name', $pattern)
                                ->orWhereLike('username', $pattern)
                                ->orWhereLike('email', $pattern);
                        });
                });
            })
            ->when(
                $dateFrom !== null,
                static fn (Builder $query): Builder => $query->whereDate('created_at', '>=', $dateFrom),
            )
            ->when(
                $dateTo !== null,
                static fn (Builder $query): Builder => $query->whereDate('created_at', '<=', $dateTo),
            )
            ->latest('created_at')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Supplier $supplier): array => $this->supplierData($supplier));

        return Inertia::render('admin/supplier-verification/index', [
            'suppliers' => $suppliers,
            'filters' => [
                'status' => $statusFilter,
                'search' => $search,
                'dateFrom' => $filters['date_from'] ?? '',
                'dateTo' => $filters['date_to'] ?? '',
            ],
            'counts' => [
                'pending' => Supplier::query()
                    ->where('verification_status', VerificationStatus::Pending)
                    ->count(),
                'verified' => Supplier::query()
                    ->where('verification_status', VerificationStatus::Verified)
                    ->count(),
                'rejected' => Supplier::query()
                    ->where('verification_status', VerificationStatus::Rejected)
                    ->count(),
            ],
            'pendingSupplierCount' => Supplier::query()
                ->where('verification_status', VerificationStatus::Pending)
                ->count(),
            'notificationCount' => Notification::query()
                ->where('user_id', $admin->id)
                ->where('is_read', false)
                ->count(),
        ]);
    }

    public function approve(Request $request, Supplier $supplier): RedirectResponse
    {
        $admin = $this->authorizeAdmin($request);

        $supplier->update([
            'verification_status' => VerificationStatus::Verified,
            'rejection_reason' => null,
            'verified_at' => now(),
            'verified_by' => $admin->id,
        ]);

        Notification::query()->updateOrCreate([
            'user_id' => $supplier->user_id,
            'notification_type' => 'VERIFICATION_APPROVED',
            'title' => 'Verifikasi Disetujui',
        ], [
            'message' => 'Verifikasi usaha "'.$supplier->business_name
                .'" telah disetujui. Anda dapat membuka pool dan memproses pesanan.',
            'is_read' => false,
            'read_at' => null,
        ]);

        return redirect()->back()->with('success', 'Supplier berhasil disetujui.');
    }

    public function reject(
        RejectSupplierVerificationRequest $request,
        Supplier $supplier,
    ): RedirectResponse {
        $admin = $this->authorizeAdmin($request);

        $reason = (string) $request->validated('rejection_reason');

        $supplier->update([
            'verification_status' => VerificationStatus::Rejected,
            'rejection_reason' => $reason,
            'verified_at' => now(),
            'verified_by' => $admin->id,
        ]);

        Notification::query()->updateOrCreate([
            'user_id' => $supplier->user_id,
            'notification_type' => 'VERIFICATION_REJECTED',
            'title' => 'Verifikasi Ditolak',
        ], [
            'message' => 'Verifikasi usaha "'.$supplier->business_name
                .'" ditolak. Alasan: '.$reason
                .'. Perbaiki data lalu ajukan kembali.',
            'is_read' => false,
            'read_at' => null,
        ]);

        return redirect()->back()->with('success', 'Supplier berhasil ditolak.');
    }

    /** @return array<string, mixed> */
    private function supplierData(Supplier $supplier): array
    {
        return [
            'id' => $supplier->id,
            'businessName' => $supplier->business_name,
            'contactName' => $supplier->contact_name,
            'businessEmail' => $supplier->business_email,
            'phone' => $supplier->phone,
            'address' => $supplier->address,
            'profileImage' => $this->assetUrl($supplier->profile_img),
            'bannerImage' => $this->assetUrl($supplier->banner_img),
            'username' => $supplier->user->username,
            'loginEmail' => $supplier->user->email,
            'status' => $supplier->verification_status->value,
            'rejectionReason' => $supplier->rejection_reason,
            'registeredAt' => $supplier->created_at?->toIso8601String(),
            'verifiedAt' => $supplier->verified_at?->toIso8601String(),
            'verifiedBy' => $supplier->verifiedBy?->name,
            'payoutAccounts' => $supplier->payoutAccounts
                ->map(fn (SupplierPayoutAccount $account): array => [
                    'id' => $account->id,
                    'paymentType' => $account->payment_type->value,
                    'providerName' => $account->provider_name,
                    'accountIdentifier' => $this->maskedAccountIdentifier($account->account_identifier),
                    'accountHolderName' => $account->account_holder_name,
                    'qrisImage' => $this->assetUrl($account->qris_image_path),
                    'verificationStatus' => $account->verification_status->value,
                ])
                ->all(),
        ];
    }

    private function maskedAccountIdentifier(string $identifier): string
    {
        return '•••• '.mb_substr($identifier, -4);
    }

    private function assetUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (filter_var($path, FILTER_VALIDATE_URL) !== false) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }

    private function authorizeAdmin(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User && $user->role === UserRole::Admin, 403);

        return $user;
    }
}
