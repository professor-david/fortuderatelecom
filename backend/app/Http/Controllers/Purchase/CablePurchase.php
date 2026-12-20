<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;


class  CablePurchase extends Controller
{

    public function BuyCable(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $validator = Validator::make($request->all(), [
                'cable' => 'required',
                'iuc' => 'required',
                'bypass' => 'boolean|required',
                'cable_plan' => 'required',
            ]);
            $system = env('APP_NAME');
            $transid = $this->purchase_ref('CABLE_');
            if ($this->core()->allow_pin == 1) {
                // transaction pin required
                $check = DB::table('user')->where(['id' => $this->verifytoken($request->token), 'pin' => $request->pin]);
                if ($check->count() == 1) {
                    $det = $check->first();
                    $accessToken =  $det->apikey;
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
                    $accessToken =  $det->apikey;
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'An Error Occur'
                    ])->setStatusCode(403);
                }
            }
        } else if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {

            // api verification
            $validator = Validator::make($request->all(), [
                'cable' => 'required',
                'iuc' => 'required',
                'bypass' => 'required',
                'cable_plan' => 'required',
            ]);
            $system = "APP";
            $transid = $this->purchase_ref('Cable_');
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->count() == 1) {
                $d_token = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
                $accessToken = $d_token->apikey;
            } else {
                $accessToken = 'null';
            }
        } else {
            // api verification
            $validator = Validator::make($request->all(), [
                'cable' => 'required',
                'iuc' => 'required',
                'bypass' => 'required',
                'cable_plan' => 'required',
                'request-id' => 'required|unique:cable,transid'
            ]);
            $system = "API";
            $id = "request-id";
            $transid = $request->$id;
            $d_token = $request->header('Authorization');
            $accessToken = trim(str_replace("Token", "", $d_token));
        }
        // carry out transaction
        if ($accessToken) {
            if ($validator->fails()) {
                return response()->json([
                    'message' => $validator->errors()->first(),
                    'status' => 'fail'
                ])->setStatusCode(403);
            } else {
                $user_check = DB::table('user')->where(['apikey' => $accessToken, 'status' => 1]);
                if ($user_check->count() == 1) {
                    $user = $user_check->first();
                    if (DB::table('block')->where(['number' => $request->iuc])->count() == 0) {
                        if (DB::table('cable_id')->where('id', $request->cable)->count() == 1) {
                            if (DB::table('cable')->where('transid', $transid)->count() == 0 and DB::table('message')->where('transid', $transid)->count() == 0) {
                                $cable = DB::table('cable_id')->where('plan_id', $request->cable)->first();
                             //Id
                                $cable_name = strtolower($cable->cable_name);
                                if (DB::table('cable_plan')->where(['plan_id' => $request->cable_plan, 'cable_name' => $cable->cable_name, 'plan_status' => 1])->count() == 1) {
                                    $cable_plan = DB::table('cable_plan')->where(['plan_id' => $request->cable_plan, 'cable_name' => $cable->cable_name])->first();
                                    // check if lock
                                    $cable_lock = DB::table('cable_result_lock')->first();
                                    if ($cable_lock->$cable_name == 1) {
                                        if (is_numeric($user->bal)) {
                                            if ($user->bal > 0) {
                                                $all_limit = DB::table('message')->where(['username' => $user->username])->where(function ($query) {
                                                    $query->where('role', '!=', 'credit');
                                                    $query->where('role', '!=', 'debit');
                                                    $query->where('role', '!=', 'upgrade');
                                                    $query->where('plan_status', '!=', 2);
                                                })->whereDate('adex_date',  Carbon::now("Africa/Lagos"))->sum('amount');
                                                if ($this->core()->allow_limit == 1 && $user->kyc == 0) {
                                                    if ($all_limit <= $user->user_limit) {
                                                        $adex_new_go = true;
                                                    } else {
                                                        $adex_new_go = false;
                                                    }
                                                } else {
                                                    $adex_new_go = true;
                                                }

                                                if ($adex_new_go == true) {
                                                    if (!empty($cable_plan->plan_price)) {
                                                        $cable_setting = DB::table('cable_charge')->first();
                                                        
                                                        // Calculate charges/discount
                                                        if ($cable_setting->direct == 1) {
                                                            $charges = $cable_setting->$cable_name;
                                                        } else {
                                                            $charges = ($cable_plan->plan_price / 100) * $cable_setting->$cable_name;
                                                        }
                                                        
                                                        // Apply discount or charge (using == for string/number compatibility)
                                                        if (isset($cable_setting->is_discount) && ($cable_setting->is_discount == 1 || $cable_setting->is_discount == '1')) {
                                                            // DISCOUNT: Subtract from amount
                                                            $total_amount = $cable_plan->plan_price - $charges;
                                                        } else {
                                                            // CHARGE: Add to amount (default behavior)
                                                            $total_amount = $charges + $cable_plan->plan_price;
                                                        }
                                                        
                                                        if ($user->bal >= $total_amount) {
                                                            // check cutomer name
                                                            $cable_sel = DB::table('cable_sel')->first();
                                                            $adm = new IUCsend();
                                                            $check_now = $cable_sel->$cable_name;
                                                            $sending_data = [
                                                                'iuc' => $request->iuc,
                                                                'cable' => $request->cable
                                                            ];
                                                            $iuc_response = $adm->$check_now($sending_data);

                                                            // Extract customer name from response
                                                            if (is_array($iuc_response) && isset($iuc_response['name'])) {
                                                                $customer_name = $iuc_response['name'];
                                                            } else if (is_string($iuc_response)) {
                                                                $customer_name = $iuc_response;
                                                            } else {
                                                                $customer_name = null;
                                                            }

                                                            \Log::info('🔍 [CablePurchase] IUC validation result', [
                                                                'iuc_response' => $iuc_response,
                                                                'customer_name' => $customer_name,
                                                                'bypass' => $request->bypass
                                                            ]);

                                                            if ((empty($customer_name)) && ($request->bypass == false || $request->bypass == 'false')) {
                                                                return response()->json([
                                                                    'status' => 'fail',
                                                                    'message' => 'Invalid IUC Number'
                                                                ])->setStatusCode(403);
                                                            } else {
                                                                // debit user
                                                                $debit = $user->bal - $total_amount;
                                                                $refund = $debit + $total_amount;
                                                                if (DB::table('user')->where(['username' => $user->username, 'id' => $user->id])->where('bal', '>=', $total_amount)->decrement('bal', $total_amount)) {
                                                                    // Create message with discount/charge info
                                                                    $discount_message = '';
                                                                    if (isset($cable_setting->is_discount) && ($cable_setting->is_discount == 1 || $cable_setting->is_discount == '1')) {
                                                                        $discount_message = ' (You saved ₦' . number_format($charges, 2) . ' discount!)';
                                                                    } else if ($charges > 0) {
                                                                        $discount_message = ' (Charge: ₦' . number_format($charges, 2) . ')';
                                                                    }
                                                                    
                                                                    $trans_history = [
                                                                        'username' => $user->username,
                                                                        'amount' => $total_amount,
                                                                        'message' => 'Transaction on process ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . number_format($cable_plan->plan_price, 2) . ' to ' . $request->iuc . $discount_message,
                                                                        'oldbal' => $user->bal,
                                                                        'newbal' => $debit,
                                                                        'adex_date' => $this->system_date(),
                                                                        'plan_status' => 0,
                                                                        'transid' => $transid,
                                                                        'role' => 'cable'
                                                                    ];
                                                                    $cable_trans = [
                                                                        'username' => $user->username,
                                                                        'amount' => $cable_plan->plan_price,
                                                                        'charges' => $charges,
                                                                        'cable_name' => strtoupper($cable_name),
                                                                        'cable_plan' => $cable_plan->plan_name,
                                                                        'plan_status' => 0,
                                                                        'iuc' => $request->iuc,
                                                                        'plan_date' => $this->system_date(),
                                                                        'transid' => $transid,
                                                                        'customer_name' => $customer_name,
                                                                        'system' => $system,
                                                                        'oldbal' => $user->bal,
                                                                        'newbal' => $debit,
                                                                    ];
                                                                    if ($this->inserting_data('message', $trans_history) && $this->inserting_data('cable', $cable_trans)) {
                                                                        $sender = new CableSend();
                                                                        $user_info = [
                                                                            'username' => $user->username,
                                                                            'transid' => $transid,
                                                                            'plan_id' => $request->cable_plan
                                                                        ];
                                                                        $response = $sender->$check_now($user_info);
                                                                        if (!empty($response)) {
                                                                            if ($response == 'success') {
                                                                                // Create success message with discount info
                                                                                $success_discount_message = '';
                                                                                if (isset($cable_setting->is_discount) && ($cable_setting->is_discount == 1 || $cable_setting->is_discount == '1')) {
                                                                                    $success_discount_message = ' 🎉 You saved ₦' . number_format($charges, 2) . ' discount!';
                                                                                } else if ($charges > 0) {
                                                                                    $success_discount_message = ' (Charge: ₦' . number_format($charges, 2) . ')';
                                                                                }
                                                                                
                                                                                DB::table('message')->where(['username' => $user->username, 'transid' => $transid])->update(['plan_status' => 1, 'message' => 'Successfully purchase ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . number_format($cable_plan->plan_price, 2) . ' to ' . $request->iuc . $success_discount_message]);
                                                                                DB::table('cable')->where(['username' => $user->username, 'transid' => $transid])->update(['plan_status' => 1]);
                                                                                (new \App\Http\Controllers\API\ReferralCommissionController)->credit(
                                                                                    $user,
                                                                                    (float) $cable_plan->plan_price,
                                                                                    'cable',
                                                                                    $transid
                                                                                );
                                                                                return response()->json([
                                                                                    'cabl_name' => strtoupper($cable_name),
                                                                                    'request-id' => $transid,
                                                                                    'amount' => $cable_plan->plan_price,
                                                                                    'charges' => $charges,
                                                                                    'status' => 'success',
                                                                                    'transid' => $transid,
                                                                                    'message' => 'successfully purchase ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . $cable_plan->plan_price . ' to ' . $request->iuc,
                                                                                    'iuc' => $request->iuc,
                                                                                    'oldbal' => $user->bal,
                                                                                    'newbal' => $debit,
                                                                                    'system' => $system,
                                                                                    'wallet_vending' => 'wallet',
                                                                                    'plan_name' => $cable_plan->plan_name,
                                                                                ]);
                                                                            } else if ($response == 'process') {
                                                                                return response()->json([
                                                                                    'cabl_name' => strtoupper($cable_name),
                                                                                    'request-id' => $transid,
                                                                                    'amount' => $cable_plan->plan_price,
                                                                                    'charges' => $charges,
                                                                                    'status' => 'process',
                                                                                    'message' => 'Transaction on process ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . $cable_plan->plan_price . ' to ' . $request->iuc,
                                                                                    'iuc' => $request->iuc,
                                                                                    'oldbal' => $user->bal,
                                                                                    'newbal' => $debit,
                                                                                    'system' => $system,
                                                                                    'wallet_vending' => 'wallet',
                                                                                    'plan_name' => $cable_plan->plan_name,
                                                                                ]);
                                                                            } else if ($response == 'fail') {
                                                                                DB::table('user')->where(['username' => $user->username, 'id' => $user->id])->increment('bal', $total_amount);
                                                                                DB::table('message')->where(['username' => $user->username, 'transid' => $transid])->update(['plan_status' => 2, 'newbal' => $refund,  'message' => 'Transaction fail ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . $cable_plan->plan_price . ' to ' . $request->iuc]);
                                                                                DB::table('cable')->where(['username' => $user->username, 'transid' => $transid])->update(['plan_status' => 2, 'newbal' => $refund]);
                                                                                return response()->json([
                                                                                    'cabl_name' => strtoupper($cable_name),
                                                                                    'request-id' => $transid,
                                                                                    'amount' => $cable_plan->plan_price,
                                                                                    'charges' => $charges,
                                                                                    'status' => 'fail',
                                                                                    'message' => 'Transaction fail ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . $cable_plan->plan_price . ' to ' . $request->iuc,
                                                                                    'iuc' => $request->iuc,
                                                                                    'oldbal' => $user->bal,
                                                                                    'newbal' => $refund,
                                                                                    'system' => $system,
                                                                                    'wallet_vending' => 'wallet',
                                                                                    'plan_name' => $cable_plan->plan_name,
                                                                                ]);
                                                                            } else {
                                                                                return response()->json([
                                                                                    'cabl_name' => strtoupper($cable_name),
                                                                                    'request-id' => $transid,
                                                                                    'amount' => $cable_plan->plan_price,
                                                                                    'charges' => $charges,
                                                                                    'status' => 'process',
                                                                                    'message' => 'Transaction on process ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . $cable_plan->plan_price . ' to ' . $request->iuc,
                                                                                    'iuc' => $request->iuc,
                                                                                    'oldbal' => $user->bal,
                                                                                    'newbal' => $debit,
                                                                                    'system' => $system,
                                                                                    'wallet_vending' => 'wallet',
                                                                                    'plan_name' => $cable_plan->plan_name,
                                                                                ]);
                                                                            }
                                                                        } else {
                                                                            return response()->json([
                                                                                'cabl_name' => strtoupper($cable_name),
                                                                                'request-id' => $transid,
                                                                                'amount' => $cable_plan->plan_price,
                                                                                'charges' => $charges,
                                                                                'status' => 'process',
                                                                                'message' => 'Transaction on process ' . strtoupper($cable_name) . ' ' . $cable_plan->plan_name . ' ₦' . $cable_plan->plan_price . ' to ' . $request->iuc,
                                                                                'iuc' => $request->iuc,
                                                                                'oldbal' => $user->bal,
                                                                                'newbal' => $debit,
                                                                                'system' => $system,
                                                                                'wallet_vending' => 'wallet',
                                                                                'plan_name' => $cable_plan->plan_name,
                                                                            ]);
                                                                        }
                                                                    } else {
                                                                        DB::table('user')->where(['username' => $user->username, 'id' => $user->id])->increment('bal', $total_amount);
                                                                        DB::table('message')->where('transid', $transid)->delete();
                                                                        DB::table('cable')->where('transid', $transid)->delete();
                                                                        return response()->json([
                                                                            'status' => 'fail',
                                                                            'message' => 'Unable to insert'
                                                                        ])->setStatusCode(403);
                                                                    }
                                                                } else {
                                                                    return response()->json([
                                                                        'status' => 'fail',
                                                                        'message' => 'unable to debit user'
                                                                    ])->setStatusCode(403);
                                                                }
                                                            }
                                                        } else {
                                                            return response()->json([
                                                                'status' => 'fail',
                                                                'message' => 'Insufficient Account Kindly Fund Your Wallet => ₦' . number_format($user->bal, 2)
                                                            ])->setStatusCode(403);
                                                        }
                                                    } else {
                                                        return response()->json([
                                                            'status' => 'fail',
                                                            'message' => 'Amount Not Detected'
                                                        ])->setStatusCode(403);
                                                    }
                                                } else {
                                                    return response()->json([
                                                        'status' => 'fail',
                                                        'message' => 'You have Reach Daily Transaction Limit Kindly Message the Admin To Upgrade Your Account '
                                                    ])->setStatusCode(403);
                                                }
                                            } else {
                                                return response()->json([
                                                    'status' => 'fail',
                                                    'message' => 'Insufficient Account Kindly Fund Your Wallet => ₦' . number_format($user->bal, 2)
                                                ])->setStatusCode(403);
                                            }
                                        } else {
                                            return response()->json([
                                                'status' => 'fail',
                                                'message' => 'Invalid account number'
                                            ])->setStatusCode(403);
                                        }
                                    } else {
                                        return response()->json([
                                            'status' => 'fail',
                                            'message' => strtoupper($cable_name) . " is not available right now"
                                        ])->setStatusCode(403);
                                    }
                                } else {
                                    return response()->json([
                                        'status' => 'fail',
                                        'message' => 'invalid cable plan id'
                                    ])->setStatusCode(403);
                                }
                            } else {
                                return response()->json([
                                    'status' => 'fail',
                                    'message' => 'Referrence ID Used'
                                ])->setStatusCode(403);
                            }
                        } else {
                            return response()->json([
                                'status' => 'fail',
                                'message' => 'Invalid Cable Plan ID'
                            ])->setStatusCode(403);
                        }
                    } else {
                        return response()->json([
                            'status' => 'fail',
                            'message' => 'Number Block'
                        ])->setStatusCode(403);
                    }
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid Access Token'
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'status' => 'fail',
                'message' => 'Authorization Header Token Required'
            ])->setStatusCode(403);
        }
    }
}
