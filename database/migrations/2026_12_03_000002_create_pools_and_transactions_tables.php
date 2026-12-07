<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pools', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('title', 180);
            $table->text('description')->nullable();
            $table->decimal('retail_price_snapshot', 14, 2);
            $table->decimal('pool_price', 14, 2);
            $table->integer('min_quantity');
            $table->integer('target_quantity');
            $table->integer('current_quantity')->default(0);
            $table->smallInteger('supplier_shipping_share_percent')->default(0);
            $table->timestamp('start_at');
            $table->timestamp('deadline');
            $table->string('status', 20)->default('OPEN');
            $table->timestamp('locked_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('pool_participants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pool_id')->constrained('pools')->cascadeOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignUuid('customer_address_id')->constrained('customer_address')->restrictOnDelete();
            $table->integer('quantity');
            $table->decimal('unit_price_snapshot', 14, 2);
            $table->decimal('subtotal', 14, 2);
            $table->decimal('shipping_cost_snapshot', 14, 2)->default(0);
            $table->decimal('supplier_shipping_amount', 14, 2)->default(0);
            $table->decimal('customer_shipping_amount', 14, 2)->default(0);
            $table->decimal('total_amount', 14, 2);
            $table->string('status', 25)->default('PENDING_PAYMENT');
            $table->timestamp('reservation_expires_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamp('joined_at');
            $table->timestamps();
        });

        Schema::create('pool_participant_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('pool_participant_id')->constrained('pool_participants')->cascadeOnDelete();
            $table->string('transaction_code', 60)->unique();
            $table->integer('attempt_number');
            $table->decimal('amount', 14, 2);
            $table->string('payment_method', 40);
            $table->string('payment_status', 20)->default('PENDING');
            $table->string('payment_reference', 120)->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('failed_at')->nullable();
            $table->timestamp('expired_at')->nullable();
            $table->timestamps();

            $table->unique(['pool_participant_id', 'attempt_number'], 'ppt_participant_attempt_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pool_participant_transactions');
        Schema::dropIfExists('pool_participants');
        Schema::dropIfExists('pools');
    }
};
