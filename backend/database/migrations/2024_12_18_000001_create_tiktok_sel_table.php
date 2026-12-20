<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class CreateTiktokSelTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tiktok_sel', function (Blueprint $table) {
            $table->id();
            $table->string('tiktok_follow')->default('tiktokapi1'); // API for followers
            $table->string('tiktok_like')->default('tiktokapi1');   // API for likes
            $table->string('tiktok_views')->default('tiktokapi1');  // API for views
            $table->string('tiktok_share')->default('tiktokapi1');  // API for shares
            $table->string('tiktok_comment')->default('tiktokapi1'); // API for comments
            $table->timestamps();
        });

        // Insert default record
        DB::table('tiktok_sel')->insert([
            'tiktok_follow' => 'tiktokapi1',
            'tiktok_like' => 'tiktokapi1',
            'tiktok_views' => 'tiktokapi1',
            'tiktok_share' => 'tiktokapi1',
            'tiktok_comment' => 'tiktokapi1',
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
        Schema::dropIfExists('tiktok_sel');
    }
}
