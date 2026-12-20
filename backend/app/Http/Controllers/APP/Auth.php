<?php

namespace App\Http\Controllers\APP;

use App\Http\Controllers\Controller;
use App\Http\Controllers\MailController;
use App\Jobs\CreateUserAccounts;
use App\Models\User;
use App\Services\FcmPushNotifier;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;

class Auth extends Controller
{
    public function AppLogin(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'username' => 'required|string',
                'password' => 'required',
                'app_token' => 'required|string',
            ], [
                'username.required' => 'Your Username or Phone Number or Email is Required',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            } else {
                $check_system = User::where('username', $request->username);
                if ($check_system->count() == 1) {
                    $user = $check_system->get()[0];
                    // Dispatch account creation/update to background job for faster response
                    // This runs after the HTTP response is sent to the client
                    CreateUserAccounts::dispatch($user->username)->afterResponse();
                    $user = DB::table('user')->where(['id' => $user->id])->first();
                    $user_details = [
                        'username' => $user->username,
                        'name' => $user->name,
                        'phone' => $user->phone,
                        'email' => $user->email,
                        'bal' => number_format($user->bal, 2),
                        'refbal' => number_format($user->refbal, 2),
                        'kyc' => $user->kyc,
                        'type' => $user->type,
                        'pin' => $user->pin,
                        'profile_image' => $user->profile_image,
                        'autofund' => $user->autofund,
                        'payvessel_9psb' => $user->payvessel_9psb,
                        'payvessel_palmpay' => $user->payvessel_palmpay,
                        'payvessel_active' => $user->payvessel_active,
                        'virjupay_dotmfb' => $user->virjupay_dotmfb,
                        'address' => $user->address,
                        'webhook' => $user->webhook,
                        'about' => $user->about,
                        'apikey' => $user->apikey,
                    ];
                    $hash = substr(sha1(md5($request->password)), 3, 10);
                    $mdpass = md5($request->password);
                    if ((password_verify($request->password, $user->password)) xor ($request->password == $user->password) xor ($hash == $user->password) xor ($mdpass == $user->password)) {
                        //  if(Hash::check($request->password, $user->password)){
                        if ($user->status == 1) {
                            if ($user->app_token == null && DB::table('user')->where(['app_token' => $request->app_token])->count() == 0) {
                                DB::table('user')->where(['id' => $user->id])->update(['app_token' => $request->app_token]);
                            }

                            return response()->json([
                                'status' => 'success',
                                'message' => 'Login successfully',
                                'user' => $user_details,
                                'token' => $this->generateapptoken($user->id)
                            ]);
                        } else if ($user->status == 2) {
                            return response()->json([
                                'status' => 403,
                                'message' => $user->username . ' Your Account Has Been Banned'
                            ])->setStatusCode(403);
                        } else if ($user->status == 3) {
                            return response()->json([
                                'status' => 403,
                                'message' => $user->username . ' Your Account Has Been Deactivated'
                            ])->setStatusCode(403);
                        } else if ($user->status == 0) {
                            return response()->json([
                                'status' => 'unverify',
                                'message' => $user->username . ' Your Account Not Yet verified',
                                'user' => $user_details,
                                'token' => $this->generateapptoken($user->id),
                            ]);
                        } else {
                            return response()->json([
                                'status' => 403,
                                'message' => 'System is unable to verify user'
                            ])->setStatusCode(403);
                        }
                    } else {
                        return response()->json([
                            'status' => 403,
                            'message' => 'Invalid Password Note Password is Case Sensitive'
                        ])->setStatusCode(403);
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Invalid Username and Password'
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }

    public function AppVerify(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'otp' => 'required|string',
                'app_key' => 'required'
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 0])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 0])->first();
                    if ($user->otp == $request->otp) {
                        DB::table('user')->where(['id' => $user->id])->update(['otp' => null, 'status' => 1]);
                        $email_data = [
                            'name' => $user->name,
                            'email' => $user->email,
                            'username' => $user->username,
                            'title' => 'WELCOME EMAIL',
                            'sender_mail' => $this->general()->app_email,
                            'system_email' => $this->general()->app_email,
                            'app_name' => $this->general()->app_name,
                            'pin' => $user->pin,
                        ];
                        MailController::send_mail($email_data, 'email.welcome');
                        return response()->json([
                            'status' => 'success',
                            'message' => 'account verify'
                        ]);
                    } else {
                        return response()->json([
                            'status' => 403,
                            'message' => 'Invalid OTP'
                        ])->setStatusCode(403);
                    }
                } else {
                    return response()->json([
                        'status' => 505,
                        'message' => 'Account Expired'
                    ])->setStatusCode(505);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }

    public function ResendOtp(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required'
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 0])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 0])->first();

                    $general = $this->general();
                    $otp = random_int(1000, 9999);
                    $data = [
                        'otp' => $otp
                    ];
                    $tableid = [
                        'id' => $user->id
                    ];
                    $this->updateData($data, 'user', $tableid);
                    $email_data = [
                        'name' => $user->name,
                        'email' => $user->email,
                        'username' => $user->username,
                        'title' => 'Account Verification',
                        'sender_mail' => $general->app_email,
                        'app_name' => env('APP_NAME'),
                        'otp' => $otp
                    ];
                    MailController::send_mail($email_data, 'email.verify');
                    return response()->json([
                        'status' => 'success',
                        'message' => 'New OTP Resent to Your Email'
                    ]);
                } else {
                    return response()->json([
                        'message' => 'expired'
                    ])->setStatusCode(505);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }

    public function Signup(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = validator::make($request->all(), [
                'name' => 'required|max:199|min:8',
                'email' => 'required|unique:user,email|max:255|email',
                'phone' => 'required|numeric|unique:user,phone|digits:11',
                'password' => 'required|min:8',
                'username' => 'required|unique:user,username|max:12|string|alpha_num',
                'pin' => 'required|numeric|digits:4'
            ], [
                'name.required' => 'Full Name is Required',
                'email.required' => 'E-mail is Required',
                'phone.required' => 'Phone Number Required',
                'password.required' => 'Password Required',
                'username.required' => 'Username Required',
                'username.unique' => 'Username already Taken',
                'phone.unique' => 'Phone Number already Taken',
                'username.max' => 'Username Maximum Length is 12 ' . $request->username,
                'email.unique' => 'Email Alreay Taken',
                'password.min' => 'Password Not Strong Enough',
                'name.min' => 'Invalid Full Name',
                'name.max' => 'Invalid Full Name',
                'phone.numeric' => 'Phone Number Must be Numeric ' . $request->phone,
                'pin.required' => 'Transaction Pin Required',
                'pin.numeric' => 'Transaction Pin Numeric',
                'pin.digits' => 'Transaction Pin Digits Must Be 4'
            ]);
            // checking referal user details
            if ($request->ref != null) {
                $check_ref = DB::table('user')
                    ->where('username', '=', $request->ref)
                    ->count();
            }
            if ($validator->fails()) {
                return response()->json([
                    'message' => $validator->errors()->first(),
                    'status' => 403
                ])->setStatusCode(403);
            } else if (substr($request->phone, 0, 1) != '0') {
                return response()->json([
                    'message' => 'Invalid Phone Number',
                    'status' => 403
                ])->setStatusCode(403);
            } else if ($request->ref != null && $check_ref == 0) {
                return response()->json([
                    'message' => 'Invalid Referral Username You can Leave the referral Box Empty',
                    'status' => '403'
                ])->setStatusCode(403);
            } else {
                $user = new User();
                $user->name = $request->name;
                $user->username = $request->username;
                $user->email = $request->email;
                $user->phone = $request->phone;
                $user->password = password_hash($request->password, PASSWORD_DEFAULT, array('cost' => 16));
                // $user->password = Hash::make($request->password);
                $user->apikey = bin2hex(openssl_random_pseudo_bytes(30));
                $user->bal = '0.00';
                $user->refbal = '0.00';
                $user->ref = $request->ref;
                $user->type = 'SMART';
                $user->date = Carbon::now('Africa/Lagos')->toDateTimeString();
                $user->kyc = '0';
                $user->status = '0';
                $user->user_limit = $this->adex_key()->default_limit;
                $user->pin = $request->pin;
                $user->save();
                if ($user != null) {
                    // Dispatch account creation/update to background job for faster response
                    // This runs after the HTTP response is sent to the client
                    CreateUserAccounts::dispatch($user->username)->afterResponse();
                    $user = DB::table('user')->where(['id' => $user->id])->first();
                    $user_details = [
                        'username' => $user->username,
                        'name' => $user->name,
                        'phone' => $user->phone,
                        'email' => $user->email,
                        'bal' => number_format($user->bal, 2),
                        'refbal' => number_format($user->refbal, 2),
                        'kyc' => $user->kyc,
                        'type' => $user->type,
                        'pin' => $user->pin,
                        'profile_image' => $user->profile_image,
                        'autofund' => $user->autofund,
                        'payvessel_9psb' => $user->payvessel_9psb,
                        'payvessel_palmpay' => $user->payvessel_palmpay,
                        'payvessel_active' => $user->payvessel_active,
                        'virjupay_dotmfb' => $user->virjupay_dotmfb,
                        'address' => $user->address,
                        'webhook' => $user->webhook,
                        'about' => $user->about,
                        'apikey' => $user->apikey,
                    ];
                    $token = $this->generateapptoken($user->id);
                    $use = $this->core();
                    $general = $this->general();
                    if ($use != null) {
                        if ($use->is_verify_email) {
                            $otp = random_int(1024, 9999);
                            $data = [
                                'otp' => $otp
                            ];
                            $tableid = [
                                'username' => $user->username
                            ];
                            $this->updateData($data, 'user', $tableid);
                            $email_data = [
                                'name' => $user->name,
                                'email' => $user->email,
                                'username' => $user->username,
                                'pin' => $user->pin,
                                'title' => 'Account Verification',
                                'sender_mail' => $general->app_email,
                                'app_name' => env('APP_NAME'),
                                'otp' => $otp
                            ];
                            MailController::send_mail($email_data, 'email.verify');
                            return response()->json([
                                'status' => 'unverify',
                                'username' => $user->username,
                                'token' => $token,
                                'user' => $user_details
                            ]);
                        } else {
                            $data = [
                                'status' => 1
                            ];
                            $tableid = [
                                'username' => $user->username
                            ];
                            $this->updateData($data, 'user', $tableid);
                            $email_data = [
                                'name' => $user->name,
                                'email' => $user->email,
                                'username' => $user->username,
                                'pin' => $user->pin,
                                'title' => 'WELCOME EMAIL',
                                'sender_mail' => $general->app_email,
                                'system_email' => $general->app_email,
                                'app_name' => $general->app_name
                            ];
                            MailController::send_mail($email_data, 'email.welcome');
                            return response()->json([
                                'status' => 'success',
                                'username' => $user->username,
                                'token' => $token,
                                'user' => $user_details
                            ]);
                        }
                    } else {
                        $data = [
                            'status' => 1,
                        ];
                        $tableid = [
                            'username' => $user->username
                        ];
                        $this->updateData($data, 'user', $tableid);
                        $email_data = [
                            'name' => $user->name,
                            'email' => $user->email,
                            'username' => $user->username,
                            'title' => 'WELCOME EMAIL',
                            'sender_mail' => $general->app_email,
                            'system_email' => $general->app_email,
                            'app_name' => $general->app_name
                        ];
                        MailController::send_mail($email_data, 'email.welcome');
                        return response()->json([
                            'status' => 'success',
                            'username' => $user->username,
                            'token' => $token,
                            'user' => $user_details
                        ]);
                    }
                } else {
                    return response()->json(
                        [
                            'status' => 403,
                            'message' => 'Unable to Register User Please Try Again Later',
                        ]
                    )->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }

    public function FingerPrint(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required',
                'password' => 'required'
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                    // Dispatch account creation/update to background job for faster response
                    // This runs after the HTTP response is sent to the client
                    CreateUserAccounts::dispatch($user->username)->afterResponse();
                    $user = DB::table('user')->where(['id' => $user->id])->first();
                    $user_details = [
                        'username' => $user->username,
                        'name' => $user->name,
                        'phone' => $user->phone,
                        'email' => $user->email,
                        'bal' => number_format($user->bal, 2),
                        'refbal' => number_format($user->refbal, 2),
                        'kyc' => $user->kyc,
                        'type' => $user->type,
                        'pin' => $user->pin,
                        'profile_image' => $user->profile_image,
                        'autofund' => $user->autofund,
                        'payvessel_9psb' => $user->payvessel_9psb,
                        'payvessel_palmpay' => $user->payvessel_palmpay,
                        'payvessel_active' => $user->payvessel_active,
                        'virjupay_dotmfb' => $user->virjupay_dotmfb,
                        'address' => $user->address,
                        'webhook' => $user->webhook,
                        'about' => $user->about,
                        'apikey' => $user->apikey,
                    ];
                    $hash = substr(sha1(md5($request->password)), 3, 10);
                    $mdpass = md5($request->password);
                    if ((password_verify($request->password, $user->password)) xor ($request->password == $user->password) xor ($hash == $user->password) xor ($mdpass == $user->password)) {
                        //  if(Hash::check($request->password, $user->password)){
                        if ($user->status == 1) {
                            // here we go .....
                            // Dispatch account creation/update to background job for faster response
                            // This runs after the HTTP response is sent to the client
                            CreateUserAccounts::dispatch($user->username)->afterResponse();
                            return response()->json([
                                'status' => 'success',
                                'message' => 'Login successfully',
                                'user' => $user_details,
                                'token' => $user->app_key
                            ]);
                        } else if ($user->status == 2) {
                            return response()->json([
                                'status' => 403,
                                'message' => $user->username . ' Your Account Has Been Banned'
                            ])->setStatusCode(403);
                        } else if ($user->status == 3) {
                            return response()->json([
                                'status' => 403,
                                'message' => $user->username . ' Your Account Has Been Deactivated'
                            ])->setStatusCode(403);
                        } else if ($user->status == 0) {
                            return response()->json([
                                'status' => 'unverify',
                                'message' => $user->username . ' Your Account Not Yet verified',
                                'user' => $user_details,
                                'token' => $this->generateapptoken($user->id),
                            ]);
                        } else {
                            return response()->json([
                                'status' => 403,
                                'message' => 'System is unable to verify user'
                            ])->setStatusCode(403);
                        }
                    } else {
                        return response()->json([
                            'status' => 403,
                            'message' => 'Invalid Password Note Password is Case Sensitive'
                        ])->setStatusCode(403);
                    }
                } else {
                    return response()->json([
                        'message' => 'expired'
                    ])->setStatusCode(505);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }

    public function APPLOAD(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(505);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                    // Dispatch account creation/update to background job for faster response
                    // This runs after the HTTP response is sent to the client
                    CreateUserAccounts::dispatch($user->username)->afterResponse();
                    $user = DB::table('user')->where(['id' => $user->id])->first();
                    $user_details = [
                        'username' => $user->username,
                        'name' => $user->name,
                        'phone' => $user->phone,
                        'email' => $user->email,
                        'bal' => number_format($user->bal, 2),
                        'refbal' => number_format($user->refbal, 2),
                        'kyc' => $user->kyc,
                        'type' => $user->type,
                        'pin' => $user->pin,
                        'profile_image' => $user->profile_image,
                        'autofund' => $user->autofund,
                        'payvessel_9psb' => $user->payvessel_9psb,
                        'payvessel_palmpay' => $user->payvessel_palmpay,
                        'payvessel_active' => $user->payvessel_active,
                        'virjupay_dotmfb' => $user->virjupay_dotmfb,
                        'address' => $user->address,
                        'webhook' => $user->webhook,
                        'about' => $user->about,
                        'apikey' => $user->apikey,
                    ];
                    $data_purchase = DB::table('data')->where(['username' => $user->username, 'plan_status' => 1])->whereDate('plan_date', Carbon::now('Africa/Lagos'))->get();
                    $total_gb = 0;
                    $gb = 0;
                    $calculate_gb = '0GB';
                    foreach ($data_purchase as $data) {
                        $plans = $data->plan_name;
                        $check_gb = substr($plans, -2);
                        if ($check_gb == 'MB') {
                            $mb = rtrim($plans, 'MB');
                            $gb = $mb / 1024;
                        } elseif ($check_gb == 'GB') {
                            $gb = rtrim($plans, 'GB');
                        } elseif ($check_gb == 'TB') {
                            $tb = rtrim($plans, 'TB');
                            $gb = ceil($tb * 1020);
                        }
                        $total_gb += $gb;
                    }
                    if ($total_gb >= 1024) {
                        $calculate_gb = $total_gb / 1024 . 'TB';
                    } else {
                        $calculate_gb = $total_gb . 'GB';
                    }

                    return response()->json([
                        'status' => 'success',
                        'referral_count' => DB::table('user')->where(['ref' => $user->username])->count(),
                        'user' => $user_details,
                        'data_purchased' => $calculate_gb,
                        'setting' => DB::table('settings')->first(),
                        'notif' => DB::table('notif')->where(['username' => $user->username, 'adex' => 0])->count()
                    ]);
                } else {
                    return response()->json([
                        'message' => 'APP Server Down',
                    ])->setStatusCode(505);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function AppGeneral(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            return response()->json([
                'general' => $this->general(),
                'setting' => $this->core(),
                'feature' => $this->feature(),
                'adex_key' => DB::table('adex_key')->select('bank_name', 'account_number', 'account_name')->first(),
            ]);
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function ManualFunding(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->id), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->id), 'status' => 1])->first();
                $validator = Validator::make($request->all(), [
                    'bank_name' => 'required|string|max:150',
                    'account_number' => 'required|digits:10|numeric',
                    'amount' => 'required|numeric|not_in:0|gt:0'
                ], [
                    'account_number.digits' => 'Your Account Number Must Be 10 Digits',
                ]);
                if ($validator->fails()) {
                    return response()->json([
                        'status' => 403,
                        'message' => $validator->errors()->first()
                    ])->setStatusCode(403);
                } else {
                    $transid = $this->purchase_ref('Bank_');
                    $account_name = trim((string) ($request->account_name ?? ''));
                    if ($account_name === '') {
                        $account_name = trim((string) ($user->name ?? $user->username));
                    }
                    $data_bank = [
                        'account_number' => $request->account_number,
                        'bank_name' => trim((string) $request->bank_name),
                        'bank_code' => '',
                        'account_name' => $account_name,
                        'amount' => $request->amount,
                        'date' => $this->system_date(),
                        'plan_status' => 0,
                        'username' => $user->username,
                        'transid' => $transid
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
                            'mes' => $user->username . ' Transferred  ₦' . number_format($request->amount, 2) . ' to your bank account. Reference is => ' . $transid
                        ];
                        MailController::send_mail($email_data, 'email.purchase');
                    }

                    DB::table('request')->insert(['username' => $user->username, 'message' => $user->username . ' Transferred  ₦' . number_format($request->amount, 2) . ' to your bank account. Reference is => ' . $transid, 'date' => $this->system_date(), 'transid' => $transid, 'status' => 0, 'title' => 'MANUAL BANK TRANSFER']);

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Transfer submitted successfully',
                        'transid' => $transid,
                    ]);
                }
            } else {
                return response()->json([
                    'message' => 'Kindly Logout The Account And Try Again',
                ])->setStatusCode(505);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function Network(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if ($request->type == 'data') {
                return response()->json([
                    'data' => DB::table('network')->where(function ($query) {
                        $query->orWhere('network_cg', 1)->orWhere('network_sme', 1)->orWhere('network_g', 1);
                    })->select('id', 'network', 'plan_id', 'network_sme', 'network_cg', 'network_g')->get()
                ]);
            } else if ($request->type == 'airtime') {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->token ? $request->token : '00'), 'status' => 1]);
                if ($user->count() == 1) {
                    $adex = $user->first();
                    if ($adex->type == 'SMART') {
                        $user_type = strtolower($adex->type);
                    } else if ($adex->type == 'AGENT') {
                        $user_type = strtolower($adex->type);
                    } else if ($adex->type == 'AWUF') {
                        $user_type = strtolower($adex->type);
                    } else if ($adex->type == 'API') {
                        $user_type = strtolower($adex->type);
                    } else {
                        $user_type = 'special';
                    }
                    $network_plan = [];
                    foreach (DB::table('network')->where('network_vtu', 1)->get() as $network) {
                        if ($network->network == '9MOBILE') {
                            $real_network = 'mobile';
                        } else {
                            $real_network = $network->network;
                        }
                        $check_for_vtu = strtolower($real_network) . '_vtu_' . $user_type;
                        $check_for_sns = strtolower($real_network) . '_share_' . $user_type;
                        $airtime_discount = DB::table('airtime_discount')->first();
                        $vtu_price = $airtime_discount->$check_for_vtu;
                        $share_price = $airtime_discount->$check_for_sns;
                        $network_plan[] = ['id' => $network->id, 'plan_id' => $network->plan_id, 'network_vtu' => $network->network_vtu, 'network_share' => $network->network_share, 'amount' => $vtu_price, 'network' => $network->network];
                    }

                    return response()->json([
                        'data' => $network_plan
                    ]);
                } else {
                    return response()->json([
                        'data' => DB::table('network')->where(function ($query) {
                            $query->orWhere('network_vtu', 1)->orWhere('network_share', 1);
                        })->select('id', 'network', 'plan_id', 'network_vtu', 'network_share')->get()
                    ]);
                }
            } else if ($request->type == 'cash') {
                $network = DB::table('network')->where('cash', 1)->select('id', 'network', 'plan_id')->get();
                $cash_plan = [];
                $discount = DB::table('cash_discount')->first();
                foreach ($network as $cash) {
                    if ($cash->network == 'MTN') {
                        $cash_plan[] = ['network' => 'MTN', 'plan_id' => $cash->plan_id, 'id' => $cash->id, 'amount' => $discount->mtn, 'number' => $discount->mtn_number];
                    }
                    if ($cash->network == 'AIRTEL') {
                        $cash_plan[] = ['network' => 'AIRTEL', 'plan_id' => $cash->plan_id, 'id' => $cash->id, 'amount' => $discount->airtel, 'number' => $discount->airtel_number];
                    }
                    if ($cash->network == 'GLO') {
                        $cash_plan[] = ['network' => 'GLO', 'plan_id' => $cash->plan_id, 'id' => $cash->id, 'amount' => $discount->glo, 'number' => $discount->glo_number];
                    }
                    if ($cash->network == '9MOBILE') {
                        $cash_plan[] = ['network' => '9MOBILE', 'plan_id' => $cash->plan_id, 'id' => $cash->id, 'amount' => $discount->mobile, 'number' => $discount->mobile_number];
                    }
                }
                return response()->json([
                    'data' => $cash_plan,
                ]);
            } else if ($request->type == 'data_card') {
                return response()->json([
                    'data' => DB::table('network')->where('data_card', 1)->select('id', 'network', 'plan_id')->get()
                ]);
            } else if ($request->type == 'recharge_card') {
                return response()->json([
                    'data' => DB::table('network')->where('recharge_card', 1)->select('id', 'network', 'plan_id')->get()
                ]);
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'invalid type'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function DataCard(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (!empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifyapptoken($request->id)]);
                if ($check_user->count() == 1) {
                    $adex = $check_user->first();
                    // validate form
                    $main_validator = validator::make($request->all(), [
                        'network' => 'required',
                        // 'network_type' => 'required',
                    ]);
                    // validate user type
                    if ($adex->type == 'SMART') {
                        $user_type = 'smart';
                    } else if ($adex->type == 'AGENT') {
                        $user_type = 'agent';
                    } else if ($adex->type == 'AWUF') {
                        $user_type = 'awuf';
                    } else if ($adex->type == 'API') {
                        $user_type = 'api';
                    } else {
                        $user_type = 'special';
                    }
                    if ($main_validator->fails()) {
                        return response()->json([
                            'message' => $main_validator->errors()->first(),
                            'status' => 403
                        ])->setStatusCode(403);
                    } else {
                        if (DB::table('network')->where('plan_id', $request->network)->count() == 1) {
                            $get_network = DB::table('network')->where('plan_id', $request->network)->first();

                            $all_plan = DB::table('data_card_plan')->where(['network' => $get_network->network, 'plan_status' => 1]);
                            if ($all_plan->count() > 0) {
                                foreach ($all_plan->get() as $adex => $plan) {
                                    $data_plan[] = ['name' => $plan->name . $plan->plan_size . ' ' . $plan->plan_type . ' = ₦' . number_format($plan->$user_type, 2) . ' ' . $plan->plan_day, 'plan_id' => $plan->plan_id, 'amount' => '₦' . number_format($plan->$user_type, 2), 'id' => $plan->id];
                                }
                            }
                            return response()->json([
                                'status' => 'success',
                                'data' => $data_plan,
                            ]);
                        } else {
                            return response()->json([
                                'message' => 'please select network'
                            ])->setStatusCode(403);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised'
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function RechargeCard(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (!empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifyapptoken($request->id)]);
                if ($check_user->count() == 1) {
                    $adex = $check_user->first();

                    // validate form
                    $main_validator = validator::make($request->all(), [
                        'network' => 'required',
                        // 'network_type' => 'required',
                    ]);
                    // validate user type
                    if ($adex->type == 'SMART') {
                        $user_type = 'smart';
                    } else if ($adex->type == 'AGENT') {
                        $user_type = 'agent';
                    } else if ($adex->type == 'AWUF') {
                        $user_type = 'awuf';
                    } else if ($adex->type == 'API') {
                        $user_type = 'api';
                    } else {
                        $user_type = 'special';
                    }
                    if ($main_validator->fails()) {
                        return response()->json([
                            'message' => $main_validator->errors()->first(),
                            'status' => 403
                        ])->setStatusCode(403);
                    } else {
                        if (DB::table('network')->where('plan_id', $request->network)->count() == 1) {
                            $get_network = DB::table('network')->where('plan_id', $request->network)->first();

                            $all_plan = DB::table('recharge_card_plan')->where(['network' => $get_network->network, 'plan_status' => 1]);
                            if ($all_plan->count() > 0) {
                                foreach ($all_plan->get() as $adex => $plan) {
                                    $data_plan[] = ['name' => $plan->name . ' = ₦' . number_format($plan->$user_type, 2), 'plan_id' => $plan->plan_id, 'amount' => '₦' . number_format($plan->$user_type, 2), 'id' => $plan->id];
                                }
                            } else {
                                $data_plan = [];
                            }
                            return response()->json([
                                'status' => 'success',
                                'data' => $data_plan,
                            ]);
                        } else {
                            return response()->json([
                                'message' => 'please select network'
                            ])->setStatusCode(403);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised'
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function NetworkType(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (!empty($request->id)) {
                $net = DB::table('network')->where(['plan_id' => $request->id]);
                if ($net->count() != 0) {
                    $network = $net->first();
                    if ($request->type == 'data') {
                        $data_plan = [];
                        if ($network->network_sme == 1) {
                            $data_plan[] = ['network' => 'SME', 'plan_id' => '1', 'id' => 1];
                        }
                        if ($network->network_g == 1) {
                            $data_plan[] = ['network' => 'GIFTING', 'plan_id' => '2', 'id' => 2];
                        }
                        if ($network->network_cg == 1) {
                            $data_plan[] = ['network' => 'COOPERATE GIFTING', 'plan_id' => '3', 'id' => 3];
                        }
                        return response()->json([
                            'data' => $data_plan
                        ]);
                    } else if ($request->type == 'airtime') {
                        $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->token), 'status' => 1]);
                        if ($user->count() == 1) {
                            $adex = $user->first();
                            if ($adex->type == 'SMART') {
                                $user_type = strtolower($adex->type);
                            } else if ($adex->type == 'AGENT') {
                                $user_type = strtolower($adex->type);
                            } else if ($adex->type == 'AWUF') {
                                $user_type = strtolower($adex->type);
                            } else if ($adex->type == 'API') {
                                $user_type = strtolower($adex->type);
                            } else {
                                $user_type = 'special';
                            }
                            if ($network->network == '9MOBILE') {
                                $real_network = 'mobile';
                            } else {
                                $real_network = $network->network;
                            }
                            $check_for_vtu = strtolower($real_network) . '_vtu_' . $user_type;
                            $check_for_sns = strtolower($real_network) . '_share_' . $user_type;
                            $airtime_discount = DB::table('airtime_discount')->first();
                            $vtu_price = $airtime_discount->$check_for_vtu;
                            $share_price = $airtime_discount->$check_for_sns;
                        } else {
                            $vtu_price = 0;
                            $share_price = 0;
                        }

                        $airtime_plan = [];
                        if ($network->network_vtu == 1) {
                            $airtime_plan[] = ['network' => 'VTU', 'plan_id' => 'vtu', 'id' => 1, 'amount' => $vtu_price];
                        }
                        if ($network->network_share == 1) {
                            $airtime_plan[] = ['network' => 'SHARE AND SELL', 'plan_id' => 'sns', 'id' => 2, 'amount' => $share_price];
                        }
                        return response()->json([
                            'data' => $airtime_plan
                        ]);
                    } else {
                        return response()->json([
                            'status' => 403,
                            'message' => 'invalid type'
                        ])->setStatusCode(403);
                    }
                } else {
                    return response()->json([
                        'message' => 'Select Network'
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'message' => 'Select Network'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function DataPlans(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (!empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifyapptoken($request->id)]);
                if ($check_user->count() == 1) {
                    $adex = $check_user->first();

                    // validate form
                    $main_validator = validator::make($request->all(), [
                        'network' => 'required',
                        'network_type' => 'required',
                    ]);
                    // validate user type
                    if ($adex->type == 'SMART') {
                        $user_type = 'smart';
                    } else if ($adex->type == 'AGENT') {
                        $user_type = 'agent';
                    } else if ($adex->type == 'AWUF') {
                        $user_type = 'awuf';
                    } else if ($adex->type == 'API') {
                        $user_type = 'api';
                    } else {
                        $user_type = 'special';
                    }
                    if ($main_validator->fails()) {
                        return response()->json([
                            'message' => $main_validator->errors()->first(),
                            'status' => 403
                        ])->setStatusCode(403);
                    } else {
                        if (DB::table('network')->where('plan_id', $request->network)->count() == 1) {
                            $get_network = DB::table('network')->where('plan_id', $request->network)->first();
                            $all_plan = DB::table('data_plan')->where(['network' => $get_network->network, 'plan_type' => $request->network_type, 'plan_status' => 1]);
                            if ($all_plan->count() > 0) {
                                foreach ($all_plan->get() as $adex => $plan) {
                                    $data_plan[] = ['name' => $plan->plan_name . $plan->plan_size . ' ' . $plan->plan_type . ' = ₦' . number_format($plan->$user_type, 2) . ' ' . $plan->plan_day, 'plan_id' => $plan->plan_id, 'amount' => '₦' . number_format($plan->$user_type, 2), 'id' => $plan->id];
                                    ;
                                }
                            } else {
                                $data_plan = [];
                            }
                            return response()->json([
                                'status' => 'success',
                                'data' => $data_plan,
                                'network' => $get_network->network,
                                'plan_type' => $request->network_type
                            ]);
                        } else {
                            return response()->json([
                                'message' => 'please select network'
                            ])->setStatusCode(403);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised'
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function TransactionPin(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            // validate form
            $main_validator = validator::make($request->all(), [
                'pin' => 'required|numeric|digits:4',
                'user_id' => 'required',
            ]);

            if ($main_validator->fails()) {
                return response()->json([
                    'message' => $main_validator->errors()->first(),
                    'status' => 403
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
                    if ($user->pin == $request->pin) {
                        return response()->json([
                            'message' => 'correct',
                            'status' => 'success'
                        ]);
                    } else {
                        return response()->json([
                            'message' => 'Invalid Transaction Pin',
                        ])->setStatusCode(403);
                    }
                } else {
                    return response()->json([
                        'message' => 'Account Log Out',
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function CableBillID(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if ($request->type == 'cable') {
                $cable_plan = [];
                $cable_lock = DB::table('cable_result_lock')->first();
                $cable_price = DB::table('cable_charge')->first();
                $cable_plan_id = DB::table('cable_id')->get();
                foreach ($cable_plan_id as $id) {
                    if ($id->cable_name == 'DSTV') {
                        if ($cable_lock->dstv == 1) {
                            $cable_plan[] = ['network' => 'DSTV', 'plan_id' => $id->plan_id, 'id' => $id->id, 'amount' => $cable_price->dstv, 'number' => $cable_price->direct];
                        }
                    }
                    if ($id->cable_name == 'GOTV') {
                        if ($cable_lock->gotv == 1) {
                            $cable_plan[] = ['network' => 'GOTV', 'plan_id' => $id->plan_id, 'id' => $id->id, 'amount' => $cable_price->gotv, 'number' => $cable_price->direct];
                        }
                    }

                    if ($id->cable_name == 'STARTIME') {
                        if ($cable_lock->startime == 1) {
                            $cable_plan[] = ['network' => 'STARTIME', 'plan_id' => $id->plan_id, 'id' => $id->id, 'amount' => $cable_price->startime, 'number' => $cable_price->direct];
                        }
                    }
                }
                return response()->json([
                    'data' => $cable_plan
                ]);
            } else if ($request->type == 'bill') {
                $bill_plan = [];
                $bill_id = DB::table('bill_plan')->where('plan_status', 1)->get();
                $bill_price = DB::table('bill_charge')->first();
                foreach ($bill_id as $id) {
                    $bill_plan[] = ['network' => $id->disco_name, 'plan_id' => $id->plan_id, 'id' => $id->id, 'number' => $bill_price->direct, 'amount' => $bill_price->bill];
                }
                return response()->json([
                    'data' => $bill_plan
                ]);
            } else if ($request->type == 'exam') {
                $exam_plan = [];
                $exam_id = DB::table('exam_id')->get();
                $exam_lock = DB::table('cable_result_lock')->first();
                $exam_price = DB::table('result_charge')->first();

                foreach ($exam_id as $id) {
                    if ($id->exam_name == 'WAEC') {
                        if ($exam_lock->waec == 1) {
                            $exam_plan[] = ['network' => $id->exam_name, 'plan_id' => $id->plan_id, 'amount' => $exam_price->waec, 'id' => $id->id];
                        }
                    }

                    if ($id->exam_name == 'NECO') {
                        if ($exam_lock->neco == 1) {
                            $exam_plan[] = ['network' => $id->exam_name, 'plan_id' => $id->plan_id, 'amount' => $exam_price->neco, 'id' => $id->id];
                        }
                    }

                    if ($id->exam_name == 'NABTEB') {
                        if ($exam_lock->nabteb == 1) {
                            $exam_plan[] = ['network' => $id->exam_name, 'plan_id' => $id->plan_id, 'amount' => $exam_price->nabteb, 'id' => $id->id];
                        }
                    }
                }
                return response()->json([
                    'status' => 'success',
                    'data' => $exam_plan
                ]);
            } else {
                return response()->json([
                    'message' => 'Not Avialable'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function CablePlan(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (DB::table('cable_id')->where('plan_id', $request->cable)->count() == 1) {
                $cable_plan = [];
                $cable_id = DB::table('cable_id')->where('plan_id', $request->cable)->first();
                $cable_get = DB::table('cable_plan')->where(['plan_status' => 1, 'cable_name' => $cable_id->cable_name])->get();
                foreach ($cable_get as $plan) {
                    $cable_plan[] = ['id' => $plan->id, 'name' => $plan->plan_name . ' ' . '₦' . number_format($plan->plan_price, 2), 'amount' => $plan->plan_price, 'plan_id' => $plan->plan_id];
                }
                return response()->json(
                    [
                        'data' => $cable_plan
                    ]
                );
            } else {
                return response()->json([
                    'message' => 'Cable Required'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function PriceList(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifyapptoken($request->user_id)]);
            if ($check_user->count() == 1) {
                $adex = $check_user->first();
                // validate user type
                if ($adex->type == 'SMART') {
                    $user_type = 'smart';
                    $mtn_vtu = 'mtn_vtu_smart';
                    $mobile_vtu = 'mobile_vtu_smart';
                    $airtel_vtu = 'airtel_vtu_smart';
                    $glo_vtu = 'glo_vtu_smart';

                    $mtn_share = 'mtn_share_smart';
                    $mobile_share = 'mobile_share_smart';
                    $airtel_share = 'airtel_share_smart';
                    $glo_share = 'glo_share_smart';
                } else if ($adex->type == 'AGENT') {
                    $user_type = 'agent';

                    $mtn_vtu = 'mtn_vtu_agent';
                    $mobile_vtu = 'mobile_vtu_agent';
                    $airtel_vtu = 'airtel_vtu_agent';
                    $glo_vtu = 'glo_vtu_agent';

                    $mtn_share = 'mtn_share_agent';
                    $mobile_share = 'mobile_share_agent';
                    $airtel_share = 'airtel_share_agent';
                    $glo_share = 'glo_share_agent';
                } else if ($adex->type == 'AWUF') {
                    $user_type = 'awuf';

                    $mtn_vtu = 'mtn_vtu_awuf';
                    $mobile_vtu = 'mobile_vtu_awuf';
                    $airtel_vtu = 'airtel_vtu_awuf';
                    $glo_vtu = 'glo_vtu_awuf';

                    $mtn_share = 'mtn_share_awuf';
                    $mobile_share = 'mobile_share_awuf';
                    $airtel_share = 'airtel_share_awuf';
                    $glo_share = 'glo_share_awuf';
                } else if ($adex->type == 'API') {
                    $user_type = 'api';

                    $mtn_vtu = 'mtn_vtu_api';
                    $mobile_vtu = 'mobile_vtu_api';
                    $airtel_vtu = 'airtel_vtu_api';
                    $glo_vtu = 'glo_vtu_api';

                    $mtn_share = 'mtn_share_api';
                    $mobile_share = 'mobile_share_api';
                    $airtel_share = 'airtel_share_api';
                    $glo_share = 'glo_share_api';
                } else {
                    $user_type = 'special';

                    $mtn_vtu = 'mtn_vtu_special';
                    $mobile_vtu = 'mobile_vtu_special';
                    $airtel_vtu = 'airtel_vtu_special';
                    $glo_vtu = 'glo_vtu_special';

                    $mtn_share = 'mtn_share_special';
                    $mobile_share = 'mobile_share_special';
                    $airtel_share = 'airtel_share_special';
                    $glo_share = 'glo_share_special';
                }
                $all_plan = DB::table('data_plan')->where(['plan_status' => 1]);
                if ($all_plan->count() > 0) {
                    foreach ($all_plan->get() as $plan) {
                        $data_plan[] = ['plan' => $plan->plan_name . $plan->plan_size . ' ' . $plan->plan_type, 'network' => $plan->network, 'price' => '₦' . number_format($plan->$user_type, 2), 'id' => $plan->id];
                        ;
                    }
                } else {
                    $data_plan = [];
                }
                $airtime = DB::table('airtime_discount')->first();
                $airtime_plan = [];
                $airtime_plan[] = ['network' => 'MTN VTU', 'percentage' => $airtime->$mtn_vtu];
                $airtime_plan[] = ['network' => 'AIRTEL VTU', 'percentage' => $airtime->$airtel_vtu];
                $airtime_plan[] = ['network' => 'GLO VTU', 'percentage' => $airtime->$glo_vtu];
                $airtime_plan[] = ['network' => '9MOBILE VTU', 'percentage' => $airtime->$mobile_vtu];

                $airtime_plan[] = ['network' => 'MTN SNS', 'percentage' => $airtime->$mtn_share];
                $airtime_plan[] = ['network' => 'AIRTEL SNS', 'percentage' => $airtime->$airtel_share];
                $airtime_plan[] = ['network' => 'GLO SNS', 'percentage' => $airtime->$glo_share];
                $airtime_plan[] = ['network' => '9MOBILE SNS', 'percentage' => $airtime->$mobile_share];
                $cable_plan = [];
                foreach (DB::table('cable_plan')->where(['plan_status' => 1])->get() as $plan) {
                    $cable_plan[] = ['cable_name' => $plan->cable_name, 'plan_name' => $plan->plan_name, 'plan_price' => '₦' . number_format($plan->plan_price, 2)];
                }

                $exam_list = [];
                $exam_id = DB::table('exam_id')->get();
                $exam_price = DB::table('result_charge')->first();
                foreach ($exam_id as $exam) {
                    if ($exam->exam_name == 'WAEC') {
                        $exam_list[] = ['exam_name' => $exam->exam_name, 'amount' => '₦' . number_format($exam_price->waec, 2)];
                    }
                    if ($exam->exam_name == 'NECO') {
                        $exam_list[] = ['exam_name' => $exam->exam_name, 'amount' => '₦' . number_format($exam_price->neco, 2)];
                    }

                    if ($exam->exam_name == 'NABTEB') {
                        $exam_list[] = ['exam_name' => $exam->exam_name, 'amount' => '₦' . number_format($exam_price->nabteb, 2)];
                    }
                }
                return response()->json([
                    'status' => 'success',
                    'data' => $data_plan,
                    'airtime' => $airtime_plan,
                    'cable' => $cable_plan,
                    'exam' => $exam_list
                ]);
            } else {
                return redirect(env('ERROR_500'));
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function NewPin(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required|string',
                'transaction_pin' => 'required|digits:4',
            ], [
                'transaction_pin.required' => 'Transaction Pin Required',
                'transaction_pin.digits' => 'Transaction Pin Digit Must Be 4 Digits'
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();

                    DB::table('user')->where(['id' => $user->id])->update(['pin' => $request->transaction_pin, 'otp' => null]);
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();

                    return response()->json([
                        'status' => 'success',
                    ]);
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid User'
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function ChangePin(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required|string',
                'new_pin' => 'required|digits:4',
                'old_pin' => 'nullable|digits:4',
                'password' => 'nullable|string',
            ], [
                'new_pin.required' => 'New Transaction Pin Required',
                'new_pin.digits' => 'New Transaction Pin Must Be 4 Digits',
                'old_pin.digits' => 'Old Transaction Pin Must Be 4 Digits',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            }

            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() != 1) {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'Invalid User'
                ])->setStatusCode(403);
            }

            $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
            $oldPin = trim((string) $request->old_pin);
            $password = (string) $request->password;
            $canChange = false;

            if (!empty($oldPin) && $user->pin == $oldPin) {
                $canChange = true;
            }

            if (!$canChange && !empty($password)) {
                $hash = substr(sha1(md5($password)), 3, 10);
                $mdpass = md5($password);
                if ((password_verify($password, $user->password)) xor ($password == $user->password) xor ($hash == $user->password) xor ($mdpass == $user->password)) {
                    $canChange = true;
                }
            }

            if (!$canChange) {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'Old PIN or password is incorrect'
                ])->setStatusCode(403);
            }

            DB::table('user')->where(['id' => $user->id])->update([
                'pin' => $request->new_pin,
                'otp' => null,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Transaction Pin updated',
            ]);
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function CompleteProfile(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required|string',
                'transaction_pin' => 'required|digits:4',
            ], [
                'transaction_pin.required' => 'Transaction Pin Required',
                'transaction_pin.digits' => 'Transaction Pin Digit Must Be 4 Digits'
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first()
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                    DB::table('user')->where(['id' => $user->id])->update(['pin' => $request->transaction_pin]);
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                    $email_data = [
                        'name' => $user->name,
                        'email' => $user->email,
                        'username' => $user->username,
                        'title' => 'WELCOME EMAIL',
                        'sender_mail' => $this->general()->app_email,
                        'system_email' => $this->general()->app_email,
                        'app_name' => $this->general()->app_name,
                        'pin' => $user->pin,
                    ];
                    MailController::send_mail($email_data, 'email.welcome');
                    $user_details = [
                        'username' => $user->username,
                        'name' => $user->name,
                        'phone' => $user->phone,
                        'email' => $user->email,
                        'bal' => number_format($user->bal, 2),
                        'refbal' => number_format($user->refbal, 2),
                        'kyc' => $user->kyc,
                        'type' => $user->type,
                        'pin' => $user->pin,
                        'profile_image' => $user->profile_image,
                        'payvessel_9psb' => $user->payvessel_9psb,
                        'payvessel_palmpay' => $user->payvessel_palmpay,
                        'payvessel_active' => $user->payvessel_active,
                        'virjupay_dotmfb' => $user->virjupay_dotmfb,
                        'address' => $user->address,
                        'webhook' => $user->webhook,
                        'about' => $user->about,
                        'apikey' => $user->apikey,
                        'notif' => DB::table('notif')->where(['username' => $user->username, 'adex' => 0])->count(),
                    ];
                    return response()->json([
                        'status' => 'success',
                        'user' => $user_details
                    ]);
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Invalid User'
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function DepositTransaction(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
                $trans = [];

                if ($request->post_number == '10') {
                    $trans = DB::table('message')->where(function ($function) {
                        $function->orWhere('role', 'debit')->orWhere('role', 'credit');
                    })->where('username', $user->username)->orderBy('id', 'desc')->get()->take(10);
                } else {
                    $trans = DB::table('message')->where(function ($function) {
                        $function->orWhere('role', 'debit')->orWhere('role', 'credit');
                    })->where('username', $user->username)->orderBy('id', 'desc')->get()->take(20);
                }
                return response()->json([
                    'status' => 'success',
                    'trans' => $trans
                ]);
            } else {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'Invalid User'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function TransactionInvoice(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
                if (DB::table('message')->where(['transid' => $request->transid, 'username' => $user->username])->count() == 1) {
                    $main_trans = DB::table('message')->where(['transid' => $request->transid, 'username' => $user->username])->first();
                    if ($main_trans->role == 'data') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('data')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'airtime') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('airtime')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'credit') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('deposit')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'cash') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('cash')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'bill') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('bill')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'cable') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('cable')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'exam') {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('exam')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first()
                        ];
                    } else if ($main_trans->role == 'data_card') {
                        $data_card = DB::table('data_card')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first();
                        $pin_rows = DB::table('dump_data_card_pin')->where(['username' => $user->username, 'transid' => $main_trans->transid])->get();
                        $pins = [];
                        $serials = [];
                        foreach ($pin_rows as $row) {
                            if (!empty($row->pin)) {
                                $pins[] = $row->pin;
                            }
                            if (!empty($row->serial)) {
                                $serials[] = $row->serial;
                            }
                        }
                        $data = $data_card ? (array) $data_card : [];
                        if (count($pins) > 0) {
                            $data['pin'] = implode(',', $pins);
                        }
                        if (count($serials) > 0) {
                            $data['serial'] = implode(',', $serials);
                        }
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => $data
                        ];
                    } else if ($main_trans->role == 'recharge_card') {
                        $recharge_card = DB::table('recharge_card')->where(['username' => $user->username, 'transid' => $main_trans->transid])->first();
                        $pin_rows = DB::table('dump_recharge_card_pin')->where(['username' => $user->username, 'transid' => $main_trans->transid])->get();
                        $pins = [];
                        $serials = [];
                        foreach ($pin_rows as $row) {
                            if (!empty($row->pin)) {
                                $pins[] = $row->pin;
                            }
                            if (!empty($row->serial)) {
                                $serials[] = $row->serial;
                            }
                        }
                        $data = $recharge_card ? (array) $recharge_card : [];
                        if (count($pins) > 0) {
                            $data['pin'] = implode(',', $pins);
                        }
                        if (count($serials) > 0) {
                            $data['serial'] = implode(',', $serials);
                        }
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => $data
                        ];
                    } else if (in_array($main_trans->role, ['referral earning', 'earning'], true)) {
                        $return_trans = [
                            'main_trans' => $main_trans,
                            'data' => DB::table('referral_withdrawal')->where([
                                'username' => $user->username,
                                'transid' => $main_trans->transid,
                            ])->first(),
                        ];
                    } else {
                        $return_trans = [
                            'main_trans' => $main_trans
                        ];
                    }

                    return response()->json([
                        'status' => 'success',
                        'trans' => $return_trans
                    ]);
                } else {
                    return response()->json([
                        'message' => 'Transaction ID Not Found'
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'message' => 'User Not Authorized'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function TransactionHistory(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required|string',
                'type' => 'required|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'status' => 'fail',
                    'message' => $validator->errors()->first(),
                ], 403);
            }

            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                $search = strtolower((string) $request->input('search', ''));
                // the transaction type  (data as output)
                if ($request->type == 'data') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('data')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('data')->where(['username' => $user->username])->where(function ($query) use ($search) {
                                $query->orWhere('network', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('api_response', 'LIKE', "%$search%")->orWhere('plan_phone', 'LIKE', "%$search%")->orWhere('system', 'LIKE', "%$search%")->orWhere('network_type', 'LIKE', "%$search%")->orWhere('wallet', 'LIKE', "%$search%")->orWhere('plan_name', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }

                    // the transaction type (airtime output)
                } else if ($request->type == 'airtime') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('airtime')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('airtime')->where(['username' => $user->username])->where(function ($query) use ($search) {
                                $query->orWhere('network', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('plan_phone', 'LIKE', "%$search%")->orWhere('system', 'LIKE', "%$search%")->orWhere('network_type', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else if ($request->type == 'deposit') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('deposit')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('deposit')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('amount', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%")->orWhere('date', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('wallet_type', 'LIKE', "%$search%")->orWhere('type', 'LIKE', "%$search%")->orWhere('credit_by', 'LIKE', "%$search%")->orWhere('charges', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else if ($request->type == 'cash') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('cash')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('cash')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('amount', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%")->orWhere('amount_credit', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('payment_type', 'LIKE', "%$search%")->orWhere('network', 'LIKE', "%$search%")->orWhere('sender_number', 'LIKE', "%$search%")->orWhere('system', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } elseif ($request->type == 'bill') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('bill')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('bill')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('disco_name', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('meter_number', 'LIKE', "%$search%")->orWhere('meter_type', 'LIKE', "%$search%")->orWhere('customer_name', 'LIKE', "%$search%")->orWhere('token', 'LIKE', "%$search%")->orWhere('system', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } elseif ($request->type == 'earning') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('message')->where('username', $user->username)->whereIn('role', ['referral earning', 'earning'])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('message')->where('username', $user->username)->whereIn('role', ['referral earning', 'earning'])->Where(function ($query) use ($search) {
                                $query->orWhere('adex_date', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else if ($request->type == 'cable') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('cable')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('cable')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('amount', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('charges', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('cable_plan', 'LIKE', "%$search%")->orWhere('cable_name', 'LIKE', "%$search%")->orWhere('iuc', 'LIKE', "%$search%")->orWhere('customer_name', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else if ($request->type == 'exam') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('exam')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('exam')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('amount', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%")->orWhere('purchase_code', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('exam_name', 'LIKE', "%$search%")->orWhere('quantity', 'LIKE', "%$search%")->orWhere('username', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else if ($request->type == 'data_card') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('data_card')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('data_card')->Where(function ($query) use ($search) {
                                $query->orWhere('username', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('load_pin', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('system', 'LIKE', "%$search%")->orWhere('plan_type', 'LIKE', "%$search%")->orWhere('card_name', 'LIKE', "%$search%")->orWhere('plan_name', 'LIKE', "%$search%");
                            })->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else if ($request->type == 'recharge_card') {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('recharge_card')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('recharge_card')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('username', 'LIKE', "%$search%")->orWhere('plan_date', 'LIKE', "%$search%")->orWhere('load_pin', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('system', 'LIKE', "%$search%")->orWhere('card_name', 'LIKE', "%$search%")->orWhere('plan_name', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                } else {
                    if (empty($search)) {
                        return response()->json([
                            'data' => DB::table('message')->where(['username' => $user->username])->orderBy('id', 'desc')->paginate(25)
                        ]);
                    } else {
                        return response()->json([
                            'data' => DB::table('message')->where(['username' => $user->username])->Where(function ($query) use ($search) {
                                $query->orWhere('adex_date', 'LIKE', "%$search%")->orWhere('oldbal', 'LIKE', "%$search%")->orWhere('transid', 'LIKE', "%$search%")->orWhere('newbal', 'LIKE', "%$search%")->orWhere('message', 'LIKE', "%$search%");
                            })->orderBy('id', 'desc')->paginate(25)
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'message' => 'User Not Found',
                ])->setStatusCode(502);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function DeleteUserAccountNot(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required',
                'reason' => 'nullable|string|max:2000',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first(),
                ])->setStatusCode(403);
            }
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                $general = $this->general();
                $requestRef = $this->purchase_ref('DELREQ_');
                foreach (DB::table('user')->where('status', 1)->where(function ($query) {
                    $query->orWhere('type', 'ADMIN')->orWhere('type', 'CUSTOMER');
                })->get() as $admin_user) {
                    $email_data = [
                        'email' => $admin_user->email,
                        'username' => $admin_user->username,
                        'title' => 'Account deletion request — ' . strtoupper($user->username),
                        'app_name' => env('APP_NAME'),
                        'app_url' => env('APP_URL'),
                        'app_phone' => $general->app_phone ?? null,
                        'account_username' => $user->username,
                        'account_email' => $user->email,
                        'account_name' => $user->name,
                        'phone' => $user->phone,
                        'account_balance' => number_format($user->bal, 2),
                        'account_type' => $user->type,
                        'date' => $this->system_date(),
                        'request_ref' => $requestRef,
                        'reason' => $request->input('reason'),
                    ];
                    MailController::send_mail($email_data, 'email.delete_account_request');
                }

                return response()->json([
                    'status' => 'success',
                    'message' => 'sent',
                ]);
            }

            return response()->json([
                'message' => 'expired',
            ])->setStatusCode(505);
        }

        return response()->json([
            'message' => 'APP Server Down',
        ])->setStatusCode(403);
    }

    public function SendOtp(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                $otp = random_int(1000, 9999);
                $data = [
                    'otp' => $otp
                ];
                $tableid = [
                    'id' => $user->id
                ];
                $this->updateData($data, 'user', $tableid);
                $email_data = [
                    'name' => $user->name,
                    'email' => $user->email,
                    'username' => $user->username,
                    'title' => 'Account Verification',
                    'pin' => $user->pin,
                    'sender_mail' => env('MAIL_FROM_ADDRESS'),
                    'app_name' => env('APP_NAME'),
                    'otp' => $otp
                ];
                MailController::send_mail($email_data, 'email.reset_pin');
                return response()->json([
                    'status' => 'success',
                    'otp' => $otp
                ]);
            } else {
                return response()->json([
                    'message' => 'User Not Found',
                ])->setStatusCode(502);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function AppSystemNotification(Request $request)
    {
        $request->validate([
            'app_key' => 'required|string',
        ]);

        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
            if ($user) {
                $paginationLimit = 25;
                $records = DB::table('notif')
                    ->where(['username' => $user->username])
                    ->orderBy('id', 'desc')
                    ->paginate($paginationLimit);

                // Update all retrieved records
                foreach ($records as $record) {
                    DB::table('notif')
                        ->where('id', $record->id)
                        ->update(['adex' => 1]);
                }

                // Return the updated records
                return response()->json(['data' => $records], 200);
            }
            return response()->json([
                'message' => 'User Not Found',
            ])->setStatusCode(502);
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function ClearNotification(Request $request)
    {
        $request->validate([
            'user_id' => 'required|string',
        ]);
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
            if ($user) {
                DB::table('notif')->where(['username' => $user->username])->delete();

                return response()->json([
                    'status' => 'success'
                ], 200);
            }
            return response()->json([
                'message' => 'User Not Found',
            ])->setStatusCode(502);
        }
        return response()->json([
            'message' => 'APP Server Down',
        ])->setStatusCode(505);
    }

    public function recentTransaction(Request $request)
    {
        $request->validate([
            'user_id' => 'required|string',
        ]);
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->user_id), 'status' => 1])->first();
            if ($user) {
                return response()->json([
                    'status' => 'success',
                    'data' => DB::table('message')
                        ->where('username', $user->username)
                        ->orderBy('id', 'desc')
                        ->limit(10)
                        ->select('role', 'amount', 'transid', 'adex_date', 'plan_status')
                        ->get()
                ], 200);
            }
            return response()->json([
                'message' => 'User Not Found',
            ])->setStatusCode(502);
        }
        return response()->json([
            'message' => 'APP Server Down',
        ])->setStatusCode(505);
    }

    public function ProfileImage(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifyapptoken($request->user_id)]);
            if ($check_user->count() == 1) {
                $user = $check_user->first();
                if ($request->has('image')) {
                    $image = $request->file('image');
                    $save_here = 'profile_image';
                    $profile_image_name = $user->username . '_' . time() . '.' . $image->getClientOriginalExtension();

                    $path = $request->file('image')->storeAs($save_here, $profile_image_name);

                    // Create public URL for the stored image (same as SecureController)
                    $public_url = url('') . '/' . $path;

                    DB::table('user')->where(['id' => $user->id])->update(['profile_image' => $public_url]);

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Profile image uploaded successfully',
                        'image_url' => $public_url
                    ]);
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Image File Empty'
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }
    }

    public function Notification(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') != $request->header('Authorization')) {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }

        $user = $this->resolveUserFromAppKey($request);
        if ($user === null) {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to authenticate. Send app_key in JSON body.',
            ])->setStatusCode(403);
        }

        $page = max(1, (int) $request->input('page', 1));
        $perPage = min(100, max(1, (int) $request->input('per_page', 30)));

        $paginator = DB::table('notif')
            ->where(['username' => $user->username])
            ->orderBy('id', 'desc')
            ->paginate($perPage, ['*'], 'page', $page);

        $unreadCount = DB::table('notif')->where(['username' => $user->username, 'adex' => 0])->count();

        $items = collect($paginator->items())->map(function ($row) {
            return [
                'id' => (int) $row->id,
                'message' => $row->message,
                'date' => $row->date,
                'read' => (int) ($row->adex ?? 0) === 1,
            ];
        })->values()->all();

        return response()->json([
            'status' => 'success',
            'unread_count' => $unreadCount,
            'notifications' => $items,
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
        ]);
    }

    /**
     * Mark one notification as read (adex = 1).
     * Body JSON: app_key, notification_id
     */
    public function MarkNotificationRead(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') != $request->header('Authorization')) {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }

        $user = $this->resolveUserFromAppKey($request);
        if ($user === null) {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to authenticate. Send app_key in JSON body.',
            ])->setStatusCode(403);
        }

        $notificationId = $request->input('notification_id');
        if ($notificationId === null || $notificationId === '') {
            return response()->json([
                'status' => 403,
                'message' => 'notification_id is required',
            ])->setStatusCode(403);
        }

        // Mark specific notification as read
        $updated = DB::table('notif')
            ->where(['username' => $user->username, 'id' => $notificationId])
            ->update(['adex' => 1]);

        if ($updated) {
            $unreadCount = DB::table('notif')->where(['username' => $user->username, 'adex' => 0])->count();

            return response()->json([
                'status' => 'success',
                'message' => 'Notification marked as read',
                'unread_count' => $unreadCount,
            ]);
        }

        return response()->json([
            'status' => 'error',
            'message' => 'Notification not found',
        ])->setStatusCode(404);
    }

    /**
     * Mark all notifications as read for this user.
     * Body JSON: app_key
     */
    public function MarkAllNotificationsRead(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') != $request->header('Authorization')) {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }

        $user = $this->resolveUserFromAppKey($request);
        if ($user === null) {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to authenticate. Send app_key in JSON body.',
            ])->setStatusCode(403);
        }

        DB::table('notif')->where(['username' => $user->username])->update(['adex' => 1]);

        return response()->json([
            'status' => 'success',
            'message' => 'All notifications marked as read',
            'unread_count' => 0,
        ]);
    }

    /**
     * [Auth::RegisterPushDevice] Upsert FCM install into app_user by username (same row on reinstall / new device_id).
     * Body: app_key, username, device_token, device_id, optional device_name.
     */
    public function RegisterPushDevice(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') != $request->header('Authorization')) {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(505);
        }

        $validator = Validator::make($request->all(), [
            'app_key' => 'required|string',
            'username' => 'required|string',
            'device_token' => 'required|string',
            'device_id' => 'required|string|max:128',
            'device_name' => 'nullable|string|max:512',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'status' => 403,
                'message' => $validator->errors()->first(),
            ])->setStatusCode(403);
        }

        $userId = $this->verifyapptoken($request->app_key);
        if ($userId === null) {
            return response()->json([
                'status' => 505,
                'message' => 'Account Expired',
            ])->setStatusCode(505);
        }

        $user = DB::table('user')->where(['id' => $userId, 'status' => 1])->first();
        if ($user === null) {
            return response()->json([
                'status' => 403,
                'message' => 'Invalid User',
            ])->setStatusCode(403);
        }

        if (strcasecmp(trim($user->username), trim($request->username)) !== 0) {
            return response()->json([
                'status' => 403,
                'message' => 'Username does not match session',
            ])->setStatusCode(403);
        }

        if (!Schema::hasTable('app_user')) {
            return response()->json([
                'status' => 'error',
                'message' => 'app_user table missing — run migrations',
            ])->setStatusCode(500);
        }

        $now = $this->system_date();
        $deviceName = $request->device_name ?? '';

        // One row per username: reinstall / new FCM instance_id updates same row (avoids duplicate mavis rows).
        $existing = DB::table('app_user')
            ->where('username', $user->username)
            ->orderBy('id')
            ->first();

        if ($existing !== null) {
            DB::table('app_user')->where('id', $existing->id)->update([
                'device_id' => $request->device_id,
                'device_token' => $request->device_token,
                'device_name' => $deviceName !== '' ? $deviceName : $existing->device_name,
                'status' => 1,
                'date_added' => $now,
            ]);
            DB::table('app_user')
                ->where('username', $user->username)
                ->where('id', '!=', $existing->id)
                ->delete();
        } else {
            DB::table('app_user')->insert([
                'username' => $user->username,
                'device_name' => $deviceName,
                'device_id' => $request->device_id,
                'device_token' => $request->device_token,
                'status' => 1,
                'date_added' => $now,
            ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Device registered',
        ]);
    }

    /**
     * Resolve user row from app session token (same as APPLOAD: app_key).
     * Accepts user_id as legacy alias for app_key.
     */
    private function resolveUserFromAppKey(Request $request)
    {
        $appKey = $request->input('app_key') ?? $request->input('user_id');
        if ($appKey === null || $appKey === '') {
            return null;
        }
        $userId = $this->verifyapptoken($appKey);
        if ($userId === null) {
            return null;
        }

        return DB::table('user')->where(['status' => 1, 'id' => $userId])->first();
    }

    /**
     * [Auth::AppKycUpdate] — store BVN/NIN, mark KYC complete, provision virtual accounts.
     */
    public function AppKycUpdate(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') != $request->header('Authorization')) {
            return response()->json([
                'status' => 'fail',
                'message' => 'Unauthorized',
            ])->setStatusCode(403);
        }

        $validator = Validator::make($request->all(), [
            'app_key' => 'required',
            'bvn' => 'nullable|digits:11',
            'nin' => 'nullable|digits:11',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'status' => 'fail',
                'message' => $validator->errors()->first(),
            ])->setStatusCode(403);
        }

        $user = $this->resolveUserFromAppKey($request);
        if (!$user) {
            return response()->json([
                'status' => 'fail',
                'message' => 'Login Expired',
            ])->setStatusCode(403);
        }

        $bvn = $request->input('bvn');
        $nin = $request->input('nin');
        if (empty($bvn) && empty($nin)) {
            return response()->json([
                'status' => 'fail',
                'message' => 'Enter BVN or NIN',
            ])->setStatusCode(403);
        }

        DB::table('user')->where('id', $user->id)->update(['kyc' => '1']);

        if (Schema::hasTable('userkyc')) {
            $kycRow = [
                'username' => $user->username,
                'full_name' => $user->name,
                'kyc_status' => 1,
                'verified_at' => now(),
                'updated_at' => now(),
            ];
            if (!empty($bvn)) {
                $kycRow['encrypted_bvn'] = base64_encode($bvn);
            }
            if (!empty($nin)) {
                $kycRow['encrypted_nin'] = base64_encode($nin);
            }
            if (DB::table('userkyc')->where('username', $user->username)->count() > 0) {
                DB::table('userkyc')->where('username', $user->username)->update($kycRow);
            } else {
                $kycRow['created_at'] = now();
                DB::table('userkyc')->insert($kycRow);
            }
        }

        CreateUserAccounts::dispatch($user->username)->afterResponse();

        $user = DB::table('user')->where('id', $user->id)->first();
        $user_details = [
            'username' => $user->username,
            'name' => $user->name,
            'phone' => $user->phone,
            'email' => $user->email,
            'bal' => number_format($user->bal, 2),
            'refbal' => number_format($user->refbal, 2),
            'kyc' => $user->kyc,
            'type' => $user->type,
            'pin' => $user->pin,
            'profile_image' => $user->profile_image,
            'autofund' => $user->autofund,
            'payvessel_9psb' => $user->payvessel_9psb,
            'payvessel_palmpay' => $user->payvessel_palmpay,
            'payvessel_active' => $user->payvessel_active,
            'virjupay_dotmfb' => $user->virjupay_dotmfb,
            'address' => $user->address,
            'webhook' => $user->webhook,
            'about' => $user->about,
            'apikey' => $user->apikey,
        ];

        return response()->json([
            'status' => 'success',
            'message' => 'KYC saved. Your funding accounts are being set up.',
            'user' => $user_details,
        ]);
    }

    public function GetBankAccount(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required|string',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first(),
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                    if (DB::table('user_bank')->where('username', $user->username)->count() == 1) {
                        $bank = DB::table('user_bank')->where('username', $user->username)->first();

                        return response()->json([
                            'status' => 'success',
                            'bank' => $bank,
                        ]);
                    } else {
                        return response()->json([
                            'status' => 'success',
                            'bank' => null,
                            'message' => 'No bank account saved yet',
                        ]);
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Login Expired',
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }

    public function SaveBankAccount(Request $request)
    {
        if (env('ADEX_DEVICE_KEY') == $request->header('Authorization')) {
            $validator = Validator::make($request->all(), [
                'app_key' => 'required|string',
                'bank_name' => 'required|string|max:150',
                'bank_code' => 'required|string|max:20',
                'account_number' => 'required|digits:10',
                'account_name' => 'required|string|min:3|max:150',
            ], [
                'account_number.digits' => 'Account number must be 10 digits',
                'account_name.required' => 'Account name is required',
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'status' => 403,
                    'message' => $validator->errors()->first(),
                ])->setStatusCode(403);
            } else {
                if (DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->count() == 1) {
                    $user = DB::table('user')->where(['id' => $this->verifyapptoken($request->app_key), 'status' => 1])->first();
                    $account_number = preg_replace('/\D/', '', (string) $request->account_number);
                    if (strlen($account_number) !== 10) {
                        return response()->json([
                            'status' => 403,
                            'message' => 'Account number must be 10 digits',
                        ])->setStatusCode(403);
                    } else {
                        $account_name = trim((string) $request->account_name);
                        $payload = [
                            'bank' => trim((string) $request->bank_name),
                            'bank_name' => $account_name,
                            'bank_code' => trim((string) $request->bank_code),
                            'account_number' => $account_number,
                        ];
                        if (DB::table('user_bank')->where('username', $user->username)->count() == 1) {
                            DB::table('user_bank')->where('username', $user->username)->update($payload);
                        } else {
                            $payload['username'] = $user->username;
                            $payload['date'] = $this->system_date();
                            DB::table('user_bank')->insert($payload);
                        }
                        $bank = DB::table('user_bank')->where('username', $user->username)->first();

                        return response()->json([
                            'status' => 'success',
                            'message' => 'Bank account saved successfully',
                            'bank' => $bank,
                        ]);
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Login Expired',
                    ])->setStatusCode(403);
                }
            }
        } else {
            return response()->json([
                'message' => 'APP Server Down',
            ])->setStatusCode(403);
        }
    }
}
