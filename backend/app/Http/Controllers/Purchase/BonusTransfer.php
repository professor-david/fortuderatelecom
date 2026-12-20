<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use App\Http\Controllers\MailController;
use App\Services\FcmPushNotifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class BonusTransfer extends Controller
{
    public function Convert(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        $isAppRequest = env('ADEX_DEVICE_KEY') == $request->header('Authorization');
        if (in_array($request->headers->get('origin'), $explode_url) || $isAppRequest) {
            $channel = $request->channel ?? 'wallet';
            $userId = $isAppRequest ? $this->verifyapptoken($request->user_id) : $this->verifytoken($request->token);
            if ($this->core()->allow_pin == 1) {
                $check = DB::table('user')->where(['id' => $userId, 'pin' => $request->pin, 'status' => 1]);
                if ($check->count() != 1) {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid Transaction Pin',
                    ])->setStatusCode(403);
                }
                $user = $check->first();
            } else {
                $check = DB::table('user')->where(['id' => $userId, 'status' => 1]);
                if ($check->count() != 1) {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'User not found or account inactive',
                    ])->setStatusCode(403);
                }
                $user = $check->first();
            }

            $earning_min = $this->core()->earning_min;
            $validator = Validator::make($request->all(), [
                'amount' => "required|numeric|not_in:0|gt:0|min:$earning_min",
                'channel' => 'nullable|in:wallet,bank',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 'fail',
                    'message' => $validator->errors()->first(),
                ])->setStatusCode(403);
            } else {
                if ($this->core()->referral == 1) {
                    if ((float) $user->refbal <= 0 || (float) $user->refbal < (float) $request->amount) {
                        return response()->json([
                            'status' => 'fail',
                            'message' => 'Insufficient referral balance. Balance: ₦'.number_format($user->refbal, 2),
                        ])->setStatusCode(403);
                    } else {
                        if (DB::table('referral_withdrawal')->where(['username' => $user->username, 'status' => 0])->count() > 0) {
                            return response()->json([
                                'status' => 'fail',
                                'message' => 'You already have a pending withdrawal request awaiting approval',
                            ])->setStatusCode(403);
                        } else {
                            if ($channel == 'bank' && DB::table('user_bank')->where('username', $user->username)->count() == 0) {
                                return response()->json([
                                    'status' => 'fail',
                                    'message' => 'Please add your bank account in settings before requesting a bank transfer',
                                    'redirect' => '/dashboard/user/account',
                                ])->setStatusCode(403);
                            } else {
                                $bank = ($channel == 'bank') ? DB::table('user_bank')->where('username', $user->username)->first() : null;
                                $transid = $this->purchase_ref('REFW_');
                                $old_refbal = (float) $user->refbal;
                                $amount = (float) $request->amount;
                                $new_refbal = $old_refbal - $amount;
                                $channel_label = $channel == 'bank' ? 'Bank Transfer' : 'Wallet Credit';
                                // Keep short — `request.message` is VARCHAR(~255)
                                $request_message = $user->username.' requested ₦'.number_format($amount, 2).' via '.$channel_label.' ('.$transid.')';
                                if ($bank) {
                                    $request_message .= ' — '.$bank->bank.' '.$bank->account_number.' '.$bank->bank_name;
                                }
                                $request_message = mb_substr($request_message, 0, 250);
                                $admin_message = 'Referral withdrawal: '.$user->name.' ('.$user->username.') ₦'.number_format($amount, 2).' '.$channel_label.' Ref '.$transid;
                                if ($bank) {
                                    $admin_message .= ' | '.$bank->bank.' / '.$bank->account_number.' / '.$bank->bank_name;
                                }

                                DB::transaction(function () use ($user, $transid, $amount, $channel, $bank, $old_refbal, $new_refbal, $request_message) {
                                    DB::table('user')->where('username', $user->username)->update(['refbal' => $new_refbal]);
                                    DB::table('referral_withdrawal')->insert([
                                        'transid' => $transid,
                                        'username' => $user->username,
                                        'name' => $user->name,
                                        'email' => $user->email,
                                        'phone' => $user->phone,
                                        'amount' => $amount,
                                        'channel' => $channel,
                                        'status' => 0,
                                        'bank' => $bank ? $bank->bank : null,
                                        'bank_name' => $bank ? $bank->bank_name : null,
                                        'bank_code' => $bank ? $bank->bank_code : null,
                                        'account_number' => $bank ? $bank->account_number : null,
                                        'date' => $this->system_date(),
                                    ]);
                                    DB::table('request')->insert([
                                        'username' => $user->username,
                                        'message' => $request_message,
                                        'date' => $this->system_date(),
                                        'transid' => $transid,
                                        'status' => 0,
                                        'title' => 'REFERRAL WITHDRAWAL',
                                    ]);
                                    $user_msg = 'Withdrawal of ₦'.number_format($amount, 2).' placed — awaiting approval. Ref: '.$transid;
                                    DB::table('message')->insert([
                                        'username' => $user->username,
                                        'amount' => $amount,
                                        'message' => $user_msg,
                                        'oldbal' => $old_refbal,
                                        'newbal' => $new_refbal,
                                        'adex_date' => $this->system_date(),
                                        'plan_status' => 0,
                                        'transid' => $transid,
                                        'role' => 'referral earning',
                                    ]);
                                    DB::table('notif')->insert([
                                        'username' => $user->username,
                                        'message' => $user_msg,
                                        'date' => $this->system_date(),
                                        'adex' => 0,
                                    ]);
                                });

                                $user_msg = 'Withdrawal of ₦'.number_format($amount, 2).' placed — awaiting approval. Ref: '.$transid;
                                FcmPushNotifier::notifyUser($user->username, 'Withdrawal Placed', $user_msg, [
                                    'initialPageName' => 'transactionDetail',
                                    'transid' => $transid,
                                ]);
                                $admins = DB::table('user')->where(['status' => 1])->where(function ($query) {
                                    $query->where('type', 'ADMIN');
                                })->get();
                                $other_api = DB::table('other_api')->first();
                                $sms_sel = DB::table('bulksms_sel')->first();
                                $sms_provider = $sms_sel->bulksms ?? 'Hollatag';
                                foreach ($admins as $admin) {
                                    MailController::send_mail([
                                        'email' => $admin->email,
                                        'username' => $admin->username,
                                        'title' => 'Referral Withdrawal Request',
                                        'sender_mail' => $this->general()->app_email,
                                        'app_name' => $this->general()->app_name,
                                        'mes' => $admin_message,
                                    ], 'email.purchase');
                                    if (! empty($admin->phone)) {
                                        $sms_sent = false;
                                        if ($other_api && ! empty($other_api->hollatag_username)) {
                                            $ch = curl_init();
                                            curl_setopt($ch, CURLOPT_URL, 'https://sms.hollatags.com/api/send/');
                                            curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
                                                'user' => $other_api->hollatag_username,
                                                'pass' => $other_api->hollatag_password,
                                                'from' => env('APP_NAME'),
                                                'to' => $admin->phone,
                                                'msg' => $admin_message,
                                                'type' => 0,
                                            ]));
                                            curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
                                            curl_setopt($ch, CURLOPT_POST, 1);
                                            curl_exec($ch);
                                            curl_close($ch);
                                            $sms_sent = true;
                                        }
                                        if (! $sms_sent && $sms_provider === 'Msorg1') {
                                            $msorg_api = DB::table('msorg_api')->first();
                                            $web_api = DB::table('web_api')->first();
                                            if ($msorg_api && $web_api) {
                                                ApiSending::MSORG1Api([
                                                    'website_url' => $web_api->msorg_website1,
                                                    'endpoint' => $web_api->msorg_website1.'/api/send/',
                                                    'api_key' => $msorg_api->msorg1,
                                                ], [
                                                    'recetipient' => $admin->phone,
                                                    'message' => $admin_message,
                                                    'sender' => env('APP_NAME'),
                                                    'DND' => true,
                                                ]);
                                                $sms_sent = true;
                                            }
                                        }
                                        if (! $sms_sent && str_starts_with($sms_provider, 'Adex')) {
                                            $adex_api = DB::table('adex_api')->first();
                                            $web_api = DB::table('web_api')->first();
                                            $num = filter_var($sms_provider, FILTER_SANITIZE_NUMBER_INT);
                                            $username_key = 'adex'.$num.'_username';
                                            $password_key = 'adex'.$num.'_password';
                                            $website_key = 'adex_website'.$num;
                                            if ($adex_api && $web_api && ! empty($adex_api->$username_key)) {
                                                $access_token = base64_encode($adex_api->$username_key.':'.$adex_api->$password_key);
                                                ApiSending::AdexApi([
                                                    'website_url' => $web_api->$website_key,
                                                    'endpoint' => $web_api->$website_key.'/api/bulksms/',
                                                    'accessToken' => $access_token,
                                                ], [
                                                    'sender' => env('APP_NAME'),
                                                    'number' => $admin->phone,
                                                    'message' => $admin_message,
                                                ]);
                                            }
                                        }
                                    }
                                }

                                return response()->json([
                                    'status' => 'success',
                                    'transid' => $transid,
                                    'message' => 'Withdrawal placed — awaiting  approval',
                                ]);
                            }
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Referral withdrawal is not available right now',
                    ])->setStatusCode(403);
                }
            }
        } else {
            return redirect(env('ERROR_500'));

            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }

    public function getAdminReferralWithdrawal(Request $request, $token)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $check_user = DB::table('user')->where(['id' => $this->verifytoken($token), 'status' => 1])->where(function ($query) {
                $query->where('type', 'ADMIN');
            });
            if ($check_user->count() > 0) {
                if (! empty($request->search)) {
                    if ($request->status == 'ALL') {
                        return response()->json([
                            'withdrawals' => DB::table('referral_withdrawal')->Where(function ($query) use ($request) {
                                $query->orWhere('username', 'LIKE', "%$request->search%")->orWhere('name', 'LIKE', "%$request->search%")->orWhere('email', 'LIKE', "%$request->search%")->orWhere('phone', 'LIKE', "%$request->search%")->orWhere('transid', 'LIKE', "%$request->search%");
                            })->orderBy('id', 'desc')->paginate($request->adex),
                        ]);
                    } else {
                        return response()->json([
                            'withdrawals' => DB::table('referral_withdrawal')->where(['status' => $request->status])->Where(function ($query) use ($request) {
                                $query->orWhere('username', 'LIKE', "%$request->search%")->orWhere('name', 'LIKE', "%$request->search%")->orWhere('email', 'LIKE', "%$request->search%")->orWhere('phone', 'LIKE', "%$request->search%")->orWhere('transid', 'LIKE', "%$request->search%");
                            })->orderBy('id', 'desc')->paginate($request->adex),
                        ]);
                    }
                } else {
                    if ($request->status == 'ALL') {
                        return response()->json([
                            'withdrawals' => DB::table('referral_withdrawal')->orderBy('id', 'desc')->paginate($request->adex),
                        ]);
                    } else {
                        return response()->json([
                            'withdrawals' => DB::table('referral_withdrawal')->where(['status' => $request->status])->orderBy('id', 'desc')->paginate($request->adex),
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Not Authorised',
                ])->setStatusCode(403);
            }
        } else {
            return redirect(env('ERROR_500'));

            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }

    public function getAdminReferralCommissionTransaction(Request $request, $token)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $check_user = DB::table('user')->where(['id' => $this->verifytoken($token), 'status' => 1])->where(function ($query) {
                $query->where('type', 'ADMIN');
            });
            if ($check_user->count() > 0) {
                if (! empty($request->search)) {
                    return response()->json([
                        'commissions' => DB::table('commission_ref')->Where(function ($query) use ($request) {
                            $query->orWhere('username', 'LIKE', "%$request->search%")->orWhere('from_username', 'LIKE', "%$request->search%")->orWhere('message', 'LIKE', "%$request->search%")->orWhere('transid', 'LIKE', "%$request->search%")->orWhere('service', 'LIKE', "%$request->search%");
                        })->orderBy('id', 'desc')->paginate($request->adex),
                    ]);
                } else {
                    return response()->json([
                        'commissions' => DB::table('commission_ref')->orderBy('id', 'desc')->paginate($request->adex),
                    ]);
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Not Authorised',
                ])->setStatusCode(403);
            }
        } else {
            return redirect(env('ERROR_500'));

            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }

    public function approveReferralWithdrawal(Request $request, $token)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $check_user = DB::table('user')->where(['id' => $this->verifytoken($token), 'status' => 1])->where(function ($query) {
                $query->where('type', 'ADMIN');
            });
            if ($check_user->count() > 0) {
                $admin = $check_user->get()[0];
                $validator = Validator::make($request->all(), [
                    'transid' => 'required',
                    'status' => 'required|in:1,2',
                    'admin_channel' => 'nullable|in:wallet,bank',
                ]);
                if ($validator->fails()) {
                    return response()->json([
                        'status' => 403,
                        'message' => $validator->errors()->first(),
                    ])->setStatusCode(403);
                } else {
                    if (DB::table('referral_withdrawal')->where(['transid' => $request->transid, 'status' => 0])->count() == 1) {
                        $withdrawal = DB::table('referral_withdrawal')->where(['transid' => $request->transid, 'status' => 0])->first();
                        $admin_channel = $request->admin_channel ?? 'wallet';
                        $amount = (float) $withdrawal->amount;

                        if ($request->status == 2) {
                            // Declined — refund the reserved refbal back to the user
                            DB::transaction(function () use ($request, $withdrawal, $admin, $admin_channel, $amount) {
                                $target_user = DB::table('user')->where(['username' => $withdrawal->username, 'status' => 1])->lockForUpdate()->first();
                                if ($target_user) {
                                    $old_refbal = (float) $target_user->refbal;
                                    $new_refbal = $old_refbal + $amount;
                                    DB::table('user')->where('username', $withdrawal->username)->update(['refbal' => $new_refbal]);
                                    DB::table('message')->where(['transid' => $withdrawal->transid, 'plan_status' => 0])->whereIn('role', ['referral earning', 'earning'])->update(['plan_status' => 2, 'message' => 'Referral withdrawal of ₦'.number_format($amount, 2).' declined — balance refunded', 'newbal' => $new_refbal, 'adex_date' => $this->system_date()]);
                                    DB::table('notif')->insert(['username' => $withdrawal->username, 'message' => 'Referral withdrawal of ₦'.number_format($amount, 2).' declined — balance refunded to your referral wallet', 'date' => $this->system_date(), 'adex' => 0]);
                                }
                                DB::table('referral_withdrawal')->where('transid', $request->transid)->update(['status' => 2, 'approved_by' => $admin->username, 'admin_channel' => $admin_channel, 'approved_date' => $this->system_date()]);
                            });

                            return response()->json([
                                'status' => 'success',
                                'message' => 'Referral withdrawal declined and balance refunded',
                            ]);
                        } else {
                            if (DB::table('user')->where(['username' => $withdrawal->username, 'status' => 1])->count() == 1) {
                                DB::transaction(function () use ($request, $withdrawal, $admin, $admin_channel, $amount) {
                                    $target_user = DB::table('user')->where(['username' => $withdrawal->username, 'status' => 1])->lockForUpdate()->first();
                                    $messageUpdate = [
                                        'plan_status' => 1,
                                        'message' => 'Referral withdrawal of ₦'.number_format($amount, 2).' approved — '.($admin_channel == 'wallet' ? 'credited to wallet' : 'bank transfer paid'),
                                        'adex_date' => $this->system_date(),
                                    ];
                                    if ($admin_channel == 'wallet') {
                                        $oldbal = (float) $target_user->bal;
                                        $newbal = $oldbal + $amount;
                                        DB::table('user')->where('username', $withdrawal->username)->update(['bal' => $newbal]);
                                        $messageUpdate['oldbal'] = $oldbal;
                                        $messageUpdate['newbal'] = $newbal;
                                    }
                                    DB::table('message')
                                        ->where(['transid' => $withdrawal->transid, 'plan_status' => 0])
                                        ->whereIn('role', ['referral earning', 'earning'])
                                        ->update($messageUpdate);
                                    DB::table('referral_withdrawal')->where('transid', $request->transid)->update(['status' => 1, 'approved_by' => $admin->username, 'admin_channel' => $admin_channel, 'approved_date' => $this->system_date()]);
                                    DB::table('notif')->insert(['username' => $withdrawal->username, 'message' => 'Referral withdrawal of ₦'.number_format($amount, 2).' approved', 'date' => $this->system_date(), 'adex' => 0]);
                                });

                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'Referral withdrawal approved',
                                ]);
                            } else {
                                return response()->json([
                                    'status' => 403,
                                    'message' => 'User not found',
                                ])->setStatusCode(403);
                            }
                        }
                    } else {
                        return response()->json([
                            'status' => 403,
                            'message' => 'Pending withdrawal not found',
                        ])->setStatusCode(403);
                    }
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Not Authorised',
                ])->setStatusCode(403);
            }
        } else {
            return redirect(env('ERROR_500'));

            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }
}
