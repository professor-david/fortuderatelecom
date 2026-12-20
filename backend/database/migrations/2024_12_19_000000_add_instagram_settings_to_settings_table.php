<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddInstagramSettingsToSettingsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('settings', function (Blueprint $table) {
            // Instagram service enable/disable controls
            $table->integer('instagram_followers')->default(1)->after('referral');
            $table->integer('instagram_likes')->default(1)->after('instagram_followers');
            $table->integer('instagram_views')->default(1)->after('instagram_likes');
            $table->integer('instagram_comments')->default(1)->after('instagram_views');
            $table->integer('instagram_shares')->default(1)->after('instagram_comments');
            $table->integer('instagram_service')->default(1)->after('instagram_shares'); // Master Instagram service toggle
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
                'instagram_followers',
                'instagram_likes', 
                'instagram_views',
                'instagram_comments',
                'instagram_shares',
                'instagram_service'
            ]);
        });
    }
}
