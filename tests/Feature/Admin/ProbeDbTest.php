<?php

declare(strict_types=1);

namespace Tests\Feature\Admin;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ProbeDbTest extends TestCase
{
    use RefreshDatabase;

    public function test_which_database(): void
    {
        fwrite(STDERR, "\n[DB] default=".config('database.default')."\n");
        fwrite(STDERR, '[DB] driver='.DB::connection()->getDriverName()."\n");
        fwrite(STDERR, '[DB] database='.DB::connection()->getDatabaseName()."\n");

        $this->assertTrue(true);
    }
}
