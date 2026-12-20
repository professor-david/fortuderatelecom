<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('commission_ref')) {
            Schema::create('commission_ref', function (Blueprint $table) {
                $table->id();
                $table->string('transid', 100)->unique();
                $table->string('purchase_transid', 100)->nullable()->index();
                $table->string('username', 100);
                $table->string('from_username', 100);
                $table->string('from_name', 150)->nullable();
                $table->string('service', 30);
                $table->decimal('amount', 15, 2)->default(0);
                $table->decimal('purchase_amount', 15, 2)->nullable();
                $table->string('type', 20)->nullable();
                $table->decimal('rate', 10, 2)->nullable();
                $table->string('message', 500)->nullable();
                $table->decimal('oldbal', 15, 2)->nullable();
                $table->decimal('newbal', 15, 2)->nullable();
                $table->tinyInteger('plan_status')->default(1);
                $table->dateTime('adex_date')->nullable();
                $table->index(['username', 'from_username']);
                $table->index('service');
                $table->index('adex_date');
            });

            return;
        }

        Schema::table('commission_ref', function (Blueprint $table) {
            if (! Schema::hasColumn('commission_ref', 'purchase_transid')) {
                $table->string('purchase_transid', 100)->nullable()->after('transid')->index();
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('commission_ref')) {
            return;
        }

        Schema::table('commission_ref', function (Blueprint $table) {
            if (Schema::hasColumn('commission_ref', 'purchase_transid')) {
                $table->dropColumn('purchase_transid');
            }
        });
    }
};
