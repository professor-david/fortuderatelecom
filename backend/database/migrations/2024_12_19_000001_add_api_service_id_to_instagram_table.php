<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddApiServiceIdToInstagramTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('instagram', function (Blueprint $table) {
            // Add API service ID column for external API order tracking
            $table->string('api_service_id_1')->nullable()->after('plan_status');
            $table->text('api_response')->nullable()->after('api_service_id_1');
            $table->integer('start_count')->nullable()->after('api_response');
            $table->integer('remains')->nullable()->after('start_count');
            $table->timestamp('completed_at')->nullable()->after('remains');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('instagram', function (Blueprint $table) {
            $table->dropColumn([
                'api_service_id_1',
                'api_response',
                'start_count',
                'remains',
                'completed_at'
            ]);
        });
    }
}
