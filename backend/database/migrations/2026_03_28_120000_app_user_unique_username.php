<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AppUserUniqueUsername extends Migration
{
    /**
     * One row per app login: reinstalls change device_id/token but username stays the same.
     */
    public function up()
    {
        if (! Schema::hasTable('app_user')) {
            return;
        }

        $this->dedupeByUsername();

        Schema::table('app_user', function (Blueprint $table) {
            try {
                $table->dropUnique(['username', 'device_id']);
            } catch (\Throwable $e) {
                //
            }
        });

        Schema::table('app_user', function (Blueprint $table) {
            $table->unique('username');
        });
    }

    private function dedupeByUsername(): void
    {
        $keepIds = DB::table('app_user')
            ->select(DB::raw('MIN(id) as id'))
            ->groupBy('username')
            ->pluck('id');
        if ($keepIds->isEmpty()) {
            return;
        }
        DB::table('app_user')->whereNotIn('id', $keepIds->all())->delete();
    }

    public function down()
    {
        if (! Schema::hasTable('app_user')) {
            return;
        }

        Schema::table('app_user', function (Blueprint $table) {
            try {
                $table->dropUnique(['username']);
            } catch (\Throwable $e) {
                //
            }
        });

        Schema::table('app_user', function (Blueprint $table) {
            $table->unique(['username', 'device_id']);
        });
    }
}
