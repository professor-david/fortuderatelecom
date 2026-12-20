<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('commission_ref')) {
            Schema::create('commission_ref', function (Blueprint $table) {
                $table->id();
                $table->string('transid', 100)->unique();
                $table->string('username', 100); // referrer (who earns)
                $table->string('from_username', 100); // buyer / funded user
                $table->string('from_name', 150)->nullable();
                $table->string('service', 30); // data, airtime, funding, ...
                $table->decimal('amount', 15, 2)->default(0); // commission credited
                $table->decimal('purchase_amount', 15, 2)->nullable();
                $table->string('type', 20)->nullable(); // percent | flat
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
        }

        // One-time backfill from legacy message rows (role=earning commissions only).
        if (Schema::hasTable('commission_ref') && Schema::hasTable('message')) {
            $existing = (int) DB::table('commission_ref')->count();
            if ($existing === 0) {
                $rows = DB::table('message')->where('role', 'earning')->orderBy('id', 'asc')->get();
                foreach ($rows as $row) {
                    $msg = trim((string) $row->message);
                    $transid = (string) $row->transid;
                    if (stripos($msg, 'Withdrawal') === 0 || stripos($transid, 'REFW_') === 0) {
                        continue;
                    }
                    $from_username = null;
                    $service = 'funding';
                    if (preg_match('/^Referral Earning From\s+(\S+)/i', $msg, $m)) {
                        $from_username = rtrim($m[1], " \t.,;—-");
                        $service = 'funding';
                    } elseif (preg_match('/^Referral commission from\s+(\S+)\s+[—\-].*?\b(data|airtime|cable|electricity|exam|bulk sms)\b/i', $msg, $m)) {
                        $from_username = rtrim($m[1], " \t.,;—-");
                        $label = strtolower($m[2]);
                        $service = $label === 'bulk sms' ? 'bulksms' : ($label === 'cable tv' ? 'cable' : $label);
                    } elseif (preg_match('/^Referral commission from\s+(\S+)/i', $msg, $m)) {
                        $from_username = rtrim($m[1], " \t.,;—-");
                        $service = 'other';
                    }
                    if ($from_username === null || $from_username === '') {
                        continue;
                    }
                    if (DB::table('commission_ref')->where('transid', $transid)->count() > 0) {
                        continue;
                    }
                    $matched = DB::table('user')->whereRaw('LOWER(username) = ?', [strtolower($from_username)])->first();
                    $resolved = $matched ? $matched->username : $from_username;
                    $from_name = $matched ? $matched->name : null;
                    DB::table('commission_ref')->insert([
                        'transid' => $transid !== '' ? $transid : ('BACKFILL_'.$row->id),
                        'username' => $row->username,
                        'from_username' => $resolved,
                        'from_name' => $from_name,
                        'service' => $service,
                        'amount' => (float) $row->amount,
                        'purchase_amount' => null,
                        'type' => null,
                        'rate' => null,
                        'message' => $msg,
                        'oldbal' => $row->oldbal,
                        'newbal' => $row->newbal,
                        'plan_status' => (int) ($row->plan_status ?? 1),
                        'adex_date' => $row->adex_date,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('commission_ref');
    }
};
