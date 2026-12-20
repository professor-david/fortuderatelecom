<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddTiktokSettingsToSettingsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('settings', function (Blueprint $table) {
            // TikTok service enable/disable controls
            $table->integer('tiktok_followers')->default(1)->after('referral');
            $table->integer('tiktok_likes')->default(1)->after('tiktok_followers');
            $table->integer('tiktok_views')->default(1)->after('tiktok_likes');
            $table->integer('tiktok_comments')->default(1)->after('tiktok_views');
            $table->integer('tiktok_shares')->default(1)->after('tiktok_comments');
            $table->integer('tiktok_service')->default(1)->after('tiktok_shares'); // Master TikTok service toggle
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('settings', function (Blueprint $table) {
            $table->dropColumn([
                'tiktok_followers',
                'tiktok_likes', 
                'tiktok_views',
                'tiktok_comments',
                'tiktok_shares',
                'tiktok_service'
            ]);
        });
    }
}
