<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class DropMonnifyBankColumns extends Migration
{
    /**
     * Monnify reserved-account banks (Sterling, Fidelity, Wema, Rolex).
     * user.<bank>      => the account number issued to each user
     * settings.<bank>  => the on/off toggle for that bank
     */
    private $userColumns = ['sterlen', 'fed', 'wema', 'rolex'];

    private $settingsColumns = ['str', 'fed', 'wema', 'rolex'];

    /**
     * @return void
     */
    public function up()
    {
        $this->dropIfPresent('user', $this->userColumns);
        $this->dropIfPresent('settings', $this->settingsColumns);
    }

    /**
     * @return void
     */
    public function down()
    {
        if (Schema::hasTable('user')) {
            Schema::table('user', function (Blueprint $table) {
                foreach ($this->userColumns as $col) {
                    if (!Schema::hasColumn('user', $col)) {
                        $table->string($col, 255)->nullable();
                    }
                }
            });
        }

        if (Schema::hasTable('settings')) {
            Schema::table('settings', function (Blueprint $table) {
                foreach ($this->settingsColumns as $col) {
                    if (!Schema::hasColumn('settings', $col)) {
                        $table->integer($col)->default(0);
                    }
                }
            });
        }
    }

    private function dropIfPresent(string $tableName, array $columns): void
    {
        if (!Schema::hasTable($tableName)) {
            return;
        }

        $existing = array_values(array_filter($columns, function ($col) use ($tableName) {
            return Schema::hasColumn($tableName, $col);
        }));

        if (!empty($existing)) {
            Schema::table($tableName, function (Blueprint $table) use ($existing) {
                $table->dropColumn($existing);
            });
        }
    }
}
