<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('data_failover')) {
            return;
        }

        Schema::table('data_failover', function (Blueprint $table) {
            if (!Schema::hasColumn('data_failover', 'priority')) {
                // Lower number = tried first. Default 100 keeps existing rows in place.
                $table->unsignedInteger('priority')->default(100)->after('api_provider');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('data_failover')) {
            return;
        }

        Schema::table('data_failover', function (Blueprint $table) {
            if (Schema::hasColumn('data_failover', 'priority')) {
                $table->dropColumn('priority');
            }
        });
    }
};
