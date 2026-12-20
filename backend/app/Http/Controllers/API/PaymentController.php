<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Controllers\MailController;
use App\Services\FcmPushNotifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\API\ReferralCommissionController;

class PaymentController extends Controller
{
    private function notifyWalletFundingFcm(string $username, string $title, string $body, string $transid): void
    {
        FcmPushNotifier::notifyUser($username, $title, $body, [
            'initialPageName' => 'transactionDetail',
            'transid' => $transid,
        ]);
    }

    // submit manual bank transfer request
    public function BankTransfer(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (DB::table('user')->where(['id' => $this->verifytoken($request->id), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifytoken($request->id), 'status' => 1])->first();
                $main_validator = Validator::make($request->all(), [
                    'account_number' => 'required',
                    'bank_name' => 'required|string|max:150',
                    'amount_sent' => 'required|numeric',
                    'reference' => 'required',
                ]);
                if ($main_validator->fails()) {
                    return response()->json([
                        'message' => $main_validator->errors()->first(),
                        'status' => 403,
                    ])->setStatusCode(403);
                } else {
                    $receiptUrl = '';
                    if ($request->hasFile('receipt')) {
                        $fileValidator = Validator::make($request->all(), [
                            'receipt' => 'required|file|max:5120|mimes:jpg,png,jpeg,pdf',
                        ]);
                        if ($fileValidator->fails()) {
                            return response()->json([
                                'message' => $fileValidator->errors()->first(),
                                'status' => 403,
                            ])->setStatusCode(403);
                        } else {
                            $receipt = $request->file('receipt');
                            $receipt_name = 'receipt_'.time().'_'.$receipt->getClientOriginalName();
                            $save_here = 'receipts';
                            $request->file('receipt')->storeAs($save_here, $receipt_name);
                            $receiptUrl = url('receipts/'.$receipt_name);
                        }
                    }
                    $accountName = $request->account_name ?? 'Not verified';
                    $transid = $this->purchase_ref('Bank_');
                    $data_bank = [
                        'account_number' => $request->account_number,
                        'bank_name' => trim((string) $request->bank_name),
                        'bank_code' => '',
                        'account_name' => $accountName,
                        'amount' => $request->amount_sent,
                        'date' => $this->system_date(),
                        'plan_status' => 0,
                        'username' => $user->username,
                        'transid' => $transid,
                        'reference' => $request->reference,
                        'receipt_url' => $receiptUrl,
                    ];
                    DB::table('bank_transfer')->insert($data_bank);
                    $admins = DB::table('user')->where(['status' => 1])->where(function ($query) {
                        $query->where('type', 'ADMIN')->orwhere('type', 'CUSTOMER');
                    })->get();
                    foreach ($admins as $admin) {
                        $email_data = [
                            'email' => $admin->email,
                            'username' => $user->username,
                            'title' => 'Manual Bank Transfer',
                            'sender_mail' => $this->general()->app_email,
                            'app_name' => $this->general()->app_name,
                            'mes' => $user->username.' Transferred  ₦'.number_format($request->amount_sent, 2).' to your bank account. Reference is => '.$transid,
                        ];
                        MailController::send_mail($email_data, 'email.purchase');
                    }

                    DB::table('request')->insert(['username' => $user->username, 'message' => $user->username.' Transferred  ₦'.number_format($request->amount_sent, 2).' to your bank account. Reference is => '.$transid, 'date' => $this->system_date(), 'transid' => $transid, 'status' => 0, 'title' => 'MANUAL BANK TRANSFER']);

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Manual funding request submitted successfully!',
                    ]);
                }
            } else {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'Reload the browser and try again',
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


    // handle Payvessel webhook
    public function PayvesselWebhook(Request $request)
    {
        $inputData = file_get_contents('php://input');
        if (empty($inputData)) {
        } else {
            $signatureHeader = $request->header('HTTP_PAYVESSEL_HTTP_SIGNATURE')
                ?: $request->header('Payvessel-Http-Signature')
                ?: $request->server('HTTP_PAYVESSEL_HTTP_SIGNATURE');
            if (empty($signatureHeader)) {
            } else {
                $adex_key = DB::table('adex_key')->first();
                if (! $adex_key || empty($adex_key->payvessel_api_secret)) {
                } else {
                    $secretKey = $adex_key->payvessel_api_secret;
                    $calculatedSignature = hash_hmac('sha512', $inputData, $secretKey);
                    if (! hash_equals($calculatedSignature, $signatureHeader)) {
                    } else {
                        $webhookData = json_decode($inputData, true);
                        if ($webhookData === null) {
                        } else {
                            $code = (string) ($webhookData['code'] ?? '');
                            $message = strtolower((string) ($webhookData['message'] ?? ''));
                            if ($code !== '00' && $message !== 'success') {
                            } else {
                                $transaction = $webhookData['transaction'] ?? [];
                                $order = $webhookData['order'] ?? [];
                                $customer = $webhookData['customer'] ?? [];
                                $virtualAccount = $webhookData['virtualAccount'] ?? [];

                                $payvesselRef = $transaction['reference'] ?? null;
                                $amountPaid = $order['amount'] ?? null;
                                $customerEmail = $customer['email'] ?? null;
                                $accountNumber = $virtualAccount['virtualAccountNumber'] ?? null;
                                $transactionMessage = trim((string) ($order['description'] ?? ''));

                                if (! $payvesselRef || ! $amountPaid) {
                                } else {
                                    if (DB::table('deposit')->where(['transid' => $payvesselRef, 'status' => 1])->count() > 0) {
                                        return response()->json([
                                            'message' => 'success',
                                        ])->setStatusCode(200);
                                    }

                                    $user = null;
                                    if (! empty($accountNumber)) {
                                        if (DB::table('user')->where(['payvessel_9psb' => $accountNumber, 'status' => 1])->count() == 1) {
                                            $user = DB::table('user')->where(['payvessel_9psb' => $accountNumber, 'status' => 1])->first();
                                        } elseif (DB::table('user')->where(['payvessel_palmpay' => $accountNumber, 'status' => 1])->count() == 1) {
                                            $user = DB::table('user')->where(['payvessel_palmpay' => $accountNumber, 'status' => 1])->first();
                                        }
                                    }
                                    if (! $user && $customerEmail && DB::table('user')->where(['email' => $customerEmail, 'status' => 1])->count() == 1) {
                                        $user = DB::table('user')->where(['email' => $customerEmail, 'status' => 1])->first();
                                    }

                                    if (! $user) {
                                    } else {
                                        $setting = $this->core();
                                        $payvesselCharge = isset($setting->payvessel_charge) ? $setting->payvessel_charge : 0;
                                        $payvesselChargeType = isset($setting->payvessel_charge_type) ? $setting->payvessel_charge_type : 'fixed';
                                        if ($payvesselCharge > 0) {
                                            if ($payvesselChargeType === 'percent') {
                                                $charges = ($amountPaid / 100) * $payvesselCharge;
                                            } else {
                                                $charges = $payvesselCharge;
                                            }
                                        } else {
                                            $charges = 0;
                                        }
                                        if ($charges >= $amountPaid) {
                                            $charges = ($amountPaid / 100) * 1;
                                        }
                                        $credit = $amountPaid - $charges;
                                        $transid = $payvesselRef;

                                        DB::table('deposit')->insert([
                                            'username' => $user->username,
                                            'amount' => $amountPaid,
                                            'oldbal' => $user->bal,
                                            'newbal' => $user->bal + $credit,
                                            'wallet_type' => 'User Wallet',
                                            'type' => 'Automated Bank Transfer (payvessel) ',
                                            'credit_by' => 'Payvessel',
                                            'date' => $this->system_date(),
                                            'status' => 1,
                                            'transid' => $transid,
                                            'charges' => $charges,
                                        ]);
                                        DB::table('user')->where(['username' => $user->username, 'id' => $user->id])->update([
                                            'bal' => $user->bal + $credit,
                                        ]);
                                        (new ReferralCommissionController)->creditFunding($user, $credit);
                                        DB::table('notif')->insert([
                                            'username' => $user->username,
                                            'message' => $transactionMessage,
                                            'date' => $this->system_date(),
                                            'adex' => 0,
                                        ]);
                                        DB::table('message')->insert([
                                            'username' => $user->username,
                                            'amount' => $credit,
                                            'message' => $transactionMessage,
                                            'oldbal' => $user->bal,
                                            'newbal' => $user->bal + $credit,
                                            'adex_date' => $this->system_date(),
                                            'plan_status' => 1,
                                            'transid' => $transid,
                                            'role' => 'credit',
                                        ]);
                                        $this->notifyWalletFundingFcm(
                                            $user->username,
                                            'Wallet funded',
                                            $transactionMessage,
                                            $transid
                                        );

                                        return response()->json([
                                            'message' => 'success',
                                        ])->setStatusCode(200);
                                    }

                                    return response()->json([
                                        'status' => 'fail',
                                        'message' => 'User not found',
                                    ])->setStatusCode(404);
                                }

                                return response()->json([
                                    'status' => 'fail',
                                    'message' => 'Missing required data',
                                ])->setStatusCode(400);
                            }

                            return response()->json([
                                'status' => 'ok',
                                'message' => 'Transaction not successful',
                            ])->setStatusCode(200);
                        }

                        return response()->json([
                            'status' => 'fail',
                            'message' => 'Invalid JSON data',
                        ])->setStatusCode(400);
                    }

                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid signature',
                    ])->setStatusCode(400);
                }

                return response()->json([
                    'status' => 'fail',
                    'message' => 'Configuration error',
                ])->setStatusCode(500);
            }

            return response()->json([
                'status' => 'fail',
                'message' => 'Missing signature',
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 'fail',
            'message' => 'Empty request body',
        ])->setStatusCode(400);
    }


    // user enters BVN / NIN when no account was created at login, the id is only saved if an account gets created with it
    public function UpdateKYC(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (DB::table('user')->where(['id' => $this->verifytoken($request->token), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifytoken($request->token), 'status' => 1])->first();
                $main_validator = Validator::make($request->all(), [
                    'data.bvn_number' => 'nullable|digits:11',
                    'data.nin_number' => 'nullable|digits:11',
                    'data.date_of_birth' => 'required_with:data.bvn_number|nullable|date_format:d-M-Y|before:today',
                ]);
                if ($main_validator->fails()) {
                    return response()->json([
                        'message' => $main_validator->errors()->first(),
                        'status' => 'fail',
                    ])->setStatusCode(403);
                } else {
                    $bvn = $request->input('data.bvn_number');
                    $nin = $request->input('data.nin_number');
                    if (empty($bvn) && empty($nin)) {
                        return response()->json([
                            'message' => 'Please enter your BVN or NIN',
                            'status' => 'fail',
                        ])->setStatusCode(403);
                    } elseif (! empty($user->payvessel_9psb) || ! empty($user->payvessel_palmpay) || ! empty($user->virjupay_dotmfb)) {
                        return response()->json([
                            'message' => 'Your account has already been created, KYC is not required',
                            'status' => 'fail',
                        ])->setStatusCode(403);
                    } else {
                        $setting = $this->core();
                        $adex_key = $this->adex_key();
                        $payvessel_on = $setting->payvessel == 1 && ! empty($adex_key->payvessel_api_key) && ! empty($adex_key->payvessel_api_secret) && ! empty($adex_key->payvessel_business_id);
                        $virjupay_on = $setting->virjupay == 1 && ! empty($adex_key->virjupay_api_key) && ! empty($adex_key->virjupay_api_secret) && ! empty($adex_key->virjupay_business_id);
                        if (! $payvessel_on && ! $virjupay_on) {
                            return response()->json([
                                'message' => 'Account creation is not available now, try again later',
                                'status' => 'fail',
                            ])->setStatusCode(403);
                        } else {
                            // call both providers with the id the user typed, nothing is saved yet
                            $this->payvessel_account($user->username, $bvn, $nin);
                            $this->virjupay_account($user->username, $bvn, $nin);
                            $new_user = DB::table('user')->where('id', $user->id)->first();
                            if (empty($new_user->payvessel_9psb) && empty($new_user->payvessel_palmpay) && empty($new_user->virjupay_dotmfb)) {
                                return response()->json([
                                    'message' => 'Account could not be created, please enter a correct BVN or NIN',
                                    'status' => 'fail',
                                ])->setStatusCode(403);
                            } else {
                                // an account was created so the id is good, save only what was entered
                                $kyc_data = [
                                    'full_name' => $user->name,
                                    'kyc_status' => 1,
                                    'verified_at' => now(),
                                    'updated_at' => now(),
                                ];
                                if (! empty($bvn)) {
                                    $kyc_data['encrypted_bvn'] = $this->encryptKycData($bvn);
                                }
                                if (! empty($nin)) {
                                    $kyc_data['encrypted_nin'] = $this->encryptKycData($nin);
                                }
                                if (DB::table('userkyc')->where('username', $user->username)->count() > 0) {
                                    DB::table('userkyc')->where('username', $user->username)->update($kyc_data);
                                } else {
                                    $kyc_data['username'] = $user->username;
                                    $kyc_data['created_at'] = now();
                                    DB::table('userkyc')->insert($kyc_data);
                                }
                                DB::table('user')->where('id', $user->id)->update(['kyc' => 1]);

                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'KYC updated successfully, your account has been created',
                                    'data' => [
                                        'kyc_status' => 1,
                                        'accounts' => [
                                            'payvessel' => [
                                                '9psb' => $new_user->payvessel_9psb,
                                                'palmpay' => $new_user->payvessel_palmpay,
                                                'status' => $new_user->payvessel_active,
                                            ],
                                            'virjupay_dotmfb' => $new_user->virjupay_dotmfb,
                                        ],
                                    ],
                                ]);
                            }
                        }
                    }
                }
            } else {
                return response()->json([
                    'message' => 'Login Expired',
                    'status' => 'fail',
                ])->setStatusCode(403);
            }
        } else {
            return redirect(env('ERROR_500'));
        }
    }

    // handle VirjuPay webhook
    public function VirjuPayWebhook(Request $request)
    {
        $inputData = file_get_contents('php://input');
        if (empty($inputData)) {
        } else {
            $signatureHeader = strtolower(trim((string) $request->header('VirjuPay-Signature')));
            if ($signatureHeader === '') {
            } else {
                $adex_key = DB::table('adex_key')->first();
                if (! $adex_key || empty($adex_key->virjupay_api_key) || empty($adex_key->virjupay_business_id)) {
                } else {
                    $signingKey = $adex_key->virjupay_api_key.$adex_key->virjupay_business_id;
                    $calculatedSignature = hash_hmac('sha256', $inputData, $signingKey);
                    if (strlen($calculatedSignature) !== strlen($signatureHeader) || ! hash_equals($calculatedSignature, $signatureHeader)) {
                    } else {
                        $webhookData = json_decode($inputData, true);
                        if ($webhookData === null) {
                        } else {
                            $transactionId = $webhookData['transaction_id'] ?? null;
                            $amountPaid = $webhookData['amount_paid'] ?? null;
                            $settlementAmount = $webhookData['settlement_amount'] ?? null;
                            $settlementFee = $webhookData['settlement_fee'] ?? 0;
                            $status = $webhookData['transaction_status'] ?? null;
                            $receiverAccount = $webhookData['receiver']['account_number'] ?? null;
                            if (! $transactionId || ! $amountPaid || ! $settlementAmount || ! $status) {
                            } else {
                                if (strtolower($status) !== 'success') {
                                } else {
                                    $user = null;
                                    if ($receiverAccount) {
                                        if (DB::table('user')->where(['virjupay_dotmfb' => $receiverAccount, 'status' => 1])->count() == 1) {
                                            $user = DB::table('user')->where(['virjupay_dotmfb' => $receiverAccount, 'status' => 1])->first();
                                        }
                                    }
                                    if (! $user) {
                                    } else {
                                        if (DB::table('deposit')->where(['transid' => $transactionId, 'status' => 1])->count() > 0) {
                                        } else {
                                            $setting = $this->core();
                                            $virjupayCharge = 0;
                                            if (isset($setting->virjupay_charge) && is_numeric($setting->virjupay_charge)) {
                                                $virjupayCharge = (float) $setting->virjupay_charge;
                                            }
                                            if ($virjupayCharge > 0) {
                                                if ($virjupayCharge <= 20) {
                                                    $charges = ($amountPaid / 100) * $virjupayCharge;
                                                } else {
                                                    $charges = $virjupayCharge;
                                                }
                                            } else {
                                                $charges = 0;
                                            }
                                            // Charge must never meet or exceed funded amount — fall back to 1%
                                            if ($charges >= $amountPaid) {
                                                $charges = ($amountPaid / 100) * 1;
                                            }
                                            $credit = $amountPaid - $charges;
                                            $transid = $transactionId;
                                            DB::table('deposit')->insert([
                                                'username' => $user->username,
                                                'amount' => $amountPaid,
                                                'oldbal' => $user->bal,
                                                'newbal' => $user->bal + $credit,
                                                'wallet_type' => 'User Wallet',
                                                'type' => 'Automated Bank Transfer (virjupay) ',
                                                'credit_by' => 'VirjuPay',
                                                'date' => $this->system_date(),
                                                'status' => 1,
                                                'transid' => $transid,
                                                'charges' => $charges,
                                            ]);
                                            DB::table('user')->where(['username' => $user->username, 'id' => $user->id])->update([
                                                'bal' => $user->bal + $credit,
                                            ]);
                                            $sender_name = trim((string) ($webhookData['sender']['name'] ?? ''));
                                            $sender_bank = trim((string) ($webhookData['sender']['bank'] ?? ''));
                                            $recv_name = trim((string) ($webhookData['receiver']['name'] ?? ''));
                                            $recv_bank = trim((string) ($webhookData['receiver']['bank'] ?? ''));
                                            $recv_number = trim((string) ($webhookData['receiver']['account_number'] ?? ''));
                                            if ($sender_name === '') {
                                                $sender_name = trim((string) ($webhookData['customer']['name'] ?? ''));
                                            }
                                            if ($sender_name === '') {
                                                $sender_name = 'Bank Transfer';
                                            }
                                            if ($sender_bank === '') {
                                                $sender_bank = 'Bank Transfer';
                                            }
                                            if ($recv_bank === '') {
                                                $recv_bank = 'DOT MFB';
                                            }
                                            if ($recv_number === '') {
                                                $recv_number = 'N/A';
                                            }
                                            if ($recv_name === '') {
                                                $recv_name = $user->username;
                                            }
                                            $transactionMessage = 'Received ₦'.number_format((float) $amountPaid, 2).' from '.$sender_name.'/'.$sender_bank.' → '.$recv_bank.' '.$recv_number.' ('.$recv_name.')';
                                            if ($charges > 0) {
                                                $transactionMessage .= ' · Credited ₦'.number_format($credit, 2).' (Charge: ₦'.number_format($charges, 2).')';
                                            }
                                            $notificationMessage = $transactionMessage;
                                            $pushBody = $transactionMessage;
                                            (new \App\Http\Controllers\API\ReferralCommissionController)->creditFunding($user, $credit);
                                            DB::table('notif')->insert([
                                                'username' => $user->username,
                                                'message' => $notificationMessage,
                                                'date' => $this->system_date(),
                                                'adex' => 0,
                                            ]);
                                            DB::table('message')->insert([
                                                'username' => $user->username,
                                                'amount' => $credit,
                                                'message' => $transactionMessage,
                                                'oldbal' => $user->bal,
                                                'newbal' => $user->bal + $credit,
                                                'adex_date' => $this->system_date(),
                                                'plan_status' => 1,
                                                'transid' => $transid,
                                                'role' => 'credit',
                                            ]);
                                            $this->notifyWalletFundingFcm(
                                                $user->username,
                                                'Wallet funded',
                                                $pushBody,
                                                $transid
                                            );

                                            return response()->json([
                                                'status' => 'success',
                                                'message' => 'Webhook processed successfully',
                                            ])->setStatusCode(200);
                                        }

                                        return response()->json([
                                            'status' => 'ok',
                                            'message' => 'Transaction already processed',
                                        ])->setStatusCode(200);
                                    }

                                    return response()->json([
                                        'status' => 'fail',
                                        'message' => 'User not found',
                                    ])->setStatusCode(404);
                                }

                                return response()->json([
                                    'status' => 'ok',
                                    'message' => 'Transaction not successful',
                                ])->setStatusCode(200);
                            }

                            return response()->json([
                                'status' => 'fail',
                                'message' => 'Missing required data',
                            ])->setStatusCode(400);
                        }

                        return response()->json([
                            'status' => 'fail',
                            'message' => 'Invalid JSON data',
                        ])->setStatusCode(400);
                    }

                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid signature',
                    ])->setStatusCode(400);
                }

                return response()->json([
                    'status' => 'fail',
                    'message' => 'Configuration error',
                ])->setStatusCode(500);
            }

            return response()->json([
                'status' => 'fail',
                'message' => 'Missing signature',
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 'fail',
            'message' => 'Empty request body',
        ])->setStatusCode(400);
    }


    // user accounts, if the user already has KYC any missing account is requested from the providers with it
    public function CheckAccountStatus(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (DB::table('user')->where(['id' => $this->verifytoken($request->id), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifytoken($request->id), 'status' => 1])->first();
                $has_kyc = false;
                if (DB::table('userkyc')->where(['username' => $user->username, 'kyc_status' => 1])->count() > 0) {
                    $has_kyc = true;
                    // both skip any account that already exists, so this only asks for the missing ones
                    $this->payvessel_account($user->username);
                    $this->virjupay_account($user->username);
                    $user = DB::table('user')->where('id', $user->id)->first();
                }

                return response()->json([
                    'status' => 'success',
                    'message' => 'Account status retrieved successfully',
                    'data' => [
                        'has_kyc' => $has_kyc,
                        'accounts' => [
                            'payvessel' => [
                                '9psb' => $user->payvessel_9psb,
                                'palmpay' => $user->payvessel_palmpay,
                                'active' => $user->payvessel_active,
                            ],
                            'virjupay_dotmfb' => $user->virjupay_dotmfb,
                        ],
                    ],
                ]);
            } else {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'User not found or inactive',
                ])->setStatusCode(403);
            }
        } else {
            return redirect(env('ERROR_500'));
        }
    }
   

}
