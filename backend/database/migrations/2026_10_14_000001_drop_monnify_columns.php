<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class DropMonnifyColumns extends Migration
{
    /**
     * Remove Monnify columns from settings, deposit, user, and adex_key.
     *
     * @return void
     */
    public function up()
    {
        if (Schema::hasTable('settings')) {
            $settingsDrop = [];
            foreach (['monnify_atm', 'monnify', 'monnify_charge'] as $col) {
                if (Schema::hasColumn('settings', $col)) {
                    $settingsDrop[] = $col;
                }
            }
            if (!empty($settingsDrop)) {
                Schema::table('settings', function (Blueprint $table) use ($settingsDrop) {
                    $table->dropColumn($settingsDrop);
                });
            }
        }

        if (Schema::hasTable('deposit') && Schema::hasColumn('deposit', 'monify_ref')) {
            Schema::table('deposit', function (Blueprint $table) {
                $table->dropColumn('monify_ref');
            });
        }

        if (Schema::hasTable('user') && Schema::hasColumn('user', 'monify_ref')) {
            Schema::table('user', function (Blueprint $table) {
                $table->dropColumn('monify_ref');
            });
        }

        if (Schema::hasTable('adex_key')) {
            $adexKeyDrop = [];
            foreach (['mon_app_key', 'mon_sk_key', 'mon_con_num', 'mon_bvn'] as $col) {
                if (Schema::hasColumn('adex_key', $col)) {
                    $adexKeyDrop[] = $col;
                }
            }
            if (!empty($adexKeyDrop)) {
                Schema::table('adex_key', function (Blueprint $table) use ($adexKeyDrop) {
                    $table->dropColumn($adexKeyDrop);
                });
            }
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (Schema::hasTable('settings')) {
            Schema::table('settings', function (Blueprint $table) {
                if (!Schema::hasColumn('settings', 'monnify_atm')) {
                    $table->integer('monnify_atm')->default(0);
                }
                if (!Schema::hasColumn('settings', 'monnify')) {
                    $table->integer('monnify')->default(0);
                }
                if (!Schema::hasColumn('settings', 'monnify_charge')) {
                    $table->decimal('monnify_charge', 8, 2)->nullable();
                }
            });
        }

        if (Schema::hasTable('deposit') && !Schema::hasColumn('deposit', 'monify_ref')) {
            Schema::table('deposit', function (Blueprint $table) {
                $table->string('monify_ref', 100)->nullable();
            });
        }

        if (Schema::hasTable('user') && !Schema::hasColumn('user', 'monify_ref')) {
            Schema::table('user', function (Blueprint $table) {
                $table->string('monify_ref', 100)->nullable();
            });
        }

        if (Schema::hasTable('adex_key')) {
            Schema::table('adex_key', function (Blueprint $table) {
                if (!Schema::hasColumn('adex_key', 'mon_app_key')) {
                    $table->string('mon_app_key', 255)->nullable();
                }
                if (!Schema::hasColumn('adex_key', 'mon_sk_key')) {
                    $table->string('mon_sk_key', 255)->nullable();
                }
                if (!Schema::hasColumn('adex_key', 'mon_con_num')) {
                    $table->string('mon_con_num', 100)->nullable();
                }
                if (!Schema::hasColumn('adex_key', 'mon_bvn')) {
                    $table->string('mon_bvn', 20)->nullable();
                }
            });
        }
    }
}
