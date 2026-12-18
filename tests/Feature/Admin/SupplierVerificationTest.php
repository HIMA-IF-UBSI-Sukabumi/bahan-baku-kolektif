<?php

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Notification;
use App\Models\Supplier;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function supplierVerificationRecord(
    string $businessName,
    string $businessEmail,
    VerificationStatus $status = VerificationStatus::Pending,
): Supplier {
    $user = User::factory()->create([
        'name' => fake()->name(),
        'role' => UserRole::Supplier,
    ]);

    return Supplier::query()->create([
        'user_id' => $user->id,
        'business_name' => $businessName,
        'contact_name' => fake()->name(),
        'business_email' => $businessEmail,
        'verification_status' => $status,
    ]);
}

function supplierVerificationAdmin(): User
{
    return User::factory()->create(['role' => UserRole::Admin]);
}

test('admin sees filtered suppliers with status counts and query-preserving pagination', function () {
    $admin = supplierVerificationAdmin();
    supplierVerificationRecord('UD Berkah Pangan', 'usaha@berkahpangan.id');
    supplierVerificationRecord('CV Agro Makmur', 'admin@agromakmur.co.id', VerificationStatus::Verified);
    supplierVerificationRecord('PT Pangan Mandiri', 'halo@panganmandiri.id', VerificationStatus::Rejected);

    $this->actingAs($admin)
        ->get(route('admin.supplier-verification.index', [
            'status' => 'verified',
            'search' => 'agro',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/supplier-verification/index')
            ->where('filters.status', 'verified')
            ->where('filters.search', 'agro')
            ->where('counts.pending', 1)
            ->where('counts.verified', 1)
            ->where('counts.rejected', 1)
            ->has('suppliers.data', 1)
            ->where('suppliers.data.0.businessName', 'CV Agro Makmur')
            ->where('suppliers.data.0.status', 'VERIFIED'));
});

test('admin can approve a supplier and the decision is audited', function () {
    $admin = supplierVerificationAdmin();
    $supplier = supplierVerificationRecord(
        'UD Berkah Pangan',
        'usaha@berkahpangan.id',
        VerificationStatus::Pending,
    );

    $this->actingAs($admin)
        ->post(route('admin.supplier-verification.approve', $supplier))
        ->assertRedirect();

    $supplier->refresh();

    expect($supplier->verification_status)->toBe(VerificationStatus::Verified)
        ->and($supplier->verified_at)->not->toBeNull()
        ->and($supplier->verified_by)->toBe($admin->id)
        ->and($supplier->rejection_reason)->toBeNull();

    $notification = Notification::query()
        ->where('user_id', $supplier->user_id)
        ->where('notification_type', 'VERIFICATION_APPROVED')
        ->firstOrFail();
    expect($notification->message)->toContain('disetujui');
});

test('admin cannot reject a supplier without a reason', function () {
    $admin = supplierVerificationAdmin();
    $supplier = supplierVerificationRecord('PT Pangan Mandiri', 'halo@panganmandiri.id');

    $this->actingAs($admin)
        ->from(route('admin.supplier-verification.index'))
        ->post(route('admin.supplier-verification.reject', $supplier), [
            'rejection_reason' => '',
        ])
        ->assertRedirect(route('admin.supplier-verification.index'))
        ->assertSessionHasErrors('rejection_reason');

    expect($supplier->fresh()->verification_status)->toBe(VerificationStatus::Pending);
});

test('admin can reject a supplier with a reason and the decision is audited', function () {
    $admin = supplierVerificationAdmin();
    $supplier = supplierVerificationRecord('PT Pangan Mandiri', 'halo@panganmandiri.id');
    $reason = 'Nama pemilik rekening tidak sesuai dengan badan usaha.';

    $this->actingAs($admin)
        ->post(route('admin.supplier-verification.reject', $supplier), [
            'rejection_reason' => $reason,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', 'Supplier berhasil ditolak.');

    $supplier->refresh();

    expect($supplier->verification_status)->toBe(VerificationStatus::Rejected)
        ->and($supplier->rejection_reason)->toBe($reason)
        ->and($supplier->verified_at)->not->toBeNull()
        ->and($supplier->verified_by)->toBe($admin->id);

    $notification = Notification::query()
        ->where('user_id', $supplier->user_id)
        ->where('notification_type', 'VERIFICATION_REJECTED')
        ->firstOrFail();
    expect($notification->message)->toContain($reason);
});

test('guests are redirected and non-admin roles cannot access supplier verification', function (UserRole $role) {
    $this->get(route('admin.supplier-verification.index'))
        ->assertRedirect(route('login'));

    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('admin.supplier-verification.index'))
        ->assertForbidden();
})->with([
    'customer' => UserRole::Customer,
    'supplier' => UserRole::Supplier,
]);
