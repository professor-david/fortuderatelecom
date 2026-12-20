<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateUserkycTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('userkyc', function (Blueprint $table) {
            $table->id();
            $table->string('username', 25); // Match the user table varchar(25)
            $table->string('full_name', 255); // User's full name for verification
            $table->text('encrypted_bvn')->nullable(); // Encrypted BVN
            $table->text('encrypted_nin')->nullable(); // Encrypted NIN
            $table->integer('kyc_status')->default(0); // 0 = not verified, 1 = verified
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->timestamp('updated_at')->default(DB::raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));

            // Add unique constraint on username (since userkyc should be one per user)
            $table->unique('username');

            // Add indexes for better performance
            $table->index('username');
            $table->index('kyc_status');

            // Note: No foreign key constraint since user.username is not unique/primary
            // We'll handle referential integrity at the application level
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('userkyc');
    }
}
