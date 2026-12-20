<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class DropMonnifyFromAdexKey extends Migration
{
    /**
     * Remove Monnify credential columns from adex_key.
     *
     * @return void
     */
    public function up()
    {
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
