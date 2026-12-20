<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTiktokTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tiktok', function (Blueprint $table) {
            $table->id();
            $table->string('username');
            $table->string('transid')->unique();
            $table->string('service_type'); // followers, likes, views, shares, comments
            $table->string('service_name');
            $table->string('tiktok_username');
            $table->text('tiktok_url');
            $table->integer('quantity');
            $table->decimal('amount', 15, 2);
            $table->integer('plan_status')->default(0); // 0=processing, 1=completed, 2=failed, 3=partial, 4=cancelled
            $table->string('api_service_id_1')->nullable(); // External API order ID
            $table->text('api_response')->nullable(); // API response data
            $table->integer('start_count')->nullable(); // Initial count before service
            $table->integer('remains')->nullable(); // Remaining quantity to deliver
            $table->decimal('oldbal', 15, 2); // User balance before transaction
            $table->decimal('newbal', 15, 2); // User balance after transaction
            $table->string('system'); // WEB, APP, API
            $table->string('wallet'); // wallet type
            $table->string('plan_date'); // Transaction date in system format
            $table->timestamp('completed_at')->nullable(); // When service was completed
            $table->timestamps();
            
            // Indexes for better performance
            $table->index('username');
            $table->index('transid');
            $table->index('service_type');
            $table->index('plan_status');
            $table->index('plan_date');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('tiktok');
    }
}
