<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipping_couriers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('supplier_id')->nullable()->constrained('suppliers')->cascadeOnDelete();
            $table->string('courier_name', 120);
            $table->string('courier_code', 40)->nullable();
            $table->text('logo_path')->nullable();
            $table->string('courier_type', 20);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('deliveries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pool_participant_id')->constrained('pool_participants')->cascadeOnDelete();
            $table->foreignUuid('courier_id')->constrained('shipping_couriers')->restrictOnDelete();
            $table->uuid('previous_delivery_id')->nullable();
            $table->string('tracking_number', 100)->nullable();
            $table->integer('attempt_number');
            $table->decimal('shipping_cost', 14, 2)->default(0);
            $table->string('delivery_status', 25)->default('PENDING');
            $table->timestamp('failed_at')->nullable();
            $table->timestamp('retry_decision_deadline')->nullable();
            $table->timestamp('customer_retry_approved_at')->nullable();
            $table->timestamp('customer_retry_rejected_at')->nullable();
            $table->timestamp('supplier_retry_approved_at')->nullable();
            $table->timestamp('supplier_retry_rejected_at')->nullable();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('estimated_arrival')->nullable();
            $table->timestamps();

            $table->unique(['pool_participant_id', 'attempt_number']);
        });

        Schema::table('deliveries', function (Blueprint $table) {
            $table->foreign('previous_delivery_id')->references('id')->on('deliveries')->nullOnDelete();
        });

        Schema::create('delivery_tracking_history', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('delivery_id')->constrained('deliveries')->cascadeOnDelete();
            $table->string('status', 25);
            $table->text('description')->nullable();
            $table->string('location', 180)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('refunds', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pool_participant_id')->constrained('pool_participants')->cascadeOnDelete();
            $table->foreignUuid('transaction_id')->constrained('pool_participant_transactions')->restrictOnDelete();
            $table->foreignUuid('failed_delivery_id')->unique()->constrained('deliveries')->restrictOnDelete();
            $table->string('refund_code', 60)->unique();
            $table->decimal('refund_subtotal', 14, 2);
            $table->decimal('refund_shipping_amount', 14, 2);
            $table->decimal('refund_amount', 14, 2);
            $table->text('refund_reason');
            $table->string('refund_status', 20)->default('PENDING');
            $table->timestamp('requested_at');
            $table->timestamp('processed_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->string('refund_reference', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('supplier_payout_accounts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('supplier_id')->constrained('suppliers')->cascadeOnDelete();
            $table->string('payment_type', 20);
            $table->string('provider_name', 100);
            $table->string('account_identifier', 160);
            $table->string('account_holder_name', 150)->nullable();
            $table->text('qris_image_path')->nullable();
            $table->boolean('is_default')->default(false);
            $table->string('verification_status', 20)->default('PENDING');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('supplier_payouts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pool_id')->constrained('pools')->restrictOnDelete();
            $table->foreignUuid('supplier_id')->constrained('suppliers')->restrictOnDelete();
            $table->foreignUuid('payout_account_id')->constrained('supplier_payout_accounts')->restrictOnDelete();
            $table->string('payout_method_snapshot', 20);
            $table->string('provider_name_snapshot', 100);
            $table->string('account_identifier_snapshot', 160);
            $table->string('account_holder_snapshot', 150)->nullable();
            $table->string('payout_code', 60)->unique();
            $table->decimal('amount', 14, 2);
            $table->string('payout_status', 20)->default('PENDING');
            $table->string('payout_reference', 120)->nullable();
            $table->timestamp('requested_at');
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('pool_id')->nullable()->constrained('pools')->nullOnDelete();
            $table->string('title', 180);
            $table->text('message');
            $table->string('notification_type', 40);
            $table->boolean('is_read')->default(false);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('read_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('supplier_payouts');
        Schema::dropIfExists('supplier_payout_accounts');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('delivery_tracking_history');
        Schema::dropIfExists('deliveries');
        Schema::dropIfExists('shipping_couriers');
    }
};
