<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class  AccessUser extends Controller
{
    public function Generate(Request $request)
    {
        $d_token = $request->header('Authorization');
        $adex = trim(str_replace("Basic", "", $d_token));
        $real_user = base64_decode($adex);
        $decode_user = explode(':', trim($real_user, '{}'));

        $user_username = trim($decode_user[0]);
        $user_password = trim($decode_user[1]);
        $hash =  substr(sha1(md5($user_password)), 3, 10);
        $mdpass = md5($user_password);
        if (DB::table('user')->where(['username' => $user_username])->count() == 1) {
            $user = DB::table('user')->where(['username' => $user_username])->first();
            if ((password_verify($user_password, $user->password)) xor ($request->password == $user->password) xor ($hash == $user->password) xor ($mdpass == $user->password)) {
                if ($user->status == 1) {
                    $this->insert_stock($user->username);
                    return response()->json([
                        'status' => 'success',
                        'AccessToken' => $user->apikey,
                        'balance' => number_format($user->bal, 2),
                        'username' => $user->username
                    ]);
                } else if ($user->status == 0) {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Account not yet verified'
                    ])->setStatusCode(403);
                } else if ($user->status == 2) {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Account Banned'
                    ])->setStatusCode(403);
                } else if ($user->status == 3) {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Account not yet Deactivated'
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'invalid username and password note password is sensitive'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 'fail',
                'message' => 'Invalid username and password'
            ])->setStatusCode(403);
        }
    }
}
