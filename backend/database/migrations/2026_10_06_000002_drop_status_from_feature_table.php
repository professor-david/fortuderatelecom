<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class DropStatusFromFeatureTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        if (! Schema::hasTable('feature')) {
            return;
        }

        if (Schema::hasColumn('feature', 'status')) {
            Schema::table('feature', function (Blueprint $table) {
                $table->dropColumn('status');
            });
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (! Schema::hasTable('feature')) {
            return;
        }

        if (! Schema::hasColumn('feature', 'status')) {
            Schema::table('feature', function (Blueprint $table) {
                $table->tinyInteger('status')->default(1)->after('link');
            });
        }
    }
}
