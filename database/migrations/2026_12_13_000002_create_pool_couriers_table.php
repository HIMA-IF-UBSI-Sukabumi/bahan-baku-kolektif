<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pool_couriers', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('pool_id')->constrained('pools')->cascadeOnDelete();
            $table->foreignUuid('courier_id')->constrained('shipping_couriers')->restrictOnDelete();
            $table->timestamps();

            $table->unique(['pool_id', 'courier_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pool_couriers');
    }
};
