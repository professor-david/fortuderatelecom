<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;


class  DataSend extends Controller
{
    public static function Adex1($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex1_username . ":" . $adex_api->adex1_password);
            $paypload = array(
                'network' => $network->adex_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->adex1,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            $admin_details = [
                'website_url' => $api_website->adex_website1,
                'endpoint' => $api_website->adex_website1 . "/api/data/",
                'accessToken' => $accessToken
            ];

            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Adex2($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex2_username . ":" . $adex_api->adex2_password);
            $paypload = array(
                'network' => $network->adex_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->adex2,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            $admin_details = [
                'website_url' => $api_website->adex_website2,
                'endpoint' => $api_website->adex_website2 . "/api/data/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Adex3($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex3_username . ":" . $adex_api->adex3_password);
            $paypload = array(
                'network' => $network->adex_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->adex3,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            $admin_details = [
                'website_url' => $api_website->adex_website3,
                'endpoint' => $api_website->adex_website3 . "/api/data/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Adex4($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex4_username . ":" . $adex_api->adex4_password);
            $paypload = array(
                'network' => $network->adex_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->adex4,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            $admin_details = [
                'website_url' => $api_website->adex_website4,
                'endpoint' => $api_website->adex_website4 . "/api/data/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Adex5($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex5_username . ":" . $adex_api->adex5_password);
            $paypload = array(
                'network' => $network->adex_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->adex5,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            $admin_details = [
                'website_url' => $api_website->adex_website5,
                'endpoint' => $api_website->adex_website5 . "/api/data/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }

    public static function Msorg1($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();
            $paypload = array(
                'network' => $network->msorg_id,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => $dataplan->msorg1,
                'Ported_number' => true,
            );
            $admin_details = [
                'endpoint' => $api_website->msorg_website1 . "/api/data/",
                'token' => $msorg_api->msorg1
            ];

            $response = ApiSending::MSORGAPI($admin_details, $paypload);

           
            // declare plan status
            if (!empty($response)) {
                if (isset($response['Status'])) {
                    if ($response['Status'] == 'successful') {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['Status'] == 'processing' || $response['Status'] == 'proccessing') {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'process';
                    } else {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'fail';
                    }
                } else {
                    $plan_status = 'fail';
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Msorg2($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();
            $paypload = array(
                'network' => $network->msorg_id,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => $dataplan->msorg2,
                'Ported_number' => true,
            );
            $admin_details = [
                'endpoint' => $api_website->msorg_website2 . "/api/data/",
                'token' => $msorg_api->msorg2
            ];
            $response = ApiSending::MSORGAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['Status'])) {
                    if ($response['Status'] == 'successful' || $response['Status'] == 'proccessing') {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'success';
                    } else {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'fail';
                    }
                } else {
                    $plan_status = 'fail';
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Msorg3($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();
            $paypload = array(
                'network' => $network->msorg_id,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => $dataplan->msorg3,
                'Ported_number' => true,
            );
            $admin_details = [
                'endpoint' => $api_website->msorg_website3 . "/api/data/",
                'token' => $msorg_api->msorg3
            ];
            $response = ApiSending::MSORGAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['Status'])) {
                    if ($response['Status'] == 'successful' || $response['Status'] == 'proccessing') {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'success';
                    } else {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'fail';
                    }
                } else {
                    $plan_status = 'fail';
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Msorg4($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();
            $paypload = array(
                'network' => $network->msorg_id,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => $dataplan->msorg4,
                'Ported_number' => true,
            );
            $admin_details = [
                'endpoint' => $api_website->msorg_website4 . "/api/data/",
                'token' => $msorg_api->msorg4
            ];
            $response = ApiSending::MSORGAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['Status'])) {
                    if ($response['Status'] == 'successful' || $response['Status'] == 'proccessing') {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'success';
                    } else {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'fail';
                    }
                } else {
                    $plan_status = 'fail';
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Msorg5($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();
            $paypload = array(
                'network' => $network->msorg_id,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => $dataplan->msorg5,
                'Ported_number' => true,
            );
            $admin_details = [
                'endpoint' => $api_website->msorg_website5 . "/api/data/",
                'token' => $msorg_api->msorg5
            ];
            $response = ApiSending::MSORGAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['Status'])) {
                    if ($response['Status'] == 'successful' || $response['Status'] == 'proccessing') {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'success';
                    } else {
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        }
                        $plan_status = 'fail';
                    }
                } else {
                    $plan_status = 'fail';
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }


    public static function Virus1($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $virus_api = DB::table('virus_api')->first();
            if ($sendRequest->network == 'MTN' and $sendRequest->network_type == 'GIFTING') {
                $virus_id = "gifting";
            } else if ($sendRequest->network == 'AIRTEL' and $sendRequest->network_type == 'COOPERATE GIFTING') {
                $virus_id = "airtel-cg";
            } else {
                $virus_id = $network->virus_id;
            }

            $paypload = array(
                'network' => $virus_id,
                'mobile' => $sendRequest->plan_phone,
                'plan_code' => $dataplan->virus1,
                'token' => $virus_api->virus1,
                'request_id' => $data['transid']
            );
            $admin_details = [
                'endpoint' => $api_website->virus_website1 . "/api/data",
            ];
            $response = ApiSending::VIRUSAPI($admin_details, $paypload);

            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else if (isset($response['code'])) {
                    if ($response['code'] == 'fail') {
                        $plan_status = "fail";
                    } else {
                        $plan_status = null;
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Virus2($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $virus_api = DB::table('virus_api')->first();
            if ($sendRequest->network == 'MTN' and $sendRequest->network_type == 'GIFTING') {
                $virus_id = "gifting";
            } else if ($sendRequest->network == 'AIRTEL' and $sendRequest->network_type == 'COOPERATE GIFTING') {
                $virus_id = "airtel-cg";
            } else {
                $virus_id = $network->virus_id;
            }

            $paypload = array(
                'network' => $virus_id,
                'mobile' => $sendRequest->plan_phone,
                'plan_code' => $dataplan->virus2,
                'token' => $virus_api->virus2,
                'request_id' => $data['transid']
            );
            $admin_details = [
                'endpoint' => $api_website->virus_website2 . "/api/data",
            ];
            $response = ApiSending::VIRUSAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else if (isset($response['code'])) {
                    if ($response['code'] == 'fail') {
                        $plan_status = "fail";
                    } else {
                        $plan_status = null;
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Virus3($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $virus_api = DB::table('virus_api')->first();
            if ($sendRequest->network == 'MTN' and $sendRequest->network_type == 'GIFTING') {
                $virus_id = "gifting";
            } else if ($sendRequest->network == 'AIRTEL' and $sendRequest->network_type == 'COOPERATE GIFTING') {
                $virus_id = "airtel-cg";
            } else {
                $virus_id = $network->virus_id;
            }

            $paypload = array(
                'network' => $virus_id,
                'mobile' => $sendRequest->plan_phone,
                'plan_code' => $dataplan->virus3,
                'token' => $virus_api->virus3,
                'request_id' => $data['transid']
            );
            $admin_details = [
                'endpoint' => $api_website->virus_website3 . "/api/data",
            ];
            $response = ApiSending::VIRUSAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else if (isset($response['code'])) {
                    if ($response['code'] == 'fail') {
                        $plan_status = "fail";
                    } else {
                        $plan_status = null;
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Virus4($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $virus_api = DB::table('virus_api')->first();
            if ($sendRequest->network == 'MTN' and $sendRequest->network_type == 'GIFTING') {
                $virus_id = "gifting";
            } else if ($sendRequest->network == 'AIRTEL' and $sendRequest->network_type == 'COOPERATE GIFTING') {
                $virus_id = "airtel-cg";
            } else {
                $virus_id = $network->virus_id;
            }

            $paypload = array(
                'network' => $virus_id,
                'mobile' => $sendRequest->plan_phone,
                'plan_code' => $dataplan->virus4,
                'token' => $virus_api->virus4,
                'request_id' => $data['transid']
            );
            $admin_details = [
                'endpoint' => $api_website->virus_website4 . "/api/data",
            ];
            $response = ApiSending::VIRUSAPI($admin_details, $paypload);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else if (isset($response['code'])) {
                    if ($response['code'] == 'fail') {
                        $plan_status = "fail";
                    } else {
                        $plan_status = null;
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Virus5($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $virus_api = DB::table('virus_api')->first();
            if ($sendRequest->network == 'MTN' and $sendRequest->network_type == 'GIFTING') {
                $virus_id = "gifting";
            } else if ($sendRequest->network == 'AIRTEL' and $sendRequest->network_type == 'COOPERATE GIFTING') {
                $virus_id = "airtel-cg";
            } else {
                $virus_id = $network->virus_id;
            }

            $paypload = array(
                'network' => $virus_id,
                'mobile' => $sendRequest->plan_phone,
                'plan_code' => $dataplan->virus5,
                'token' => $virus_api->virus5,
                'request_id' => $data['transid']
            );
            $admin_details = [
                'endpoint' => $api_website->virus_website5 . "/api/data",
            ];
            $response = ApiSending::VIRUSAPI($admin_details, $paypload);

            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        if (isset($response['desc'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['desc']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else if (isset($response['code'])) {
                    if ($response['code'] == 'fail') {
                        $plan_status = "fail";
                    } else {
                        $plan_status = null;
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }

    public static function Autopilotng($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $other_api = DB::table('other_api')->first();

            // Map network name to Autopilot networkId (based on existing conventions)
            if ($network->network == 'MTN') {
                $networkId = '1';
            } else if ($network->network == 'AIRTEL') {
                $networkId = '2';
            } else if ($network->network == 'GLO') {
                $networkId = '4';
            } else {
                // 9MOBILE / ETISALAT
                $networkId = '3';
            }

            // Map internal network_type to Autopilot dataType
            $dataType = $sendRequest->network_type;
            if (strtoupper($dataType) == 'GIFTING' || strtoupper($dataType) == 'DIRECT GIFTING') {
                $dataType = 'DIRECT GIFTING';
            } else if (strtoupper($dataType) == 'COOPERATE GIFTING' || strtoupper($dataType) == 'CORPORATE GIFTING') {
                // Map cooperative/corporate gifting to Autopilot's "AWOOF GIFTING"
                $dataType = 'AWOOF GIFTING';
            } else {
                // Default to SME for unknown/SME types
                $dataType = 'SME';
            }

            // Ensure reference length >= 25 characters as required by AutopilotNG
            $reference = $data['transid'];
            if (strlen($reference) < 25) {
                $needed = 25 - strlen($reference);
                // Append random hex characters to reach required length
                // Use random_bytes for cryptographic randomness and convert to hex
                $suffix = '';
                while ($needed > 0) {
                    $chunk = bin2hex(random_bytes(16)); // 32 chars
                    $take = min($needed, strlen($chunk));
                    $suffix .= substr($chunk, 0, $take);
                    $needed -= $take;
                }
                $reference .= $suffix;
            }

            // Build payload as per AutopilotNG docs
            $payload = [
                'networkId' => $networkId,
                'dataType' => $dataType,
                'planId' => $dataplan->autopilotng,
                'phone' => $sendRequest->plan_phone,
                'reference' => $reference
            ];

            // Endpoint and headers
            $endpoint = 'https://autopilotng.com/api/live/v1/data';
            $headers = [
                'Content-Type: application/json',
                'Accept: application/json',
                'Authorization: Bearer ' . $other_api->autopilotng
            ];

            // Perform request
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $endpoint);
            curl_setopt($ch, CURLOPT_POST, 1);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
            $resp = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            $response = json_decode($resp, true);

            // Map response to internal plan status and persist API response message when available
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] === true && $httpCode == 200) {
                        if (isset($response['data']['message'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['data']['message']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] === false) {
                        if (isset($response['data']['message'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['data']['message']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }


    public static function Simhosting($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $other_api = DB::table('other_api')->first();


            $paypload = array(
                'network' => 1,
                'number' => $sendRequest->plan_phone,
                'plan' => $dataplan->simhosting,
                'senderID' => $data['transid']
            );
            $endpoints = "https://api.mysimhosting.com/v1/data";
            $headers = [
                "Authorization: Bearer " . $other_api->simhosting,
                'Content-Type: application/json'
            ];
            $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
     public static function Smeplug($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $other_api = DB::table('other_api')->first();

            if ($network->network == 'MTN') {
                $the_network = '1';
            } else if ($network->network == 'AIRTEL') {
                $the_network = '2';
            } else if ($network->network == 'GLO') {
                $the_network = '4';
            } else {
                $the_network = '3';
            }

            $paypload = array(
                'network_id' => $the_network,
                'phone' => $sendRequest->plan_phone,
                'plan_id' => $dataplan->smeplug,
            );
            $endpoints = 'https://smeplug.ng/api/v1/data/purchase';
            $headers = [
                'Authorization: Bearer ' . $other_api->smeplug,
                'Content-Type: application/json'
            ];

           

            $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);

          

            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == true) {
                        // Save success message from response
                        if (isset($response['data']['msg'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['data']['msg']]);
                        } else if (isset($response['msg'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['msg']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == false) {
                        // Save error message from response
                        if (isset($response['msg'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['msg']]);
                        } else if (isset($response['errors']) && is_array($response['errors'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => implode(', ', $response['errors'])]);
                        } else if (isset($response['data']['msg'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['data']['msg']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Msplug($data)
    {
        return null;
    }
    public static function Simserver($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $other_api = DB::table('other_api')->first();

            $paypload = array(
                'process' => "buy",
                'recipient' => $sendRequest->plan_phone,
                'api_key' => $other_api->simserver,
                'product_code' => $dataplan->simserver,
                'callback' => null,
                'user_reference' => $data['transid'],
            );
            $endpoints = "https://api.simservers.io";

            $response = ApiSending::OTHERAPI($endpoints, $paypload, null);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail') {
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Ogdamns($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $other_api = DB::table('other_api')->first();

            if ($network->network == 'MTN') {
                $the_network = '1';
            } else if ($network->network == 'AIRTEL') {
                $the_network = '2';
            } else if ($network->network == 'GLO') {
                $the_network = '3';
            } else {
                $the_network = '4';
            }

            $paypload = array(
                'networkId' => $the_network,
                'phoneNumber' => $sendRequest->plan_phone,
                'planId' => $dataplan->ogdamns,
                'reference' => $data['transid']
            );
            $endpoints = "https://simhosting.ogdams.ng/api/v1/vend/data";
            $headers =  [
                "Authorization: Bearer " . $other_api->ogdamns,
                'Content-Type: application/json'
            ];
            $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['status'])) {
                    if ($response['status'] == true) {
                        $plan_status = 'success';
                    } else if ($response['status'] == false) {
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else {
                    $plan_status = null;
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Email($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();

            $message = strtoupper($sendRequest->username) . ' wants to buy ' . $network->network . ' ' . $sendRequest->network_type . ' ' . $sendRequest->plan_name . ' â‚¦' . number_format($sendRequest->amount, 2) . ' to ' . $sendRequest->plan_phone . '.  Refreence is ' . $sendRequest->transid;
            $datas = [
                'mes' => $message,
                'title' => 'DATA PURCHASE'
            ];
            $response = ApiSending::ADMINEMAIL($datas);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    $plan_status = 'success';
                } else if ($response['status'] !=  'fail') {
                    $plan_status = 'fail';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }
    public static function Easy($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $other_api = DB::table('other_api')->first();

            if ($network->network == 'MTN') {
                $the_network = 01;
            } else if ($network->network == 'AIRTEL') {
                $the_network = 03;
            } else if ($network->network == 'GLO') {
                $the_network = 02;
            } else {
                $the_network = 04;
            }

            $curl = curl_init();
            curl_setopt_array($curl, array(
                CURLOPT_URL => "https://easyaccessapi.com.ng/api/data.php",
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => "",
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => "POST",
                CURLOPT_POSTFIELDS => array(
                    'network' => $the_network,
                    'mobileno' => $sendRequest->plan_phone,
                    'dataplan' => $dataplan->easyaccess,
                    'client_reference' => $data['transid'], //update this on your script to receive webhook notifications
                ),
                CURLOPT_HTTPHEADER => array(
                    "AuthorizationToken: " . $other_api->easy_access, //replace this with your authorization_token
                    "cache-control: no-cache"
                ),
            ));
            $response = json_decode(curl_exec($curl), true);
            curl_close($curl);
            if ($response) {
                if ($response['success'] == 'true') {
                    return 'success';
                } else {
                    return 'fail';
                }
            }
        } else {
            return 'fail';
        }
    }

    public static function Megasubcloud($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $other_api = DB::table('other_api')->first();
            $payload = [
                'network_api_id' => '5',
                'mobile_number' => $sendRequest->plan_phone,
                'data_api_id' => $dataplan->megasubcloud,
                'validatephonenetwork' => false,
                'duplication_check' => false
            ];
            $endpoints = 'https://www.101terabyte.com/API/?action=buy_data';
            $headers = [
                "Authorization: Token ",
                'Content-Type: multipart/form-data',
                'Password: '
            ];
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $endpoints);
            curl_setopt($ch, CURLOPT_POST, 1);
            curl_setopt($ch, CURLOPT_POSTFIELDS, ($payload));
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            if (isset($headers)) {
                curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
            }
            $dataapi = curl_exec($ch);
            $httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            $response = json_decode($dataapi, true);
            if (!empty($response)) {
                if ($response['Detail']['success']) {
                    if ($response['Detail']['success'] == 'true') {
                        if (isset($response['Detail']['info']['Id'])) {
                            $trans = $response['Detail']['info']['Id'];
                            $realresponse = $response['Detail']['info']['realresponse'];
                            if ($response['Detail']['info']['Success'] == '1') {
                                DB::table('data')->where(['transid' => $sendRequest->transid])->update(['mega_trans' => $trans, 'api_response' => $realresponse]);
                                DB::table('message')->where(['transid' => $sendRequest->transid])->update(['message' => $realresponse]);
                                return 'success';
                            } else {
                                DB::table('data')->where(['transid' => $sendRequest->transid])->update(['mega_trans' => $trans, 'api_response' => $realresponse]);
                                DB::table('message')->where(['transid' => $sendRequest->transid])->update(['message' => $realresponse]);
                                return 'fail';
                            }
                        } else {
                            return 'fail';
                        }
                    } else {
                        return 'fail';
                    }
                } else {
                    return ' fail';
                }
            } else {
                return 'fail';
            }
        } else {
            return 'fail';
        }
    }

    public static function Mega($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $other_api = DB::table('other_api')->first();
            $payload = [
                'network_api_id' => '5',
                'mobile_number' => $sendRequest->plan_phone,
                'data_api_id' => $dataplan->megasub,
                'validatephonenetwork' => false,
                'duplication_check' => false
            ];
            $headers = [
                "Authorization: Token ",
                'Content-Type: multipart/form-data',
                'Password: '
            ];
            $endpoints = 'https://megasubplug.com/API/?action=buy_data';
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $endpoints);
            curl_setopt($ch, CURLOPT_POST, 1);
            curl_setopt($ch, CURLOPT_POSTFIELDS, ($payload));
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            if (isset($headers)) {
                curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
            }
            $dataapi = curl_exec($ch);
            $httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            $api_result = json_decode($dataapi, true);
            if (!empty($api_result)) {
                if ($api_result['Detail']['success']) {
                    if ($api_result['Detail']['success'] == 'true') {
                        if (isset($api_result['Detail']['info']['Id'])) {
                            $trans = $api_result['Detail']['info']['Id'];
                            DB::table('data')->where(['transid' => $sendRequest->transid])->update(['mega_trans' => $trans]);
                            return 'success';
                        } else {
                            return 'fail';
                        }
                    } else {
                        return 'fail';
                    }
                } else {
                    return 'fail';
                }
            } else {
                return 'fail';
            }
        } else {
            return 'fail';
        }
    }

    public static function Free1($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();
            
            if (!$free_api || empty($free_api->free1)) {
                return 'fail';
            }
            
           if (isset($network->free_id)) {
                $network_id = $network->free_id;
            } else {
                if ($network->network == 'MTN') {
                    $network_id = 1;
                } else if ($network->network == 'AIRTEL') {
                    $network_id = 2;
                } else if ($network->network == 'GLO') {
                    $network_id = 3;
                } else {
                    $network_id = 4;
                }
            }
            $payload = array(
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => $dataplan->free1,
                'network' => $network_id
            );
            $endpoint = 'https://app.maitamadatahub.com/api/data';
            
            $admin_details = [
                'endpoint' => $endpoint,
                'token' => $free_api->free1
            ];
            $response = ApiSending::MaitamaApi($admin_details, $payload);
            if (!empty($response)) {
    
                if (isset($response['status'])) {
                    if ($response['status'] == 'success') {
                        // Store api_response if avai
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        } else if (isset($response['description'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['description']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['status'] == 'fail' || $response['status'] == 'failed') {
                        // Store error message if available
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        } else if (isset($response['message'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['message']]);
                        }
                        $plan_status = 'fail';
                    } else {
                        $plan_status = 'process';
                    }
                } else {
                    // If no status field, check for success indicators
                    if (isset($response['id']) || isset($response['reference'])) {
                        // Response has transaction ID/reference, likely successful
                        if (isset($response['api_response'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['api_response']]);
                        } else if (isset($response['description'])) {
                            DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['description']]);
                        }
                        $plan_status = 'success';
                    } else {
                        $plan_status = 'fail';
                    }
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }

    public static function Free2($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();

            if (! $free_api || empty($free_api->free2) || empty($api_website->free_website2) || empty($dataplan->free2)) {
                \Log::warning('⚠️ [Free2 Data] Missing config', [
                    'transid' => $data['transid'] ?? null,
                    'username' => $data['username'] ?? null,
                    'has_free2_token' => ! empty($free_api->free2 ?? null),
                    'has_free_website2' => ! empty($api_website->free_website2 ?? null),
                    'has_plan_free2' => ! empty($dataplan->free2 ?? null),
                ]);

                return 'fail';
            }

            // Rumahdata: 1=MTN, 2=Glo, 3=9mobile, 4=Airtel
            if (! empty($network->free_id)) {
                $network_id = (int) $network->free_id;
            } else {
                $net = strtoupper(trim((string) $network->network));
                if ($net === 'MTN') {
                    $network_id = 1;
                } elseif (in_array($net, ['GLO', 'GLOBE'], true)) {
                    $network_id = 2;
                } elseif (in_array($net, ['9MOBILE', '9 MOBILE', 'ETISALAT'], true)) {
                    $network_id = 3;
                } else {
                    $network_id = 4; // Airtel
                }
            }

            $payload = [
                'network' => $network_id,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => (int) $dataplan->free2,
                'Ported_number' => true,
            ];

            $base = rtrim((string) $api_website->free_website2, '/');
            $endpoint = $base.'/api/data/';
            $admin_details = [
                'endpoint' => $endpoint,
                'token' => $free_api->free2,
            ];

            \Log::info('🚀 [Free2 Data] Request', [
                'transid' => $data['transid'],
                'username' => $data['username'],
                'endpoint' => $endpoint,
                'network' => $network_id,
                'network_name' => $network->network ?? null,
                'mobile_number' => $sendRequest->plan_phone,
                'plan' => (int) $dataplan->free2,
                'plan_id' => $data['purchase_plan'] ?? null,
                'payload' => $payload,
            ]);

            $response = ApiSending::FreeApi($admin_details, $payload);

            if (! empty($response)) {
                $status = strtolower((string) ($response['status'] ?? $response['Status'] ?? ''));
                $apiResponse = $response['api_response'] ?? $response['message'] ?? $response['response'] ?? null;
                if (is_array($apiResponse) || is_object($apiResponse)) {
                    $apiResponse = json_encode($apiResponse);
                }

                if (in_array($status, ['success', 'successful'], true)) {
                    if ($apiResponse !== null) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $apiResponse]);
                    }
                    $plan_status = 'success';
                } elseif (in_array($status, ['fail', 'failed', 'error'], true)) {
                    if ($apiResponse !== null) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $apiResponse]);
                    }
                    $plan_status = 'fail';
                } elseif (in_array($status, ['process', 'processing', 'proccessing', 'pending'], true)) {
                    if ($apiResponse !== null) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $apiResponse]);
                    }
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }

                \Log::info('📦 [Free2 Data] Response', [
                    'transid' => $data['transid'],
                    'username' => $data['username'],
                    'plan_status' => $plan_status,
                    'status' => $status,
                    'response' => $response,
                ]);
            } else {
                $plan_status = null;
                \Log::warning('⚠️ [Free2 Data] Empty response', [
                    'transid' => $data['transid'],
                    'username' => $data['username'],
                    'endpoint' => $endpoint,
                ]);
            }

            return $plan_status;
        } else {
            return 'fail';
        }
    }

    public static function Free3($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();
            
            if (!$free_api || empty($free_api->free3)) {
                return 'fail';
            }
            
            // Use adex_id for network if free_id doesn't exist
            $network_id = isset($network->free_id) ? $network->free_id : $network->adex_id;
            
            $payload = array(
                'network' => $network_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->free3,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website3 . "/api/data",
                'token' => $free_api->free3
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }

    public static function Free4($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();
            
            if (!$free_api || empty($free_api->free4)) {
                return 'fail';
            }
            
            // Use adex_id for network if free_id doesn't exist
            $network_id = isset($network->free_id) ? $network->free_id : $network->adex_id;
            
            $payload = array(
                'network' => $network_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->free4,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website4 . "/api/data",
                'token' => $free_api->free4
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }

    public static function Free5($data)
    {
        if (DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $dataplan = DB::table('data_plan')->where(['plan_id' => $data['purchase_plan']])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();
            
            if (!$free_api || empty($free_api->free5)) {
                return 'fail';
            }
            
            // Use adex_id for network if free_id doesn't exist
            $network_id = isset($network->free_id) ? $network->free_id : $network->adex_id;
            
            $payload = array(
                'network' => $network_id,
                'phone' => $sendRequest->plan_phone,
                'data_plan' => $dataplan->free5,
                'bypass' => true,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website5 . "/api/data",
                'token' => $free_api->free5
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('data')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'fail';
                } else if ($response['status'] == 'process') {
                    $plan_status = 'process';
                } else {
                    $plan_status = 'process';
                }
            } else {
                $plan_status = null;
            }
            return $plan_status;
        } else {
            return 'fail';
        }
    }
}
