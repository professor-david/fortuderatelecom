<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('adex_key')) {
            Schema::table('adex_key', function (Blueprint $table) {
                if (! Schema::hasColumn('adex_key', 'virjupay_api_key')) {
                    $table->string('virjupay_api_key', 255)->nullable();
                }
                if (! Schema::hasColumn('adex_key', 'virjupay_api_secret')) {
                    $table->string('virjupay_api_secret', 255)->nullable();
                }
                if (! Schema::hasColumn('adex_key', 'virjupay_business_id')) {
                    $table->string('virjupay_business_id', 64)->nullable();
                }
            });
        }

        if (Schema::hasTable('settings')) {
            Schema::table('settings', function (Blueprint $table) {
                if (! Schema::hasColumn('settings', 'virjupay')) {
                    $table->tinyInteger('virjupay')->default(0);
                }
                if (! Schema::hasColumn('settings', 'virjupay_charge')) {
                    $table->string('virjupay_charge', 32)->nullable();
                }
            });
        }

        if (Schema::hasTable('user') && ! Schema::hasColumn('user', 'virjupay_dotmfb')) {
            Schema::table('user', function (Blueprint $table) {
                $table->string('virjupay_dotmfb', 20)->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('user') && Schema::hasColumn('user', 'virjupay_dotmfb')) {
            Schema::table('user', function (Blueprint $table) {
                $table->dropColumn('virjupay_dotmfb');
            });
        }

        if (Schema::hasTable('settings')) {
            Schema::table('settings', function (Blueprint $table) {
                foreach (['virjupay', 'virjupay_charge'] as $col) {
                    if (Schema::hasColumn('settings', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }

        if (Schema::hasTable('adex_key')) {
            Schema::table('adex_key', function (Blueprint $table) {
                foreach (['virjupay_api_key', 'virjupay_api_secret', 'virjupay_business_id'] as $col) {
                    if (Schema::hasColumn('adex_key', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
