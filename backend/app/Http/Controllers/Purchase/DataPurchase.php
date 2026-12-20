<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use App\Services\DataPlanApiRoutingService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class DataPurchase extends Controller
{
    public function BuyData(Request $request)
    {
        // check where the response coming from
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $validator = Validator::make($request->all(), [
                'network' => 'required',
                'phone' => 'required|numeric|digits:11',
                'bypass' => 'required',
                'data_plan' => 'required'
            ], [
                'network.required' => 'Network Id Required',
                'phone.required' => 'Phone Number Required',
                'phone.digits' => 'Phone Number Digits Must Be 11',
                'data_plan.required' => 'Data Plan ID Required'
            ]);
            $system = env('APP_NAME');
            $transid = $this->purchase_ref('DATA_');
            if ($this->core()->allow_pin == 1) {
                // transaction pin required
                $check = DB::table('user')->where(['id' => $this->verifytoken($request->token), 'pin' => $request->pin]);
                if ($check->count() == 1) {
                    $det = $check->first();
                    $accessToken = $det->apikey;
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid Transaction Pin'
                    ])->setStatusCode(403);
                }
            } else {
                // transaction pin not required
                $check = DB::table('user')->where(['id' => $this->verifytoken($request->token)]);
                if ($check->count() == 1) {
                    $det = $check->first();
                    $accessToken = $det->apikey;
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'An Error Occur'
                    ])->setStatusCode(403);
                }
            }
            //
        } else if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'network' => 'required',
                'phone' => 'required|numeric|digits:11',
                'bypass' => 'required',
                'data_plan' => 'required',
                'user_id' => 'required'
            ]);
            $system = 'APP';
            $transid = $this->purchase_ref('DATA_');
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->count() == 1) {
                $d_token = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
                $accessToken = $d_token->apikey;
            } else {
                $accessToken = 'null';
            }
        } else {
            $validator = Validator::make($request->all(), [
                'network' => 'required',
                'phone' => 'required|numeric|digits:11',
                'bypass' => 'required',
                'data_plan' => 'required',
                'request-id' => 'required|unique:data,transid'
            ]);
            $system = 'API';
            $id = 'request-id';
            $transid = $request->$id;
            $d_token = $request->header('Authorization');
            $accessToken = trim(str_replace('Token', '', $d_token));
        }
        // now cary out the transaction
        if (!empty($accessToken)) {
            // check if the user is verified
            $user_check = DB::table('user')->where(['apikey' => $accessToken, 'status' => 1]);
            if ($user_check->count() == 1) {
                $user = $user_check->first();
                if (DB::table('block')->where(['number' => $request->phone])->count() == 0) {
                    // declear user type
                    if ($user->type == 'SMART') {
                        $user_type = 'smart';
                    } else if ($user->type == 'AGENT') {
                        $user_type = 'agent';
                    } else if ($user->type == 'AWUF') {
                        $user_type = 'awuf';
                    } else if ($user->type == 'API') {
                        $user_type = 'api';
                    } else {
                        $user_type = 'special';
                    }
                    if ($validator->fails()) {
                        return response()->json([
                            'message' => $validator->errors()->first(),
                            'status' => 'fail'
                        ])->setStatusCode(403);
                    } else {
                        // now where transaction begins
                        if (DB::table('data')->where('transid', $transid)->count() == 0 && DB::table('message')->where('transid', $transid)->count() == 0) {
                            // declare all variable
                            $network = $request->network;
                            $phone = $request->phone;
                            if ($request->bypass == 'true' || $request->bypass == true) {
                                $bypass = true;
                            } else {
                                $bypass = false;
                            }
                            $plan_id = $request->data_plan;
                            // check if network exits before
                            if (DB::table('network')->where('plan_id', $network)->count() == 1) {
                                // network details
                                $network_d = DB::table('network')->where('plan_id', $network)->first();
                                if (DB::table('data_plan')->where(['network' => $network_d->network, 'plan_id' => $plan_id, 'plan_status' => 1])->count() == 1) {
                                    // pland details
                                    $plan_d = DB::table('data_plan')->where(['network' => $network_d->network, 'plan_id' => $plan_id, 'plan_status' => 1])->first();
                                    // lock services
                                    if ($plan_d->plan_type == 'GIFTING') {
                                        $adex_lock = 'network_g';
                                        if ($network_d->network == '9MOBILE') {
                                            $wallet_bal = 'mobile_g_bal';
                                            $vending = 'mobile_g';
                                        } else {
                                            $wallet_bal = strtolower($network_d->network) . '_g_bal';
                                            $vending = strtolower($network_d->network) . '_g';
                                        }
                                    } else if ($plan_d->plan_type == 'COOPERATE GIFTING') {
                                        $adex_lock = 'network_cg';
                                        if ($network_d->network == '9MOBILE') {
                                            $wallet_bal = 'mobile_cg_bal';
                                            $vending = 'mobile_cg';
                                        } else {
                                            $wallet_bal = strtolower($network_d->network) . '_cg_bal';
                                            $vending = strtolower($network_d->network) . '_cg';
                                        }
                                    } else if ($plan_d->plan_type == 'SME') {
                                        $adex_lock = 'network_sme';
                                        if ($network_d->network == '9MOBILE') {
                                            $wallet_bal = 'mobile_sme_bal';
                                            $vending = 'mobile_sme';
                                        } else {
                                            $wallet_bal = strtolower($network_d->network) . '_sme_bal';
                                            $vending = strtolower($network_d->network) . '_sme';
                                        }
                                    } else {
                                        $adex_lock = null;
                                        $wallet_bal = null;
                                        $vending = null;
                                    }
                                    if (!empty($adex_lock)) {
                                        if ($network_d->$adex_lock == 1) {
                                            if (substr($phone, 0, 1) == 0) {
                                                // check number
                                                if ($bypass == false) {
                                                    $validate = substr($phone, 0, 4);
                                                    if ($network_d->network == 'MTN') {
                                                        if (strpos(' 0702 0703 0704 0706 0707 0803 0806 0810 0813 0814 0816 0903 0906 0910 0913 0916 ', $validate) == FALSE || strlen($phone) != 11) {
                                                            return response()->json([
                                                                'status' => 'fail',
                                                                'message' => 'This is not a MTN Number => ' . $phone
                                                            ])->setStatusCode(403);
                                                        } else {
                                                            $adex_bypass = true;
                                                        }
                                                    } else if ($network_d->network == 'GLO') {
                                                        if (strpos(' 0705 0805 0807 0811 0815 0905 0915 ', $validate) == FALSE || strlen($phone) != 11) {
                                                            return response()->json([
                                                                'status' => 'fail',
                                                                'message' => 'This is not a GLO Number =>' . $phone
                                                            ])->setStatusCode(403);
                                                        } else {
                                                            $adex_bypass = true;
                                                        }
                                                    } else if ($network_d->network == 'AIRTEL') {
                                                        if (strpos(' 0701 0708 0802 0808 0812 0901 0902 0904 0907 0911 0912 ', $validate) == FALSE || strlen($phone) != 11) {
                                                            return response()->json([
                                                                'status' => 'fail',
                                                                'message' => 'This is not a AIRTEL Number => ' . $phone
                                                            ])->setStatusCode(403);
                                                        } else {
                                                            $adex_bypass = true;
                                                        }
                                                    } else if ($network_d->network == '9MOBILE') {
                                                        if (strpos(' 0809 0817 0818 0908 0909 ', $validate) == FALSE || strlen($phone) != 11) {
                                                            return response()->json([
                                                                'status' => 'fail',
                                                                'message' => 'This is not a 9MOBILE Number => ' . $phone
                                                            ])->setStatusCode(403);
                                                        } else {
                                                            $adex_bypass = true;
                                                        }
                                                    } else {
                                                        return response()->json([
                                                            'status' => 'fail',
                                                            'message' => 'Unable to get Network Name'
                                                        ])->setStatusCode(403);
                                                    }
                                                } else {
                                                    $adex_bypass = true;
                                                }
                                                // if bypassed
                                                if ($adex_bypass == true) {
                                                    // check user daly limit
                                                    $all_limit = DB::table('message')->where(['username' => $user->username])->where(function ($query) {
                                                        $query->where('role', '!=', 'credit');
                                                        $query->where('role', '!=', 'debit');
                                                        $query->where('role', '!=', 'upgrade');
                                                        $query->where('plan_status', '!=', 2);
                                                    })->where('adex_date', '>=', Carbon::now('Africa/Lagos'))->sum('amount');
                                                    if ($this->core()->allow_limit == 1 && $user->kyc == 0) {
                                                        if ($all_limit + $plan_d->$user_type <= $user->user_limit) {
                                                            $adex_new_go = true;
                                                        } else {
                                                            $adex_new_go = false;
                                                        }
                                                    } else {
                                                        $adex_new_go = true;
                                                    }

                                                    if ($adex_new_go == true) {
                                                        // check network vending
                                                        if (DB::table('wallet_funding')->where('username', $user->username)->count() == 1) {
                                                            $wallet_store = DB::table('wallet_funding')->where('username', $user->username)->first();
                                                            if (!empty($vending)) {
                                                                if (!empty($wallet_bal)) {
                                                                    if ($this->core()->stock == 1) {
                                                                        if ($wallet_store->$vending == 1) {
                                                                            $vending_system = strtoupper($vending);
                                                                            $user_balance = $wallet_store->$wallet_bal;
                                                                        } else {
                                                                            $vending_system = 'wallet';
                                                                            $user_balance = $user->bal;
                                                                        }
                                                                    } else {
                                                                        $user_balance = $user->bal;
                                                                        $vending_system = 'wallet';
                                                                    }

                                                                    // checking if amount plan is decleared
                                                                    if (!empty($plan_d->$user_type)) {
                                                                        if (is_numeric($user_balance)) {
                                                                            $plan_price = round((float) $plan_d->$user_type, 2);
                                                                            $user_balance = round((float) $user_balance, 2);
                                                                            if ($user_balance > 0) {
                                                                                if ($user_balance >= $plan_price) {
                                                                                    $trans_date = $this->system_date();
                                                                                    try {
                                                                                        $debitResult = DB::transaction(function () use ($user, $plan_d, $plan_price, $vending_system, $wallet_bal, $network_d, $phone, $transid, $system, $trans_date) {
                                                                                            if ($vending_system == 'wallet') {
                                                                                                $fresh = DB::table('user')->where('id', $user->id)->lockForUpdate()->first();
                                                                                                $current_bal = round((float) $fresh->bal, 2);
                                                                                            } else {
                                                                                                $fresh = DB::table('wallet_funding')->where('username', $user->username)->lockForUpdate()->first();
                                                                                                $current_bal = round((float) $fresh->$wallet_bal, 2);
                                                                                            }
                                                                                            if ($current_bal < $plan_price) {
                                                                                                return ['status' => 'insufficient', 'bal' => $current_bal];
                                                                                            }
                                                                                            if (DB::table('data')->where('transid', $transid)->exists() || DB::table('message')->where('transid', $transid)->exists()) {
                                                                                                return ['status' => 'duplicate'];
                                                                                            }
                                                                                            $new_bal = round($current_bal - $plan_price, 2);
                                                                                            if ($vending_system == 'wallet') {
                                                                                                DB::table('user')->where('id', $user->id)->update(['bal' => $new_bal]);
                                                                                            } else {
                                                                                                DB::table('wallet_funding')->where('username', $user->username)->update([$wallet_bal => $new_bal]);
                                                                                            }

                                                                                            $trans_history = [
                                                                                                'username' => $user->username,
                                                                                                'amount' => $plan_price,
                                                                                                'message' => 'Transaction on process ' . $network_d->network . ' ' . $plan_d->plan_type . ' ' . $plan_d->plan_name . $plan_d->plan_size . ' to ' . $phone,
                                                                                                'oldbal' => $current_bal,
                                                                                                'newbal' => $new_bal,
                                                                                                'adex_date' => $trans_date,
                                                                                                'plan_status' => 0,
                                                                                                'transid' => $transid,
                                                                                                'role' => 'data'
                                                                                            ];
                                                                                            $data_trans = [
                                                                                                'username' => $user->username,
                                                                                                'network_type' => $plan_d->plan_type,
                                                                                                'network' => $network_d->network,
                                                                                                'plan_name' => $plan_d->plan_name . $plan_d->plan_size,
                                                                                                'amount' => $plan_price,
                                                                                                'plan_status' => 0,
                                                                                                'transid' => $transid,
                                                                                                'plan_phone' => $phone,
                                                                                                'plan_date' => $trans_date,
                                                                                                'oldbal' => $current_bal,
                                                                                                'newbal' => $new_bal,
                                                                                                'system' => $system,
                                                                                                'wallet' => $vending_system
                                                                                            ];
                                                                                            DB::table('message')->insert($trans_history);
                                                                                            DB::table('data')->insert($data_trans);

                                                                                            return ['status' => 'ok', 'old_bal' => $current_bal, 'new_bal' => $new_bal];
                                                                                        });
                                                                                    } catch (\Illuminate\Database\QueryException $e) {
                                                                                        if ((int) ($e->errorInfo[1] ?? 0) === 1062 || (string) $e->getCode() === '23000') {
                                                                                            return response()->json([
                                                                                                'status' => 'fail',
                                                                                                'message' => 'Request ID Exits Before'
                                                                                            ])->setStatusCode(403);
                                                                                        }
                                                                                        return response()->json([
                                                                                            'status' => 'fail',
                                                                                            'message' => 'Server Down Try Again Later'
                                                                                        ])->setStatusCode(403);
                                                                                    } catch (\Throwable $e) {
                                                                                        return response()->json([
                                                                                            'status' => 'fail',
                                                                                            'message' => 'Server Down Try Again Later'
                                                                                        ])->setStatusCode(403);
                                                                                    }

                                                                                    if ($debitResult['status'] === 'insufficient') {
                                                                                        return response()->json([
                                                                                            'status' => 'fail',
                                                                                            'message' => 'Insufficient Account Kindly Fund Your ' . ($vending_system == 'wallet' ? '' : $vending_system) . ' Wallet => ₦' . number_format($debitResult['bal'], 2)
                                                                                        ])->setStatusCode(403);
                                                                                    }
                                                                                    if ($debitResult['status'] === 'duplicate') {
                                                                                        return response()->json([
                                                                                            'status' => 'fail',
                                                                                            'message' => 'Request ID Exits Before'
                                                                                        ])->setStatusCode(403);
                                                                                    }

                                                                                    $user_balance = $debitResult['old_bal'];
                                                                                    $debit = $debitResult['new_bal'];
                                                                                    $adex_debit = true;
                                                                                    if ($adex_debit) {
                                                                                            // purchase data now
                                                                                            $sending_data = [
                                                                                                'purchase_plan' => $request->data_plan,
                                                                                                'transid' => $transid,
                                                                                                'username' => $user->username
                                                                                            ];
                                                                                            $adexm = new DataSend();

                                                                                            $routingService = new DataPlanApiRoutingService();
                                                                                            $planSize = $routingService->extractPlanSize($plan_d->plan_name . $plan_d->plan_size);
                                                                                            $allProviders = $routingService->getAllApiProviders(
                                                                                                $network_d->network,
                                                                                                $plan_id,
                                                                                                $plan_d->plan_type,
                                                                                                $planSize,
                                                                                                $vending
                                                                                            );

                                                                                            $response = null;
                                                                                            $provider_attempted = false;
                                                                                            foreach ($allProviders as $provider) {
                                                                                                if (!method_exists($adexm, $provider)) {
                                                                                                    continue;
                                                                                                }
                                                                                                $provider_attempted = true;
                                                                                                $response = $adexm->$provider($sending_data);
                                                                                                // Only try failover when the provider explicitly returned 'fail'.
                                                                                                // Stop on 'success', 'process', or null (read timeout after sending) to avoid double-vending.
                                                                                                if ($response !== 'fail') {
                                                                                                    break;
                                                                                                }
                                                                                            }
                                                                                            if (!$provider_attempted) {
                                                                                                $response = 'fail';
                                                                                            }
                                                                                            if (!empty($response)) {
                                                                                                if ($response == 'success') {
                                                                                                    $data_response = DB::table('data')->where(['transid' => $transid])->first();
                                                                                                    if ($data_response->api_response != null) {
                                                                                                        $api_response = $data_response->api_response;
                                                                                                    } else {
                                                                                                        $api_response = null;
                                                                                                    }

                                                                                                    // fake real time response
                                                                                                    if ($network_d->network == 'AIRTEL') {
                                                                                                        $message = 'You have been gifted ' . $plan_d->plan_name . $plan_d->plan_size . ' of Data from';
                                                                                                    } else if ($network_d->network == 'MTN' && $plan_d->plan_type == 'SME') {
                                                                                                        $message = 'Dear Customer, You have successfully shared ' . $plan_d->plan_name . $plan_d->plan_size . ' Data to 234' . substr($phone, -10);
                                                                                                    } else if ($network_d->network == 'MTN' && $plan_d->plan_type == 'COOPERATE GIFTING') {
                                                                                                        $message = 'Dear Customer, You have gifted ' . $plan_d->plan_name . $plan_d->plan_size . ' Data to 234' . substr($phone, -10) . ', please dial *323*4# to check your balance. Thankyou.';
                                                                                                    } else if ($network_d->network == 'MTN' && $plan_d->plan_type == 'GIFTING') {
                                                                                                        $message = 'Yello! You have gifted ' . $plan_d->plan_name . $plan_d->plan_size . ' to 234' . substr($phone, -10) . '. Share link https://mtnapp.page.link/myMTNNGApp with 234' . substr($phone, -10) . ' to download the new MyMTN app for exciting offers.';
                                                                                                    } else if ($network_d->network == 'GLO') {
                                                                                                        $message = 'You have successfully gifted ' . $plan_d->plan_name . $plan_d->plan_size . ' Oneoff to 234' . substr($phone, -10);
                                                                                                    } else {
                                                                                                        $message = 'You have been gifted ' . $plan_d->plan_name . $plan_d->plan_size;
                                                                                                    }
                                                                                                    // state success transaction
                                                                                                    DB::table('message')->where(['username' => $user->username, 'transid' => $transid])->update(['plan_status' => 1, 'message' => $message]);
                                                                                                    DB::table('data')->where(['username' => $user->username, 'transid' => $transid])->update([
                                                                                                        'plan_status' => 1,
                                                                                                    ]);

                                                                                                    (new \App\Http\Controllers\API\ReferralCommissionController)->credit(
                                                                                                        $user,
                                                                                                        (float) $plan_d->$user_type,
                                                                                                        'data',
                                                                                                        $transid
                                                                                                    );

                                                                                                    if ($api_response && !empty($user->webhook)) {
                                                                                                        $ch = curl_init();
                                                                                                        curl_setopt($ch, CURLOPT_URL, $user->webhook);
                                                                                                        curl_setopt($ch, CURLOPT_POST, 1);
                                                                                                        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['status' => 'success', 'request-id' => $transid, 'response' => $api_response]));  // Post Fields
                                                                                                        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                                                                                                        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
                                                                                                        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
                                                                                                        curl_exec($ch);
                                                                                                        curl_close($ch);
                                                                                                    }

                                                                                                    return response()->json([
                                                                                                        'network' => $network_d->network,
                                                                                                        'request-id' => $transid,
                                                                                                        'amount' => $plan_d->$user_type,
                                                                                                        'dataplan' => $plan_d->plan_name . $plan_d->plan_size,
                                                                                                        'status' => 'success',
                                                                                                        'transid' => $transid,
                                                                                                        'message' => $message,
                                                                                                        'phone_number' => $phone,
                                                                                                        'oldbal' => $user_balance,
                                                                                                        'newbal' => $debit,
                                                                                                        'system' => $system,
                                                                                                        'plan_type' => $plan_d->plan_type,
                                                                                                        'wallet_vending' => $vending_system,
                                                                                                        'response' => $api_response
                                                                                                    ]);
                                                                                                } else if ($response == 'process') {
                                                                                                    return response()->json([
                                                                                                        'network' => $network_d->network,
                                                                                                        'request-id' => $transid,
                                                                                                        'amount' => $plan_d->$user_type,
                                                                                                        'dataplan' => $plan_d->plan_name . $plan_d->plan_size,
                                                                                                        'status' => 'process',
                                                                                                        'message' => 'Transaction on process ' . $network_d->network . ' ' . $plan_d->plan_type . ' ' . $plan_d->plan_name . $plan_d->plan_size . ' to ' . $phone,
                                                                                                        'phone_number' => $phone,
                                                                                                        'oldbal' => $user_balance,
                                                                                                        'newbal' => $debit,
                                                                                                        'system' => $system,
                                                                                                        'wallet_vending' => $vending_system,
                                                                                                        'plan_type' => $plan_d->plan_type,
                                                                                                    ]);
                                                                                                } else if ($response == 'fail') {
                                                                                                    $refund_bal = DB::transaction(function () use ($user, $transid, $plan_d, $plan_price, $vending_system, $wallet_bal, $network_d, $phone) {
                                                                                                        // Atomic claim: only ONE worker can flip plan_status 0 -> 2.
                                                                                                        // If another worker (e.g. a provider webhook) already did it, $claimed = 0 and we skip the refund.
                                                                                                        $claimed = DB::table('data')
                                                                                                            ->where('username', $user->username)
                                                                                                            ->where('transid', $transid)
                                                                                                            ->where('plan_status', 0)
                                                                                                            ->update(['plan_status' => 2]);

                                                                                                        if ($claimed > 0) {
                                                                                                            if ($vending_system == 'wallet') {
                                                                                                                $locked_user = DB::table('user')->where('id', $user->id)->lockForUpdate()->first();
                                                                                                                $old_refund_bal = round((float) $locked_user->bal, 2);
                                                                                                                $bal = round($old_refund_bal + $plan_price, 2);
                                                                                                                DB::table('user')->where('id', $user->id)->update(['bal' => $bal]);
                                                                                                            } else {
                                                                                                                $locked_wallet = DB::table('wallet_funding')->where('username', $user->username)->lockForUpdate()->first();
                                                                                                                $old_refund_bal = round((float) $locked_wallet->$wallet_bal, 2);
                                                                                                                $bal = round($old_refund_bal + $plan_price, 2);
                                                                                                                DB::table('wallet_funding')->where('username', $user->username)->update([$wallet_bal => $bal]);
                                                                                                            }

                                                                                                            DB::table('data')->where(['username' => $user->username, 'transid' => $transid])->update(['oldbal' => $old_refund_bal, 'newbal' => $bal]);
                                                                                                            DB::table('message')->where(['username' => $user->username, 'transid' => $transid])->update(['plan_status' => 2, 'oldbal' => $old_refund_bal, 'newbal' => $bal, 'message' => 'Transaction  fail ' . $network_d->network . ' ' . $plan_d->plan_type . ' ' . $plan_d->plan_name . $plan_d->plan_size . ' to ' . $phone]);
                                                                                                        } else {
                                                                                                            if ($vending_system == 'wallet') {
                                                                                                                $bal = round((float) DB::table('user')->where('id', $user->id)->value('bal'), 2);
                                                                                                            } else {
                                                                                                                $bal = round((float) DB::table('wallet_funding')->where('username', $user->username)->value($wallet_bal), 2);
                                                                                                            }
                                                                                                        }

                                                                                                        return $bal;
                                                                                                    });

                                                                                                    $data_response = DB::table('data')->where(['transid' => $transid])->first();
                                                                                                    if ($data_response && $data_response->api_response != null) {
                                                                                                        $api_response = $data_response->api_response;
                                                                                                    } else {
                                                                                                        $api_response = null;
                                                                                                    }

                                                                                                    if ($api_response && !empty($user->webhook)) {
                                                                                                        $ch = curl_init();
                                                                                                        curl_setopt($ch, CURLOPT_URL, $user->webhook);
                                                                                                        curl_setopt($ch, CURLOPT_POST, 1);
                                                                                                        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['status' => 'fail', 'request-id' => $transid, 'response' => $api_response]));  // Post Fields
                                                                                                        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                                                                                                        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
                                                                                                        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
                                                                                                        curl_exec($ch);
                                                                                                        curl_close($ch);
                                                                                                    }

                                                                                                    return response()->json([
                                                                                                        'network' => $network_d->network,
                                                                                                        'request-id' => $transid,
                                                                                                        'amount' => $plan_d->$user_type,
                                                                                                        'dataplan' => $plan_d->plan_name . $plan_d->plan_size,
                                                                                                        'status' => 'fail',
                                                                                                        'message' => 'Transaction  fail ' . $network_d->network . ' ' . $plan_d->plan_type . ' ' . $plan_d->plan_name . $plan_d->plan_size . ' to ' . $phone,
                                                                                                        'phone_number' => $phone,
                                                                                                        'oldbal' => $user_balance,
                                                                                                        'newbal' => $refund_bal,
                                                                                                        'system' => $system,
                                                                                                        'plan_type' => $plan_d->plan_type,
                                                                                                        'wallet_vending' => $vending_system,
                                                                                                        'response' => $api_response
                                                                                                    ]);
                                                                                                } else {
                                                                                                    return response()->json([
                                                                                                        'network' => $network_d->network,
                                                                                                        'request-id' => $transid,
                                                                                                        'amount' => $plan_d->$user_type,
                                                                                                        'dataplan' => $plan_d->plan_name . $plan_d->plan_size,
                                                                                                        'status' => 'process',
                                                                                                        'message' => 'Transaction on process ' . $network_d->network . ' ' . $plan_d->plan_type . ' ' . $plan_d->plan_name . $plan_d->plan_size . ' to ' . $phone,
                                                                                                        'phone_number' => $phone,
                                                                                                        'oldbal' => $user_balance,
                                                                                                        'newbal' => $debit,
                                                                                                        'system' => $system,
                                                                                                        'wallet_vending' => $vending_system,
                                                                                                        'plan_type' => $plan_d->plan_type,
                                                                                                    ]);
                                                                                                }
                                                                                            } else {
                                                                                                return response()->json([
                                                                                                    'network' => $network_d->network,
                                                                                                    'request-id' => $transid,
                                                                                                    'amount' => $plan_d->$user_type,
                                                                                                    'dataplan' => $plan_d->plan_name . $plan_d->plan_size,
                                                                                                    'status' => 'process',
                                                                                                    'message' => 'Transaction on process ' . $network_d->network . ' ' . $plan_d->plan_type . ' ' . $plan_d->plan_name . $plan_d->plan_size . ' to ' . $phone,
                                                                                                    'phone_number' => $phone,
                                                                                                    'oldbal' => $user_balance,
                                                                                                    'newbal' => $debit,
                                                                                                    'system' => $system,
                                                                                                    'wallet_vending' => $vending_system,
                                                                                                    'plan_type' => $plan_d->plan_type,
                                                                                                ]);
                                                                                            }
                                                                                    } else {
                                                                                        return response()->json([
                                                                                            'status' => 'fail',
                                                                                            'message' => 'Unable To Debit User Account'
                                                                                        ])->setStatusCode(403);
                                                                                    }
                                                                                } else {
                                                                                    return response()->json([
                                                                                        'status' => 'fail',
                                                                                        'message' => 'Insufficient Account Kindly Fund Your ' . ($vending_system == 'wallet' ? '' : $vending_system) . ' Wallet => ₦' . number_format($user_balance, 2)
                                                                                    ])->setStatusCode(403);
                                                                                }
                                                                            } else {
                                                                                return response()->json([
                                                                                    'status' => 'fail',
                                                                                    'message' => 'Insufficient Account Kindly Fund Your ' . ($vending_system == 'wallet' ? '' : $vending_system) . ' Wallet => ₦' . number_format($user_balance, 2)
                                                                                ])->setStatusCode(403);
                                                                            }
                                                                        } else {
                                                                            return response()->json([
                                                                                'status' => 'fail',
                                                                                'message' => 'Invalid Account Balance'
                                                                            ])->setStatusCode(403);
                                                                        }
                                                                    } else {
                                                                        return response()->json([
                                                                            'status' => 'fail',
                                                                            'message' => 'Unable to Detect Amount'
                                                                        ])->setStatusCode(403);
                                                                    }
                                                                } else {
                                                                    return response()->json([
                                                                        'status' => 'fail',
                                                                        'message' => 'Unable to Get Wallet Store Balance'
                                                                    ])->setStatusCode(403);
                                                                }
                                                            } else {
                                                                return response()->json([
                                                                    'status' => 'fail',
                                                                    'message' => 'Unable to Get Vending Store'
                                                                ])->setStatusCode(403);
                                                            }
                                                        } else {
                                                            return response()->json([
                                                                'status' => 'fail',
                                                                'message' => 'Try and Login To Our Website First'
                                                            ])->setStatusCode(403);
                                                        }
                                                    } else {
                                                        return response()->json([
                                                            'status' => 'fail',
                                                            'message' => 'You have Reach Daily Transaction Limit Kindly Message the Admin To Upgrade Your Account'
                                                        ])->setStatusCode(403);
                                                    }
                                                } else {
                                                    return response()->json([
                                                        'status' => 'fail',
                                                        'message' => 'Unable to Bypass Number'
                                                    ])->setStatusCode(403);
                                                }
                                            } else {
                                                return response()->json([
                                                    'status' => 'fail',
                                                    'message' => 'Invalid Phone Number ' . $phone
                                                ])->setStatusCode(403);
                                            }
                                        } else {
                                            return response()->json([
                                                'status' => 'fail',
                                                'message' => $network_d->network . ' ' . $plan_d->plan_type . ' is not available right now'
                                            ])->setStatusCode(403);
                                        }
                                    } else {
                                        return response()->json([
                                            'status' => 'fail',
                                            'message' => 'Unable to detect lock service'
                                        ])->setStatusCode(403);
                                    }
                                } else {
                                    return response()->json([
                                        'status' => 'fail',
                                        'message' => 'Invalid Data Plan ID and Network'
                                    ])->setStatusCode(403);
                                }
                            } else {
                                return response()->json([
                                    'status' => 'fail',
                                    'message' => 'Network ID invalid'
                                ])->setStatusCode(403);
                            }
                        } else {
                            return response()->json([
                                'status' => 'fail',
                                'message' => 'Request ID Exits Before'
                            ])->setStatusCode(403);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Phone Number Blocked'
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'Invalid AccessToken Or Access Denial'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 'fail',
                'message' => 'AccessToken Required'
            ])->setStatusCode(403);
        }
    }
}
