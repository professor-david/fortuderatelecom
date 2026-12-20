<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('adex_key', function (Blueprint $table) {
            if (!Schema::hasColumn('adex_key', 'payvessel_api_key')) {
                $table->text('payvessel_api_key')->nullable();
            }
            if (!Schema::hasColumn('adex_key', 'payvessel_api_secret')) {
                $table->text('payvessel_api_secret')->nullable();
            }
            if (!Schema::hasColumn('adex_key', 'payvessel_business_id')) {
                $table->string('payvessel_business_id', 100)->nullable();
            }
        });

        Schema::table('settings', function (Blueprint $table) {
            if (!Schema::hasColumn('settings', 'payvessel')) {
                $table->tinyInteger('payvessel')->default(0);
            }
            if (!Schema::hasColumn('settings', 'payvessel_9psb')) {
                $table->tinyInteger('payvessel_9psb')->default(1);
            }
            if (!Schema::hasColumn('settings', 'payvessel_palmpay')) {
                $table->tinyInteger('payvessel_palmpay')->default(1);
            }
            if (!Schema::hasColumn('settings', 'payvessel_charge')) {
                $table->decimal('payvessel_charge', 12, 2)->default(0);
            }
            if (!Schema::hasColumn('settings', 'payvessel_charge_type')) {
                $table->string('payvessel_charge_type', 20)->default('fixed');
            }
        });

        Schema::table('deposit', function (Blueprint $table) {
            if (!Schema::hasColumn('deposit', 'payvessel_ref')) {
                $table->string('payvessel_ref', 120)->nullable()->index();
            }
        });
    }

    public function down(): void
    {
        Schema::table('adex_key', function (Blueprint $table) {
            $cols = [];
            foreach (['payvessel_api_key', 'payvessel_api_secret', 'payvessel_business_id'] as $col) {
                if (Schema::hasColumn('adex_key', $col)) {
                    $cols[] = $col;
                }
            }
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('settings', function (Blueprint $table) {
            $cols = [];
            foreach ([
                'payvessel',
                'payvessel_9psb',
                'payvessel_palmpay',
                'payvessel_charge',
                'payvessel_charge_type',
            ] as $col) {
                if (Schema::hasColumn('settings', $col)) {
                    $cols[] = $col;
                }
            }
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('deposit', function (Blueprint $table) {
            if (Schema::hasColumn('deposit', 'payvessel_ref')) {
                $table->dropColumn('payvessel_ref');
            }
        });
    }
};
