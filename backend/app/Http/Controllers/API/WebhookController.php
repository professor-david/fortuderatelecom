<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WebhookController extends Controller
{
    public function Simserver(Request $request)
    {
        if ($request->status and $request->user_reference and $request->true_response) {
            if (DB::table('data')->where(['transid' => $request->user_reference])->count() == 1) {
                $trans = DB::table('data')->where(['transid' => $request->user_reference])->first();
                $user = DB::table('user')->where(['username' => $trans->username, 'status' => 1])->first();
                $status = null;
                if ($request->status == 'Done') {
                    $updated = DB::table('data')->where(['transid' => $trans->transid, 'plan_status' => 0])->update(['plan_status' => 1, 'api_response' => $request->true_response]);
                    if ($updated > 0) {
                        DB::table('message')->where(['transid' => $trans->transid])->update(['plan_status' => 1, 'message' => $request->true_response]);
                        $status = 'success';
                    }
                } else {
                    $refunded = DB::transaction(function () use ($trans, $request) {
                        $locked = DB::table('data')->where('transid', $trans->transid)->lockForUpdate()->first();
                        if (! $locked) {
                            return false;
                        } else {
                            $claimed = DB::table('data')->where('transid', $locked->transid)->where('plan_status', '!=', 2)->update(['plan_status' => 2, 'api_response' => $request->true_response]);
                            if ($claimed == 0) {
                                return false;
                            } else {
                                $amount = round((float) $locked->amount, 2);
                                if (strtolower((string) $locked->wallet) == 'wallet') {
                                    $locked_user = DB::table('user')->where('username', $locked->username)->lockForUpdate()->first();
                                    if (! $locked_user) {
                                        return false;
                                    } else {
                                        $user_balance = round((float) $locked_user->bal, 2);
                                        $new_balance = round($user_balance + $amount, 2);
                                        DB::table('user')->where('id', $locked_user->id)->update(['bal' => $new_balance]);
                                    }
                                } else {
                                    $wallet_bal = strtolower((string) $locked->wallet).'_bal';
                                    $locked_wallet = DB::table('wallet_funding')->where('username', $locked->username)->lockForUpdate()->first();
                                    if (! $locked_wallet) {
                                        return false;
                                    } else {
                                        $user_balance = round((float) $locked_wallet->$wallet_bal, 2);
                                        $new_balance = round($user_balance + $amount, 2);
                                        DB::table('wallet_funding')->where('username', $locked->username)->update([$wallet_bal => $new_balance]);
                                    }
                                }
                                DB::table('data')->where('transid', $locked->transid)->update(['plan_status' => 2, 'api_response' => $request->true_response, 'oldbal' => $user_balance, 'newbal' => $new_balance]);
                                DB::table('message')->where('transid', $locked->transid)->update(['plan_status' => 2, 'message' => $request->true_response, 'oldbal' => $user_balance, 'newbal' => $new_balance]);

                                return true;
                            }
                        }
                    });
                    if ($refunded) {
                        $status = 'fail';
                    }
                }
                if ($status && $user && ! empty($user->webhook)) {
                    $ch = curl_init();
                    curl_setopt($ch, CURLOPT_URL, $user->webhook);
                    curl_setopt($ch, CURLOPT_POST, 1);
                    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['status' => $status, 'request-id' => $trans->transid, 'response' => $request->true_response]));
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
                    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
                    curl_exec($ch);
                    curl_close($ch);
                }
            }
        } else {
            return ['status' => 'fail'];
        }
    }

    public function AdexWebhook()
    {
        $response = json_decode(file_get_contents('php://input'), true);
        if ((isset($response['status'])) and (isset($response['request-id'])) and isset($response['response'])) {
            if (DB::table('data')->where(['transid' => $response['request-id']])->count() == 1) {
                $trans = DB::table('data')->where(['transid' => $response['request-id']])->first();
                $user = DB::table('user')->where(['username' => $trans->username, 'status' => 1])->first();
                $status = null;
                if ($response['status'] == 'success') {
                    $updated = DB::table('data')->where(['transid' => $trans->transid, 'plan_status' => 0])->update(['plan_status' => 1, 'api_response' => $response['response']]);
                    if ($updated > 0) {
                        DB::table('message')->where(['transid' => $trans->transid])->update(['plan_status' => 1, 'message' => $response['response']]);
                        $status = 'success';
                    }
                } else {
                    $refunded = DB::transaction(function () use ($trans, $response) {
                        $locked = DB::table('data')->where('transid', $trans->transid)->lockForUpdate()->first();
                        if (! $locked) {
                            return false;
                        } else {
                            $claimed = DB::table('data')->where('transid', $locked->transid)->where('plan_status', '!=', 2)->update(['plan_status' => 2, 'api_response' => $response['response']]);
                            if ($claimed == 0) {
                                return false;
                            } else {
                                $amount = round((float) $locked->amount, 2);
                                if (strtolower((string) $locked->wallet) == 'wallet') {
                                    $locked_user = DB::table('user')->where('username', $locked->username)->lockForUpdate()->first();
                                    if (! $locked_user) {
                                        return false;
                                    } else {
                                        $user_balance = round((float) $locked_user->bal, 2);
                                        $new_balance = round($user_balance + $amount, 2);
                                        DB::table('user')->where('id', $locked_user->id)->update(['bal' => $new_balance]);
                                    }
                                } else {
                                    $wallet_bal = strtolower((string) $locked->wallet).'_bal';
                                    $locked_wallet = DB::table('wallet_funding')->where('username', $locked->username)->lockForUpdate()->first();
                                    if (! $locked_wallet) {
                                        return false;
                                    } else {
                                        $user_balance = round((float) $locked_wallet->$wallet_bal, 2);
                                        $new_balance = round($user_balance + $amount, 2);
                                        DB::table('wallet_funding')->where('username', $locked->username)->update([$wallet_bal => $new_balance]);
                                    }
                                }
                                DB::table('data')->where('transid', $locked->transid)->update(['plan_status' => 2, 'api_response' => $response['response'], 'oldbal' => $user_balance, 'newbal' => $new_balance]);
                                DB::table('message')->where('transid', $locked->transid)->update(['plan_status' => 2, 'message' => $response['response'], 'oldbal' => $user_balance, 'newbal' => $new_balance]);

                                return true;
                            }
                        }
                    });
                    if ($refunded) {
                        $status = 'fail';
                    }
                }
                if ($status && $user && ! empty($user->webhook)) {
                    $ch = curl_init();
                    curl_setopt($ch, CURLOPT_URL, $user->webhook);
                    curl_setopt($ch, CURLOPT_POST, 1);
                    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['status' => $status, 'request-id' => $trans->transid, 'response' => $response['response']]));
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
                    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
                    curl_exec($ch);
                    curl_close($ch);
                }
            }
        }
    }

    public function MegasubWebhook()
    {
        $response = json_decode(file_get_contents('php://input'), true);
        if (! empty($response['status']) and ! empty($response['id']) and isset($response['msg'])) {
            if (DB::table('data')->where(['mega_trans' => $response['id']])->where(function ($query) {
                $query->where('plan_status', 1)->orwhere('plan_status', 0);
            })->count() == 1) {
                $trans = DB::table('data')->where(['mega_trans' => $response['id']])->first();
                $user = DB::table('user')->where(['username' => $trans->username, 'status' => 1])->first();
                $status = null;
                if ($response['status'] == 'success') {
                    $updated = DB::table('data')->where(['transid' => $trans->transid, 'plan_status' => 0])->update(['plan_status' => 1, 'api_response' => $response['msg']]);
                    if ($updated > 0) {
                        DB::table('message')->where(['transid' => $trans->transid])->update(['plan_status' => 1, 'message' => $response['msg']]);
                        $status = 'success';
                    }
                } else {
                    $refunded = DB::transaction(function () use ($trans, $response) {
                        $locked = DB::table('data')->where('transid', $trans->transid)->lockForUpdate()->first();
                        if (! $locked) {
                            return false;
                        } else {
                            $claimed = DB::table('data')->where('transid', $locked->transid)->where('plan_status', '!=', 2)->update(['plan_status' => 2, 'api_response' => $response['msg']]);
                            if ($claimed == 0) {
                                return false;
                            } else {
                                $amount = round((float) $locked->amount, 2);
                                if (strtolower((string) $locked->wallet) == 'wallet') {
                                    $locked_user = DB::table('user')->where('username', $locked->username)->lockForUpdate()->first();
                                    if (! $locked_user) {
                                        return false;
                                    } else {
                                        $user_balance = round((float) $locked_user->bal, 2);
                                        $new_balance = round($user_balance + $amount, 2);
                                        DB::table('user')->where('id', $locked_user->id)->update(['bal' => $new_balance]);
                                    }
                                } else {
                                    $wallet_bal = strtolower((string) $locked->wallet).'_bal';
                                    $locked_wallet = DB::table('wallet_funding')->where('username', $locked->username)->lockForUpdate()->first();
                                    if (! $locked_wallet) {
                                        return false;
                                    } else {
                                        $user_balance = round((float) $locked_wallet->$wallet_bal, 2);
                                        $new_balance = round($user_balance + $amount, 2);
                                        DB::table('wallet_funding')->where('username', $locked->username)->update([$wallet_bal => $new_balance]);
                                    }
                                }
                                DB::table('data')->where('transid', $locked->transid)->update(['plan_status' => 2, 'api_response' => $response['msg'], 'oldbal' => $user_balance, 'newbal' => $new_balance]);
                                DB::table('message')->where('transid', $locked->transid)->update(['plan_status' => 2, 'message' => $response['msg'], 'oldbal' => $user_balance, 'newbal' => $new_balance]);

                                return true;
                            }
                        }
                    });
                    if ($refunded) {
                        $status = 'fail';
                    }
                }
                if ($status && $user && ! empty($user->webhook)) {
                    $ch = curl_init();
                    curl_setopt($ch, CURLOPT_URL, $user->webhook);
                    curl_setopt($ch, CURLOPT_POST, 1);
                    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['status' => $status, 'request-id' => $trans->transid, 'response' => $response['msg']]));
                    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
                    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
                    curl_exec($ch);
                    curl_close($ch);
                }
            }
        }
    }
}
