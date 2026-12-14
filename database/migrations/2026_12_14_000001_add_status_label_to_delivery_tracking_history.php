<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('delivery_tracking_history', function (Blueprint $table): void {
            $table->string('status_label', 120)
                ->nullable()
                ->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('delivery_tracking_history', function (Blueprint $table): void {
            $table->dropColumn('status_label');
        });
    }
};
