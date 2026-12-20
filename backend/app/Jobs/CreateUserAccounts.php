<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class CreateUserAccounts implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $username;

    public function __construct($username)
    {
        $this->username = $username;
    }

    public function handle()
    {
        $this_Controller = new Controller;
        $check_first = DB::table('user')->where('username', $this->username);

        if ($check_first->count() == 1) {
            $this_Controller->payvessel_account($this->username);
            $this_Controller->virjupay_account($this->username);
            $this_Controller->insert_stock($this->username);
        }
    }
}
