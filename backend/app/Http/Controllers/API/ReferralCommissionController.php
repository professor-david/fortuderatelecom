<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ReferralCommissionController extends Controller
{
    public function credit($purchasingUser, $amount, $service, $purchaseTransid = null)
    {
        $settings = $this->core();
        if ($settings && $settings->referral == 1) {
            if (! empty($purchasingUser->ref)) {
                if ($purchaseTransid && DB::table('commission_ref')->where(['purchase_transid' => $purchaseTransid, 'plan_status' => 1])->count() > 0) {
                    return;
                }
                if (DB::table('commission')->where(['service' => $service, 'status' => 1])->whereNotNull('value')->count() > 0) {
                    $rule = DB::table('commission')->where(['service' => $service, 'status' => 1])->whereNotNull('value')->first();
                    $value = (float) $rule->value;
                    $commission = $rule->type === 'percent' ? round($amount * $value / 100, 2) : $value;
                    if ($commission > 0) {
                        $buyer_name = trim((string) ($purchasingUser->name ?? ''));
                        $buyer_username = trim((string) ($purchasingUser->username ?? ''));
                        if ($buyer_name !== '' && $buyer_username !== '') {
                            $service_labels =
                            ['data' => 'Data',
                            'airtime' => 'Airtime',
                            'cable' => 'Cable TV',
                            'electricity' => 'Electricity',
                            'exam' => 'Exam',
                            'bulksms' => 'Bulk SMS'];
                            $service_label = $service_labels[$service] ?? ucfirst($service);
                            $service_lower = strtolower($service_label);
                            $referrer_username = $purchasingUser->ref;
                            if (DB::table('user')->where(['username' => $referrer_username, 'status' => 1])->count() == 1) {
                                DB::transaction(function () use ($commission, $buyer_username, $buyer_name, $service, $service_lower, $referrer_username, $amount, $rule, $value, $purchaseTransid) {
                                    $referrer = DB::table('user')->where(['username' => $referrer_username, 'status' => 1])->lockForUpdate()->first();
                                    $old_refbal = (float) $referrer->refbal;
                                    $new_refbal = $old_refbal + $commission;
                                    DB::table('user')->where('username', $referrer_username)->update(['refbal' => $new_refbal]);
                                    $message = 'Referral commission from '.$buyer_username.' — '.$service_lower.' purchase success — ₦'.number_format($commission, 2).' credited';
                                    $transid = $this->purchase_ref('EARN_');
                                    DB::table('message')->insert([
                                        'username' => $referrer_username,
                                        'amount' => $commission,
                                        'message' => $message,
                                        'oldbal' => $old_refbal,
                                        'newbal' => $new_refbal,
                                        'adex_date' => $this->system_date(),
                                        'plan_status' => 1,
                                        'transid' => $transid,
                                        'role' => 'referral earning',
                                    ]);
                                    DB::table('commission_ref')->insert([
                                        'transid' => $transid,
                                        'purchase_transid' => $purchaseTransid,
                                        'username' => $referrer_username,
                                        'from_username' => $buyer_username,
                                        'from_name' => $buyer_name,
                                        'service' => $service,
                                        'amount' => $commission,
                                        'purchase_amount' => $amount,
                                        'type' => $rule->type,
                                        'rate' => $value,
                                        'message' => $message,
                                        'oldbal' => $old_refbal,
                                        'newbal' => $new_refbal,
                                        'plan_status' => 1,
                                        'adex_date' => $this->system_date(),
                                    ]);
                                    DB::table('notif')->insert([
                                        'username' => $referrer_username,
                                        'message' => $message,
                                        'date' => $this->system_date(),
                                        'adex' => 0,
                                    ]);
                                });
                            }
                        }
                    }
                }
            }
        }
    }

    /**
     * Silently claw back referral commission when a purchase is refunded / marked fail.
     * Looks up commission_ref by the original purchase transid — no notif / no new message.
     */
    public function reverse($purchaseTransid)
    {
        if (empty($purchaseTransid)) {
            return 0;
        }

        $reversed = 0;
        DB::transaction(function () use ($purchaseTransid, &$reversed) {
            $rows = DB::table('commission_ref')
                ->where('purchase_transid', $purchaseTransid)
                ->where('plan_status', 1)
                ->lockForUpdate()
                ->get();

            foreach ($rows as $row) {
                $referrer = DB::table('user')->where('username', $row->username)->lockForUpdate()->first();
                if (! $referrer) {
                    continue;
                }

                $commission = (float) $row->amount;
                $new_refbal = max(0, (float) $referrer->refbal - $commission);
                DB::table('user')->where('username', $row->username)->update(['refbal' => $new_refbal]);

                // Soft-fail the earning row + matching message — no new notif
                DB::table('commission_ref')->where('id', $row->id)->update(['plan_status' => 2]);
                DB::table('message')->where(['transid' => $row->transid, 'role' => 'referral earning'])->update([
                    'plan_status' => 2,
                    'newbal' => $new_refbal,
                ]);

                $reversed += $commission;
            }
        });

        return $reversed;
    }

    /**
     * First successful wallet funding referral bonus (settings.referral_price %).
     * Returns the commission amount credited (0 if skipped).
     */
    public function creditFunding($purchasingUser, $depositAmount)
    {
        $credited = 0;
        $settings = $this->core();
        if ($settings && $settings->referral == 1) {
            if (! empty($purchasingUser->ref)) {
                if (DB::table('deposit')->where(['username' => $purchasingUser->username, 'status' => 1])->count() == 1) {
                    if (DB::table('user')->where(['username' => $purchasingUser->ref, 'status' => 1])->count() == 1) {
                        $commission = round(((float) $depositAmount / 100) * (float) $settings->referral_price, 2);
                        if ($commission > 0) {
                            $buyer_username = trim((string) ($purchasingUser->username ?? ''));
                            $buyer_name = trim((string) ($purchasingUser->name ?? ''));
                            $referrer_username = $purchasingUser->ref;
                            DB::transaction(function () use ($commission, $buyer_username, $buyer_name, $referrer_username, $depositAmount, $settings, &$credited) {
                                $referrer = DB::table('user')->where(['username' => $referrer_username, 'status' => 1])->lockForUpdate()->first();
                                if ($referrer) {
                                    $old_refbal = (float) $referrer->refbal;
                                    $new_refbal = $old_refbal + $commission;
                                    DB::table('user')->where('username', $referrer_username)->update(['refbal' => $new_refbal]);
                                    $message = 'Referral Earning From '.ucfirst($buyer_username);
                                    $transid = $this->purchase_ref('EARNING_');
                                    DB::table('message')->insert([
                                        'username' => $referrer_username,
                                        'amount' => $commission,
                                        'message' => $message,
                                        'oldbal' => $old_refbal,
                                        'newbal' => $new_refbal,
                                        'adex_date' => $this->system_date(),
                                        'plan_status' => 1,
                                        'transid' => $transid,
                                        'role' => 'referral earning',
                                    ]);
                                    DB::table('commission_ref')->insert([
                                        'transid' => $transid,
                                        'username' => $referrer_username,
                                        'from_username' => $buyer_username,
                                        'from_name' => $buyer_name !== '' ? $buyer_name : null,
                                        'service' => 'funding',
                                        'amount' => $commission,
                                        'purchase_amount' => $depositAmount,
                                        'type' => 'percent',
                                        'rate' => (float) $settings->referral_price,
                                        'message' => $message,
                                        'oldbal' => $old_refbal,
                                        'newbal' => $new_refbal,
                                        'plan_status' => 1,
                                        'adex_date' => $this->system_date(),
                                    ]);
                                    DB::table('notif')->insert([
                                        'username' => $referrer_username,
                                        'message' => $message,
                                        'date' => $this->system_date(),
                                        'adex' => 0,
                                    ]);
                                    $credited = $commission;
                                }
                            });
                        }
                    }
                }
            }
        }

        return $credited;
    }

    public function getUserReferralCommission(Request $request, $id)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        $isAppRequest = env('ADEX_DEVICE_KEY') == $request->header('Authorization');
        if (in_array($request->headers->get('origin'), $explode_url) || $isAppRequest) {
            if (DB::table('user')->where(['id' => $isAppRequest ? $this->verifyapptoken($id) : $this->verifytoken($id), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $isAppRequest ? $this->verifyapptoken($id) : $this->verifytoken($id), 'status' => 1])->first();
                $referrals = DB::table('user')->select('username', 'name', 'phone', 'date', 'status')->where('ref', $user->username)->orderBy('id', 'desc')->get();
                $referral_list = [];
                $active_referrals = 0;
                $stopped_referrals = 0;
                $inactive_referrals = 0;
                $active_since = Carbon::now('Africa/Lagos')->subDays(7);
                $lifetime_earned = (float) DB::table('commission_ref')->where('username', $user->username)->sum('amount');
                $earned_by_referral = [];
                $earned_rows = DB::table('commission_ref')
                    ->select('from_username', DB::raw('SUM(amount) as total'))
                    ->where('username', $user->username)
                    ->groupBy('from_username')
                    ->get();
                foreach ($earned_rows as $row) {
                    $earned_by_referral[strtolower((string) $row->from_username)] = (float) $row->total;
                }
                foreach ($referrals as $referral) {
                    $buyer_display = '';
                    if (! empty($referral->name)) {
                        $nm = trim((string) $referral->name);
                        if ($nm !== '') {
                            $parts = preg_split('/\s+/u', $nm, 2, PREG_SPLIT_NO_EMPTY);
                            if (! empty($parts[0])) {
                                $buyer_display = ucfirst(strtolower($parts[0]));
                            }
                        }
                    }
                    if ($buyer_display === '') {
                        $buyer_display = ucfirst(strtolower((string) $referral->username));
                    }
                    $purchase_query = function ($query) {
                        $query->where('role', '!=', 'credit');
                        $query->where('role', '!=', 'debit');
                        $query->where('role', '!=', 'upgrade');
                        $query->where('role', '!=', 'earning');
                        $query->where('role', '!=', 'referral earning');
                    };
                    $transaction_count = DB::table('message')->where(['username' => $referral->username])->where($purchase_query)->count();
                    $last_transaction = null;
                    $activity_status = 'not_buying';
                    $is_active = 0;
                    if ($transaction_count > 0) {
                        $last_transaction = DB::table('message')->select('adex_date', 'plan_status')->where(['username' => $referral->username])->where($purchase_query)->orderBy('id', 'desc')->first();
                        $last_at = null;
                        if ($last_transaction && ! empty($last_transaction->adex_date)) {
                            try {
                                $last_at = Carbon::parse($last_transaction->adex_date, 'Africa/Lagos');
                            } catch (\Exception $e) {
                                $last_at = null;
                            }
                        }
                        if ($last_at !== null && $last_at->greaterThanOrEqualTo($active_since)) {
                            $activity_status = 'buying';
                            $is_active = 1;
                            $active_referrals = $active_referrals + 1;
                        } else {
                            $activity_status = 'stopped';
                            $stopped_referrals = $stopped_referrals + 1;
                        }
                    } else {
                        $inactive_referrals = $inactive_referrals + 1;
                    }
                    $earned = (float) ($earned_by_referral[strtolower((string) $referral->username)] ?? 0);
                    $referral_list[] = [
                        'username' => $referral->username,
                        'name' => $buyer_display,
                        'phone' => $referral->phone,
                        'date' => $referral->date,
                        'status' => $referral->status,
                        'last_transaction_date' => $last_transaction ? $last_transaction->adex_date : null,
                        'last_transaction_status' => $last_transaction ? $last_transaction->plan_status : null,
                        'is_active' => $is_active,
                        'activity_status' => $activity_status,
                        'transaction_count' => $transaction_count,
                        'earned_amount' => round($earned, 2),
                    ];
                }

                $earning_rates = [];
                $service_labels = ['data' => 'Data', 'airtime' => 'Airtime', 'cable' => 'Cable', 'electricity' => 'Electricity', 'exam' => 'Exam', 'bulksms' => 'Bulk SMS'];
                $rules = DB::table('commission')->where('status', 1)->whereNotNull('value')->where('value', '>', 0)->orderBy('service', 'asc')->get();
                foreach ($rules as $rule) {
                    $value = (float) $rule->value;
                    if ($rule->type === 'percent') {
                        $display = rtrim(rtrim(number_format($value, 2, '.', ''), '0'), '.').'%';
                    } else {
                        $display = '₦'.number_format($value, 2);
                    }
                    $earning_rates[] = [
                        'service' => $rule->service,
                        'label' => $service_labels[$rule->service] ?? ucfirst((string) $rule->service),
                        'type' => $rule->type,
                        'value' => $value,
                        'display' => $display,
                    ];
                }

                return response()->json([
                    'status' => 'success',
                    'summary' => [
                        'total_commission' => $user->refbal,
                        'lifetime_earned' => round($lifetime_earned, 2),
                        'total_referrals' => count($referral_list),
                        'active_referrals' => $active_referrals,
                        'stopped_referrals' => $stopped_referrals,
                        'inactive_referrals' => $inactive_referrals,
                    ],
                    'earning_rates' => $earning_rates,
                    'commissions' => DB::table('commission_ref')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate($request->adex),
                    'referrals' => $referral_list,
                ]);
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Access Denail',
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
    public function getCommission(Request $request, $token)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $check_user = DB::table('user')->where(['id' => $this->verifytoken($token), 'status' => 1])->where(function ($query) {
                $query->where('type', 'ADMIN');
            });
            if ($check_user->count() > 0) {
                return response()->json([
                    'status' => 'success',
                    'data' => DB::table('commission')->orderBy('service', 'asc')->get(),
                ]);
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

    public function saveCommission(Request $request, $token)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $check_user = DB::table('user')->where(['id' => $this->verifytoken($token), 'status' => 1])->where(function ($query) {
                $query->where('type', 'ADMIN');
            });
            if ($check_user->count() > 0) {
                $admin = $check_user->get()[0];
                $validator = Validator::make($request->all(), [
                    'service' => 'required|string|in:data,airtime,cable,electricity,exam,bulksms',
                    'type' => 'required|in:percent,flat',
                    'value' => 'nullable|numeric|min:0',
                    'status' => 'nullable|in:0,1',
                ]);
                if ($validator->fails()) {
                    return response()->json([
                        'status' => 'fail',
                        'message' => $validator->errors()->first(),
                    ])->setStatusCode(400);
                } else {
                    $payload = [
                        'service' => $request->service,
                        'type' => $request->type,
                        'value' => $request->value !== null ? (float) $request->value : null,
                        'status' => $request->status !== null ? (int) $request->status : 1,
                        'added_by' => $admin->username,
                        'date' => Carbon::now('Africa/Lagos')->toDateString(),
                    ];
                    if (DB::table('commission')->where('service', $payload['service'])->count() > 0) {
                        DB::table('commission')->where('service', $payload['service'])->update($payload);

                        return response()->json([
                            'status' => 'success',
                            'message' => ucfirst($payload['service']).' commission updated successfully',
                        ]);
                    } else {
                        $id = DB::table('commission')->insertGetId($payload);

                        return response()->json([
                            'status' => 'success',
                            'message' => ucfirst($payload['service']).' commission created successfully',
                            'id' => $id,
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

    public function deleteCommission(Request $request, $id, $token)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            $check_user = DB::table('user')->where(['id' => $this->verifytoken($token), 'status' => 1])->where(function ($query) {
                $query->where('type', 'ADMIN');
            });
            if ($check_user->count() > 0) {
                if (DB::table('commission')->where('id', $id)->count() > 0) {
                    DB::table('commission')->where('id', $id)->delete();

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Commission rule deleted',
                    ]);
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Commission rule not found',
                    ])->setStatusCode(404);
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
