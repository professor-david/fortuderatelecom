<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class  ExamSend extends Controller
{
    public static function Adex1($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $exam_id = DB::table('exam_id')->where('exam_name', $sendRequest->exam_name)->first();
            $accessToken = base64_encode($adex_api->adex1_username . ":" . $adex_api->adex1_password);
            $paypload = array(
                'exam' => $exam_id->plan_id,
                'quantity' => $sendRequest->quantity
            );
            $admin_details = [
                'website_url' => $api_website->adex_website1,
                'endpoint' => $api_website->adex_website1 . "/api/exam/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    $pin = $response['pin'];
                    DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['purchase_code' => $pin]);
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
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
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $exam_id = DB::table('exam_id')->where('exam_name', $sendRequest->exam_name)->first();
            $accessToken = base64_encode($adex_api->adex2_username . ":" . $adex_api->adex2_password);
            $paypload = array(
                'exam' => $exam_id->plan_id,
                'quantity' => $sendRequest->quantity
            );
            $admin_details = [
                'website_url' => $api_website->adex_website2,
                'endpoint' => $api_website->adex_website2 . "/api/exam/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    $pin = $response['pin'];
                    DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['purchase_code' => $pin]);
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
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
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $exam_id = DB::table('exam_id')->where('exam_name', $sendRequest->exam_name)->first();
            $accessToken = base64_encode($adex_api->adex3_username . ":" . $adex_api->adex3_password);
            $paypload = array(
                'exam' => $exam_id->plan_id,
                'quantity' => $sendRequest->quantity
            );
            $admin_details = [
                'website_url' => $api_website->adex_website3,
                'endpoint' => $api_website->adex_website3 . "/api/exam/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    $pin = $response['pin'];
                    DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['purchase_code' => $pin]);
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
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
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $exam_id = DB::table('exam_id')->where('exam_name', $sendRequest->exam_name)->first();
            $accessToken = base64_encode($adex_api->adex4_username . ":" . $adex_api->adex4_password);
            $paypload = array(
                'exam' => $exam_id->plan_id,
                'quantity' => $sendRequest->quantity
            );
            $admin_details = [
                'website_url' => $api_website->adex_website4,
                'endpoint' => $api_website->adex_website4 . "/api/exam/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    $pin = $response['pin'];
                    DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['purchase_code' => $pin]);
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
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
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $exam_id = DB::table('exam_id')->where('exam_name', $sendRequest->exam_name)->first();
            $accessToken = base64_encode($adex_api->adex5_username . ":" . $adex_api->adex5_password);
            $paypload = array(
                'exam' => $exam_id->plan_id,
                'quantity' => $sendRequest->quantity
            );
            $admin_details = [
                'website_url' => $api_website->adex_website5,
                'endpoint' => $api_website->adex_website5 . "/api/exam/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    $pin = $response['pin'];
                    DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['purchase_code' => $pin]);
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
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



    // MSORG1 API for exam pin purchase
    public static function Msorg1($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG API payload for exam pin purchase
            $payload = array(
                'exam_name' => $sendRequest->exam_name, // WAEC, NECO, or NABTEB
                'quantity' => (int)$sendRequest->quantity // Convert to integer
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website1,
               'endpoint' => $api_website->msorg_website1 . "/api/epin/", // MSORG exam endpoint
                'api_key' => $msorg_api->msorg1
            ];

            // Log the request for debugging
            \Log::info('📚 [ExamSend] MSORG1 Exam Purchase Request', [
                'transid' => $data['transid'],
                'username' => $data['username'],
                'exam_name' => $sendRequest->exam_name,
                'quantity' => $sendRequest->quantity,
                'endpoint' => $admin_details['endpoint'],
                'api_key_present' => !empty($msorg_api->msorg1),
                'api_key_length' => strlen($msorg_api->msorg1 ?? ''),
                'api_key_first_10' => substr($msorg_api->msorg1 ?? '', 0, 333) . '...',
                'website_url' => $api_website->msorg_website1 ?? 'not_set'
            ]);

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            // Log the response for debugging
            \Log::info('📚 [ExamSend] MSORG1 Exam Purchase Response', [
                'transid' => $data['transid'],
                'response' => $response
            ]);

            if (!empty($response)) {
                if (isset($response['Status']) && $response['Status'] == 'successful') {
                    // MSORG API returns pins in nested 'data' field as JSON string
                    $pins = [];

                    // First try to get pins from the 'data' field (JSON string)
                    if (isset($response['data']) && !empty($response['data'])) {
                        $data_decoded = json_decode($response['data'], true);
                        if ($data_decoded && isset($data_decoded['pins']) && is_array($data_decoded['pins'])) {
                            $pins = $data_decoded['pins'];
                        }
                    }

                    // Fallback: try direct pins field if it's an array
                    if (empty($pins) && isset($response['pins']) && is_array($response['pins'])) {
                        $pins = $response['pins'];
                    }

                    // Fallback: try direct pins field if it's a string (single pin)
                    if (empty($pins) && isset($response['pins']) && is_string($response['pins']) && trim($response['pins']) !== '') {
                        $pins = [trim($response['pins'])];
                    }

                    if (!empty($pins) && is_array($pins)) {
                        // Format pins for storage
                        if (count($pins) == 1) {
                            $pin_string = $pins[0];
                        } else {
                            // Multiple pins - format as numbered list
                            $formatted_pins = [];
                            foreach ($pins as $index => $pin) {
                                $formatted_pins[] = "Pin " . ($index + 1) . ": " . $pin;
                            }
                            $pin_string = implode(" | ", $formatted_pins);
                        }

                        // Update exam record with pins
                        DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])
                            ->update(['purchase_code' => $pin_string]);

                        \Log::info('✅ [ExamSend] MSORG1 Exam Purchase Successful', [
                            'transid' => $data['transid'],
                            'pins_count' => count($pins),
                            'pins' => $pins,
                            'amount' => $response['amount'] ?? 'unknown'
                        ]);

                        return 'success';
                    } else {
                        \Log::error('❌ [ExamSend] MSORG1 No valid pins in successful response', [
                            'transid' => $data['transid'],
                            'pins_raw' => $response['pins'] ?? 'not_set',
                            'data_field' => $response['data'] ?? 'not_set',
                            'response' => $response
                        ]);
                        return 'fail';
                    }
                } else {
                    // Handle failure response
                    $error_message = $response['message'] ?? $response['error'] ?? 'Unknown error';
                    \Log::error('❌ [ExamSend] MSORG1 Exam Purchase Failed', [
                        'transid' => $data['transid'],
                        'status' => $response['Status'] ?? 'unknown',
                        'error' => $error_message
                    ]);
                    return 'fail';
                }
            } else {
                \Log::error('❌ [ExamSend] MSORG1 Empty response', [
                    'transid' => $data['transid']
                ]);
                return 'fail';
            }
        } else {
            \Log::error('❌ [ExamSend] MSORG1 Exam record not found', [
                'transid' => $data['transid'],
                'username' => $data['username']
            ]);
            return 'fail';
        }
    }

    

    // MSORG2 API for exam pin purchase
    public static function Msorg2($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'exam_name' => $sendRequest->exam_name,
                'quantity' => (int)$sendRequest->quantity
            );

            $admin_details = [
                 'website_url' => $api_website->msorg_website2,
               'endpoint' => $api_website->msorg_website2 . "/api/epin/", // MSORG exam endpoint
                'api_key' => $msorg_api->msorg2
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                if (isset($response['Status']) && $response['Status'] == 'successful') {
                    // MSORG API returns pins in nested 'data' field as JSON string
                    $pins = [];

                    // First try to get pins from the 'data' field (JSON string)
                    if (isset($response['data']) && !empty($response['data'])) {
                        $data_decoded = json_decode($response['data'], true);
                        if ($data_decoded && isset($data_decoded['pins']) && is_array($data_decoded['pins'])) {
                            $pins = $data_decoded['pins'];
                        }
                    }

                    // Fallback: try direct pins field if it's an array
                    if (empty($pins) && isset($response['pins']) && is_array($response['pins'])) {
                        $pins = $response['pins'];
                    }

                    // Fallback: try direct pins field if it's a string (single pin)
                    if (empty($pins) && isset($response['pins']) && is_string($response['pins']) && trim($response['pins']) !== '') {
                        $pins = [trim($response['pins'])];
                    }

                    if (!empty($pins) && is_array($pins)) {
                        if (count($pins) == 1) {
                            $pin_string = $pins[0];
                        } else {
                            $formatted_pins = [];
                            foreach ($pins as $index => $pin) {
                                $formatted_pins[] = "Pin " . ($index + 1) . ": " . $pin;
                            }
                            $pin_string = implode(" | ", $formatted_pins);
                        }

                        DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])
                            ->update(['purchase_code' => $pin_string]);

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
    }
    // MSORG3 API for exam pin purchase
    public static function Msorg3($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'exam_name' => $sendRequest->exam_name,
                'quantity' => (int)$sendRequest->quantity
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website3,
                'endpoint' => $api_website->msorg_website3 . "/api/epin/", 
                'api_key' => $msorg_api->msorg3
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                if (isset($response['Status']) && $response['Status'] == 'successful') {
                    // MSORG API returns pins in nested 'data' field as JSON string
                    $pins = [];

                    // First try to get pins from the 'data' field (JSON string)
                    if (isset($response['data']) && !empty($response['data'])) {
                        $data_decoded = json_decode($response['data'], true);
                        if ($data_decoded && isset($data_decoded['pins']) && is_array($data_decoded['pins'])) {
                            $pins = $data_decoded['pins'];
                        }
                    }

                    // Fallback: try direct pins field if it's an array
                    if (empty($pins) && isset($response['pins']) && is_array($response['pins'])) {
                        $pins = $response['pins'];
                    }

                    // Fallback: try direct pins field if it's a string (single pin)
                    if (empty($pins) && isset($response['pins']) && is_string($response['pins']) && trim($response['pins']) !== '') {
                        $pins = [trim($response['pins'])];
                    }

                    if (!empty($pins) && is_array($pins)) {
                        if (count($pins) == 1) {
                            $pin_string = $pins[0];
                        } else {
                            $formatted_pins = [];
                            foreach ($pins as $index => $pin) {
                                $formatted_pins[] = "Pin " . ($index + 1) . ": " . $pin;
                            }
                            $pin_string = implode(" | ", $formatted_pins);
                        }

                        DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])
                            ->update(['purchase_code' => $pin_string]);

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
    }

    // MSORG4 API for exam pin purchase
    public static function Msorg4($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'exam_name' => $sendRequest->exam_name,
                'quantity' => (int)$sendRequest->quantity
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website4,
               'endpoint' => $api_website->msorg_website4 . "/api/epin/", 
                'api_key' => $msorg_api->msorg4
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                if (isset($response['Status']) && $response['Status'] == 'successful') {
                    // MSORG API returns pins in nested 'data' field as JSON string
                    $pins = [];

                    // First try to get pins from the 'data' field (JSON string)
                    if (isset($response['data']) && !empty($response['data'])) {
                        $data_decoded = json_decode($response['data'], true);
                        if ($data_decoded && isset($data_decoded['pins']) && is_array($data_decoded['pins'])) {
                            $pins = $data_decoded['pins'];
                        }
                    }

                    // Fallback: try direct pins field if it's an array
                    if (empty($pins) && isset($response['pins']) && is_array($response['pins'])) {
                        $pins = $response['pins'];
                    }

                    // Fallback: try direct pins field if it's a string (single pin)
                    if (empty($pins) && isset($response['pins']) && is_string($response['pins']) && trim($response['pins']) !== '') {
                        $pins = [trim($response['pins'])];
                    }

                    if (!empty($pins) && is_array($pins)) {
                        if (count($pins) == 1) {
                            $pin_string = $pins[0];
                        } else {
                            $formatted_pins = [];
                            foreach ($pins as $index => $pin) {
                                $formatted_pins[] = "Pin " . ($index + 1) . ": " . $pin;
                            }
                            $pin_string = implode(" | ", $formatted_pins);
                        }

                        DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])
                            ->update(['purchase_code' => $pin_string]);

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
    }

    // MSORG5 API for exam pin purchase
    public static function Msorg5($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'exam_name' => $sendRequest->exam_name,
                'quantity' => (int)$sendRequest->quantity
            );

            $admin_details = [
                 'website_url' => $api_website->msorg_website5,
               'endpoint' => $api_website->msorg_website5 . "/api/epin/", // MSORG exam endpoint
                'api_key' => $msorg_api->msorg5
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                if (isset($response['Status']) && $response['Status'] == 'successful') {
                    $pins = $response['pins'] ?? [];

                    if (!empty($pins)) {
                        if (count($pins) == 1) {
                            $pin_string = $pins[0];
                        } else {
                            $formatted_pins = [];
                            foreach ($pins as $index => $pin) {
                                $formatted_pins[] = "Pin " . ($index + 1) . ": " . $pin;
                            }
                            $pin_string = implode(" | ", $formatted_pins);
                        }

                        DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])
                            ->update(['purchase_code' => $pin_string]);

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
    }






    public static function Easy($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $adex_api = DB::table('other_api')->first();
            $paypload = array(
                'no_of_pins' => $sendRequest->quantity,
            );
            if ($sendRequest->exam_name == 'WAEC') {
                $endpoints = "https://easyaccessapi.com.ng/api/waec_v2.php";
            } else if ($sendRequest->exam_name == 'NECO') {
                $endpoints = "https://easyaccessapi.com.ng/api/neco_v2.php";
            } else if ($sendRequest->exam_name == 'NABTEB') {
                $endpoints = "https://easyaccessapi.com.ng/api/nabteb_v2.php";
            }
            $curl = curl_init();
            curl_setopt_array($curl, array(
                CURLOPT_URL => $endpoints,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => "",
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => "POST",
                CURLOPT_POSTFIELDS => $paypload,
                CURLOPT_HTTPHEADER => array(
                    "AuthorizationToken: " . $adex_api->easy_access,
                    "cache-control: no-cache"
                ),
            ));
            $dataapi = curl_exec($curl);
            $response = json_decode($dataapi, true);
            if ($response) {
                if (isset($response['status'])) {
                    if ($response['status'] == 'true') {
                        if ($sendRequest->quantity == 1) {
                            $pin = $response['pin'];
                        } else if ($sendRequest->quantity == 2) {
                            $pin = "pin1 => " . $response['pin'] . " pin2 => " . $response['pin2'];
                        } else if ($sendRequest->quantity == 3) {
                            $pin = "pin1 => " . $response['pin'] . " pin2 => " . $response['pin2'] . " pin3 => " . $response['pin3'];
                        } else if ($sendRequest->quantity == 4) {
                            $pin = "pin1 => " . $response['pin'] . " pin2 => " . $response['pin2'] . " pin3 => " . $response['pin3'] . " pin4 => " . $response['pin4'];
                        } else if ($sendRequest->quantity == 5) {
                            $pin = "pin1 => " . $response['pin'] . " pin2 => " . $response['pin2'] . " pin3 => " . $response['pin3'] . " pin4 => " . $response['pin4'] . " pin5 => " . $response['pin5'];
                        } else {
                            $pin = "pin1 => " . $response['pin'] . " pin2 => " . $response['pin2'] . " pin3 => " . $response['pin3'] . " pin4 => " . $response['pin4'] . " pin5 => " . $response['pin5'];
                        }
                        DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['purchase_code' => $pin]);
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
    public  function Vtpass($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $other_api = DB::table('other_api')->first();
            $paypload = array(
                'serviceID' => 'waec',
                'phone' => $this->core()->app_phone,
                'variation_code' => 'waecdirect',
                'request_id' => Carbon::parse($this->system_date())->formatLocalized("%Y%m%d%H%M%S") . '_' . $data['transid']
            );
            $endpoints = "https://vtpass.com/api/pay";
            $headers =  [
                "Authorization: Basic " . base64_encode($other_api->vtpass_username . ":" . $other_api->vtpass_password),
                'Content-Type: application/json'
            ];
            $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);
            // declare plan status
            if (!empty($response)) {
                if (isset($response['code'])) {
                    if ($response['code'] == 000) {
                        if ((isset($response['purchased_code'])) && !empty($response['purchased_code'])) {
                            DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['purchased_code']]);
                        }
                        $plan_status = 'success';
                    } else if ($response['response_description'] !=  'TRANSACTION SUCCESSFUL') {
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
    public static function Self($data)
    {
        if (DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('exam')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            if (DB::table('stock_result_pin')->where(['exam_name' => $sendRequest->exam_name, 'plan_status' => 0])->take($sendRequest->quantity)->count() >= $sendRequest->quantity) {
                $adex_pin = DB::table('stock_result_pin')->where(['exam_name' => $sendRequest->exam_name, 'plan_status' => 0])->take($sendRequest->quantity)->get();
                $result_pin[] = null;
                foreach ($adex_pin as $boss) {
                    $pin = DB::table('stock_result_pin')->where(['id' => $boss->id])->first();

                    $result_pin[] = $pin->exam_pin . "<=>" . $pin->exam_serial;


                    DB::table('stock_result_pin')->where(['id' => $boss->id])->update(['plan_status' => 1, 'buyer_username' => $sendRequest->username, 'bought_date' => $sendRequest->plan_date]);
                }
                $my_pin = implode(' ', $result_pin);

                DB::table('exam')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['purchase_code' => $my_pin]);

                return 'success';
            } else {
                return 'fail';
            }
        } else {
            return 'fail';
        }
    }
}
