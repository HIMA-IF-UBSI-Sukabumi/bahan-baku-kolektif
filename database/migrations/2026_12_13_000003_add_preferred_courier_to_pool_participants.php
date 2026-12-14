<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pool_participants', function (Blueprint $table): void {
            $table->foreignUuid('preferred_courier_id')
                ->nullable()
                ->after('customer_address_id')
                ->constrained('shipping_couriers')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('pool_participants', function (Blueprint $table): void {
            $table->dropForeign(['preferred_courier_id']);
            $table->dropColumn('preferred_courier_id');
        });
    }
};
