<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateAppUserTable extends Migration
{
    /**
     * Mobile app installs for FCM (Cheapdatax app registers here).
     */
    public function up()
    {
        if (Schema::hasTable('app_user')) {
            return;
        }

        Schema::create('app_user', function (Blueprint $table) {
            $table->id();
            $table->string('username')->index();
            $table->string('device_name', 512)->nullable();
            $table->string('device_id', 128)->nullable();
            $table->tinyInteger('status')->default(1);
            $table->text('device_token')->nullable();
            $table->string('date_added', 32)->nullable();
            $table->unique(['username', 'device_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('app_user');
    }
}
