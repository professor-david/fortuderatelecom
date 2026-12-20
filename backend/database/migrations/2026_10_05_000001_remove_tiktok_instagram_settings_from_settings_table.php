<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class RemoveTiktokInstagramSettingsFromSettingsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        if (! Schema::hasTable('settings')) {
            return;
        }

        Schema::table('settings', function (Blueprint $table) {
            $columns = [
                'tiktok_followers',
                'tiktok_likes',
                'tiktok_views',
                'tiktok_comments',
                'tiktok_shares',
                'tiktok_service',
                'instagram_followers',
                'instagram_likes',
                'instagram_like',
                'instagram_views',
                'instagram_comments',
                'instagram_comment',
                'instagram_shares',
                'instagram_share',
                'instagram_service',
            ];

            $existing = array_values(array_filter($columns, function ($column) {
                return Schema::hasColumn('settings', $column);
            }));

            if (! empty($existing)) {
                $table->dropColumn($existing);
            }
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (! Schema::hasTable('settings')) {
            return;
        }

        Schema::table('settings', function (Blueprint $table) {
            if (! Schema::hasColumn('settings', 'tiktok_followers')) {
                $table->integer('tiktok_followers')->default(1);
            }
            if (! Schema::hasColumn('settings', 'tiktok_likes')) {
                $table->integer('tiktok_likes')->default(1);
            }
            if (! Schema::hasColumn('settings', 'tiktok_views')) {
                $table->integer('tiktok_views')->default(1);
            }
            if (! Schema::hasColumn('settings', 'tiktok_comments')) {
                $table->integer('tiktok_comments')->default(1);
            }
            if (! Schema::hasColumn('settings', 'tiktok_shares')) {
                $table->integer('tiktok_shares')->default(1);
            }
            if (! Schema::hasColumn('settings', 'tiktok_service')) {
                $table->integer('tiktok_service')->default(1);
            }
            if (! Schema::hasColumn('settings', 'instagram_followers')) {
                $table->integer('instagram_followers')->default(1);
            }
            if (! Schema::hasColumn('settings', 'instagram_like')) {
                $table->integer('instagram_like')->default(1);
            }
            if (! Schema::hasColumn('settings', 'instagram_views')) {
                $table->integer('instagram_views')->default(1);
            }
            if (! Schema::hasColumn('settings', 'instagram_comment')) {
                $table->integer('instagram_comment')->default(1);
            }
            if (! Schema::hasColumn('settings', 'instagram_share')) {
                $table->integer('instagram_share')->default(1);
            }
            if (! Schema::hasColumn('settings', 'instagram_service')) {
                $table->integer('instagram_service')->default(1);
            }
        });
    }
}
