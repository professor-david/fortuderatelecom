<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class CreateTiktokApiAdexKeyTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tiktok_api_adex_key', function (Blueprint $table) {
            $table->id();
            $table->text('tiktok_api_key1')->nullable(); // VinaSMM API key
            $table->text('tiktok_api_key2')->nullable(); // Alternative API key 2
            $table->text('tiktok_api_key3')->nullable(); // Alternative API key 3
            $table->text('tiktok_api_key4')->nullable(); // Alternative API key 4
            $table->text('tiktok_api_key5')->nullable(); // Alternative API key 5
            $table->timestamps();
        });

        // Insert default record with placeholder API keys
        DB::table('tiktok_api_adex_key')->insert([
            'tiktok_api_key1' => 'your_vinasmm_api_key_here', // Replace with actual VinaSMM API key
            'tiktok_api_key2' => null,
            'tiktok_api_key3' => null,
            'tiktok_api_key4' => null,
            'tiktok_api_key5' => null,
            'created_at' => now(),
            'updated_at' => now()
        ]);
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('tiktok_api_adex_key');
    }
}
