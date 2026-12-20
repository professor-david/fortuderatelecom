<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('commission')) {
            return;
        }

        Schema::create('commission', function (Blueprint $table) {
            $table->id();
            $table->string('service', 30)->unique(); // data, airtime, cable, electricity, exam, bulksms
            $table->enum('type', ['percent', 'flat'])->default('percent');
            $table->decimal('value', 10, 2)->nullable(); // null = no commission set
            $table->tinyInteger('status')->default(1);   // 1=active 0=inactive
            $table->string('added_by', 100)->nullable(); // admin username
            $table->date('date')->nullable();             // date rule was last saved
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commission');
    }
};
