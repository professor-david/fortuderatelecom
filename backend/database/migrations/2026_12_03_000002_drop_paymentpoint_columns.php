<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class DropPaymentpointColumns extends Migration
{
    /**
     * Remove every PaymentPoint column. Each drop is guarded, so environments
     * that never had some of these columns are unaffected.
     */
    private $columns = [
        'user' => ['paymentpoint_palmpay', 'paymentpoint_opay', 'paymentpoint_customer_id'],
        'deposit' => ['paymentpoint_ref', 'paymentpoint_customer_id'],
        'adex_key' => [
            'paymentpoint_api_key',
            'paymentpoint_api_secret',
            'paymentpoint_business_id',
            'paymentpoint_webhook_secret',
        ],
        'settings' => [
            'paymentpoint',
            'paymentpoint_opay',
            'paymentpoint_palmpay',
            'paymentpoint_charge_type',
            'paymentpoint_charge',
            'paymentpoint_status',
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
        $this->addIfMissing('user', function (Blueprint $table) {
            $table->string('paymentpoint_palmpay', 20)->nullable();
            $table->string('paymentpoint_opay', 20)->nullable();
            $table->string('paymentpoint_customer_id', 100)->nullable();
        }, ['paymentpoint_palmpay', 'paymentpoint_opay', 'paymentpoint_customer_id']);

        $this->addIfMissing('deposit', function (Blueprint $table) {
            $table->string('paymentpoint_ref', 100)->nullable();
            $table->string('paymentpoint_customer_id', 100)->nullable();
        }, ['paymentpoint_ref', 'paymentpoint_customer_id']);

        $this->addIfMissing('adex_key', function (Blueprint $table) {
            $table->string('paymentpoint_api_key', 255)->nullable();
            $table->string('paymentpoint_api_secret', 255)->nullable();
            $table->string('paymentpoint_business_id', 100)->nullable();
            $table->string('paymentpoint_webhook_secret', 255)->nullable();
        }, ['paymentpoint_api_key', 'paymentpoint_api_secret', 'paymentpoint_business_id', 'paymentpoint_webhook_secret']);

        $this->addIfMissing('settings', function (Blueprint $table) {
            $table->integer('paymentpoint')->default(0);
            $table->integer('paymentpoint_opay')->default(0);
            $table->integer('paymentpoint_palmpay')->default(0);
            $table->string('paymentpoint_charge_type', 14)->default('fixed');
            $table->string('paymentpoint_charge', 11)->default('0');
        }, ['paymentpoint', 'paymentpoint_opay', 'paymentpoint_palmpay', 'paymentpoint_charge_type', 'paymentpoint_charge']);
    }

    /**
     * Only add the table's columns when none of them exist yet.
     */
    private function addIfMissing(string $tableName, callable $definition, array $columns): void
    {
        if (!Schema::hasTable($tableName)) {
            return;
        }

        foreach ($columns as $col) {
            if (Schema::hasColumn($tableName, $col)) {
                return;
            }
        }

        Schema::table($tableName, $definition);
    }
}
