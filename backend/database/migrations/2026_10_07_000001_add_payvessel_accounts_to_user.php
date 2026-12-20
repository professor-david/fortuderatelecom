<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user', function (Blueprint $table) {
            if (!Schema::hasColumn('user', 'payvessel_9psb')) {
                $table->string('payvessel_9psb', 30)->nullable()->after('autofund');
            }
            if (!Schema::hasColumn('user', 'payvessel_palmpay')) {
                $table->string('payvessel_palmpay', 30)->nullable()->after('payvessel_9psb');
            }
            if (!Schema::hasColumn('user', 'payvessel_active')) {
                $table->string('payvessel_active', 20)->nullable()->after('payvessel_palmpay');
            }
        });
    }

    public function down(): void
    {
        Schema::table('user', function (Blueprint $table) {
            $columns = [];
            if (Schema::hasColumn('user', 'payvessel_9psb')) {
                $columns[] = 'payvessel_9psb';
            }
            if (Schema::hasColumn('user', 'payvessel_palmpay')) {
                $columns[] = 'payvessel_palmpay';
            }
            if (Schema::hasColumn('user', 'payvessel_active')) {
                $columns[] = 'payvessel_active';
            }
            if (!empty($columns)) {
                $table->dropColumn($columns);
            }
        });
    }
};
