<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('referral_withdrawal')) {
            return;
        }

        Schema::create('referral_withdrawal', function (Blueprint $table) {
            $table->id();
            $table->string('transid', 100)->unique();
            $table->string('username', 100);
            $table->string('name', 150)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('phone', 50)->nullable();
            $table->decimal('amount', 15, 2)->default(0);
            $table->string('channel', 30)->default('wallet');
            $table->tinyInteger('status')->default(0); // 0=pending, 1=approved, 2=declined
            $table->string('bank', 150)->nullable();
            $table->string('bank_name', 150)->nullable();
            $table->string('bank_code', 50)->nullable();
            $table->string('account_number', 50)->nullable();
            $table->string('approved_by', 100)->nullable();
            $table->string('admin_channel', 30)->nullable();
            $table->dateTime('approved_date')->nullable();
            $table->dateTime('date')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('referral_withdrawal');
    }
};
