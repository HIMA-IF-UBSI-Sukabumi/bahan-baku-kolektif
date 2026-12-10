<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('suppliers', function (Blueprint $table): void {
            $table->text('rejection_reason')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignUuid('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->index(
                ['verification_status', 'created_at'],
                'suppliers_verification_status_created_at_index',
            );
        });
    }

    public function down(): void
    {
        Schema::table('suppliers', function (Blueprint $table): void {
            $table->dropForeign(['verified_by']);
            $table->dropIndex('suppliers_verification_status_created_at_index');
            $table->dropColumn(['rejection_reason', 'verified_at', 'verified_by']);
        });
    }
};
