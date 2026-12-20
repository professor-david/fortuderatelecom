<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private function indexExists(string $table, string $indexName): bool
    {
        $rows = DB::select("SHOW INDEX FROM `{$table}` WHERE Key_name = ?", [$indexName]);

        return ! empty($rows);
    }

    private function columnIndexedFirst(string $table, string $column): bool
    {
        $rows = DB::select(
            "SHOW INDEX FROM `{$table}` WHERE Column_name = ? AND Seq_in_index = 1",
            [$column]
        );

        return ! empty($rows);
    }

    public function up(): void
    {
        if (Schema::hasTable('message')) {
            Schema::table('message', function (Blueprint $table) {
                if (Schema::hasColumn('message', 'transid') && ! $this->columnIndexedFirst('message', 'transid')) {
                    $table->index('transid', 'message_transid_idx');
                }
                if (
                    Schema::hasColumn('message', 'username')
                    && Schema::hasColumn('message', 'adex_date')
                    && ! $this->indexExists('message', 'message_user_date_idx')
                ) {
                    $table->index(['username', 'adex_date'], 'message_user_date_idx');
                }
            });
        }

        if (Schema::hasTable('data')) {
            Schema::table('data', function (Blueprint $table) {
                if (Schema::hasColumn('data', 'transid') && ! $this->columnIndexedFirst('data', 'transid')) {
                    $table->unique('transid', 'data_transid_unique');
                }
                if (Schema::hasColumn('data', 'username') && ! $this->columnIndexedFirst('data', 'username')) {
                    $table->index('username', 'data_username_idx');
                }
                if (Schema::hasColumn('data', 'mega_trans') && ! $this->columnIndexedFirst('data', 'mega_trans')) {
                    $table->index('mega_trans', 'data_mega_trans_idx');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('message')) {
            Schema::table('message', function (Blueprint $table) {
                if ($this->indexExists('message', 'message_transid_idx')) {
                    $table->dropIndex('message_transid_idx');
                }
                if ($this->indexExists('message', 'message_user_date_idx')) {
                    $table->dropIndex('message_user_date_idx');
                }
            });
        }

        if (Schema::hasTable('data')) {
            Schema::table('data', function (Blueprint $table) {
                if ($this->indexExists('data', 'data_transid_unique')) {
                    $table->dropUnique('data_transid_unique');
                }
                if ($this->indexExists('data', 'data_username_idx')) {
                    $table->dropIndex('data_username_idx');
                }
                if ($this->indexExists('data', 'data_mega_trans_idx')) {
                    $table->dropIndex('data_mega_trans_idx');
                }
            });
        }
    }
};
