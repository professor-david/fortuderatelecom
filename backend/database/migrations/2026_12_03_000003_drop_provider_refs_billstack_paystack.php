<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class DropProviderRefsBillstackPaystack extends Migration
{
    /**
     * Deposits now keep a single reference in `transid`, so every provider
     * specific ref column goes. Billstack and Paystack are removed entirely.
     * Only Payvessel and Virjupay remain as funding providers.
     */
    private $columns = [
        'deposit' => [
            'payvessel_ref',
            'virjupay_ref',
            'billstack_ref',
            'monify_ref',
            'paystack_ref',
        ],
        'settings' => [
            'billstack',
            'billstack_safehaven',
            'billstack_9psb',
            'billstack_charge_type',
            'billstack_charge',
            'paystack',
        ],
    ];

    /**
     * @return void
     */
    public function up()
    {
        foreach ($this->columns as $tableName => $columns) {
            if (!Schema::hasTable($tableName)) {
                continue;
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

    /**
     * @return void
     */
    public function down()
    {
        if (Schema::hasTable('deposit')) {
            Schema::table('deposit', function (Blueprint $table) {
                foreach (['payvessel_ref' => 120, 'virjupay_ref' => 128, 'billstack_ref' => 120] as $col => $length) {
                    if (!Schema::hasColumn('deposit', $col)) {
                        $table->string($col, $length)->nullable();
                    }
                }
            });
        }

        if (Schema::hasTable('settings')) {
            Schema::table('settings', function (Blueprint $table) {
                foreach (['billstack', 'billstack_safehaven', 'billstack_9psb', 'paystack'] as $col) {
                    if (!Schema::hasColumn('settings', $col)) {
                        $table->integer($col)->default(0);
                    }
                }
                if (!Schema::hasColumn('settings', 'billstack_charge_type')) {
                    $table->string('billstack_charge_type', 14)->default('fixed');
                }
                if (!Schema::hasColumn('settings', 'billstack_charge')) {
                    $table->string('billstack_charge', 14)->default('0');
                }
            });
        }
    }
}
