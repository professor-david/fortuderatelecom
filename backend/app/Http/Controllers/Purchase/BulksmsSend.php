<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class  BulksmsSend extends Controller
{
    public static function Adex1($data)
    {
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex1_username . ":" . $adex_api->adex1_password);
            $paypload = array(
                'sender' => $sendRequest->sender_name,
                'number' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
            );
            $admin_details = [
                'website_url' => $api_website->adex_website1,
                'endpoint' => $api_website->adex_website1 . "/api/bulksms/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {

                if ($response['status'] == 'success') {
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
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex2_username . ":" . $adex_api->adex2_password);
            $paypload = array(
                'sender' => $sendRequest->sender_name,
                'number' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
            );
            $admin_details = [
                'website_url' => $api_website->adex_website2,
                'endpoint' => $api_website->adex_website2 . "/api/bulksms/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {

                if ($response['status'] == 'success') {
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
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex3_username . ":" . $adex_api->adex3_password);
            $paypload = array(
                'sender' => $sendRequest->sender_name,
                'number' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
            );
            $admin_details = [
                'website_url' => $api_website->adex_website3,
                'endpoint' => $api_website->adex_website5 . "/api/bulksms/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {

                if ($response['status'] == 'success') {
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

        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex4_username . ":" . $adex_api->adex4_password);
            $paypload = array(
                'sender' => $sendRequest->sender_name,
                'number' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
            );
            $admin_details = [
                'website_url' => $api_website->adex_website4,
                'endpoint' => $api_website->adex_website4 . "/api/bulksms/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {

                if ($response['status'] == 'success') {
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
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $adex_api = DB::table('adex_api')->first();
            $accessToken = base64_encode($adex_api->adex5_username . ":" . $adex_api->adex5_password);
            $paypload = array(
                'sender' => $sendRequest->sender_name,
                'number' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
            );
            $admin_details = [
                'website_url' => $api_website->adex_website5,
                'endpoint' => $api_website->adex_website5 . "/api/bulksms/",
                'accessToken' => $accessToken
            ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if (!empty($response)) {

                if ($response['status'] == 'success') {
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


      // MSORG1 API for bulk SMS
    public static function Msorg1($data)
    {
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG API payload for bulk SMS
            $payload = array(
                'recetipient' => $sendRequest->correct_number, // Phone numbers (comma-separated)
                'message' => $sendRequest->message,            // SMS message content
                'sender' => $sendRequest->sender_name,         // Sender name
                'DND' => true                                  // Force-send to DND numbers
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website1,
                'endpoint' => $api_website->msorg_website1 . "/api/send/", // MSORG SMS endpoint (corrected)
                'api_key' => $msorg_api->msorg1
            ];

            // Log the request for debugging
            Log::info('📱 [BulksmsSend] MSORG1 SMS Request', [
                'transid' => $data['transid'],
                'username' => $data['username'],
                'recipient_count' => substr_count($sendRequest->correct_number, ',') + 1,
                'message_length' => strlen($sendRequest->message),
                'sender' => $sendRequest->sender_name,
                'endpoint' => $admin_details['endpoint']
            ]);

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            // Log the response for debugging
            Log::info('📱 [BulksmsSend] MSORG1 SMS Response', [
                'transid' => $data['transid'],
                'response' => $response
            ]);

            if (!empty($response)) {
                // Check for successful response - multiple success indicators
                $isSuccess = false;
                $successMessage = '';

                // Method 1: Check for explicit Status field
                if (isset($response['Status']) && strtolower($response['Status']) === 'successful') {
                    $isSuccess = true;
                    $successMessage = 'Status: successful';
                }

                // Method 2: Check for HTTP status code (if available)
                if (isset($response['http_code']) && ($response['http_code'] == 200 || $response['http_code'] == 201)) {
                    $isSuccess = true;
                    $successMessage = 'HTTP Status: ' . $response['http_code'];
                }

                // Method 3: Check message content for success indicators
                if (isset($response['message'])) {
                    $message = strtolower($response['message']);
                    if (strpos($message, 'success') !== false ||
                        strpos($message, 'sent') !== false ||
                        strpos($message, 'completed') !== false ||
                        strpos($message, 'delivered') !== false) {
                        $isSuccess = true;
                        $successMessage = $response['message'];
                    }
                }

                // Method 4: Check for successful delivery data
                if (isset($response['data']) && isset($response['data']['successful_deliveries'])) {
                    $successfulDeliveries = (int)$response['data']['successful_deliveries'];
                    $totalRecipients = (int)($response['data']['total_recipients'] ?? 0);

                    if ($successfulDeliveries > 0) {
                        $isSuccess = true;
                        $successMessage = "Delivered to {$successfulDeliveries}/{$totalRecipients} recipients";
                    }
                }

                // Method 5: Check if no HTTP errors
                if (isset($response['message']) && strpos($response['message'], 'HTTP Error:') === false) {
                    // If no HTTP error and we have a proper response structure, consider it successful
                    if (isset($response['data']) || !isset($response['Status'])) {
                        $isSuccess = true;
                        $successMessage = $response['message'] ?? 'SMS processed successfully';
                    }
                }

                if ($isSuccess) {
                    Log::info('✅ [BulksmsSend] MSORG1 SMS Successful', [
                        'transid' => $data['transid'],
                        'success_reason' => $successMessage,
                        'full_response' => $response
                    ]);

                    return 'success';
                } else {
                    // Handle failure response
                    $error_message = $response['message'] ?? $response['error'] ?? 'Unknown error';
                    Log::error('❌ [BulksmsSend] MSORG1 SMS Failed', [
                        'transid' => $data['transid'],
                        'error' => $error_message,
                        'full_response' => $response
                    ]);
                    return 'fail';
                }
            } else {
                Log::error('❌ [BulksmsSend] MSORG1 Empty response', [
                    'transid' => $data['transid']
                ]);
                return 'fail';
            }
        } else {
            Log::error('❌ [BulksmsSend] MSORG1 SMS record not found', [
                'transid' => $data['transid'],
                'username' => $data['username']
            ]);
            return 'fail';
        }

    }


    // MSORG2 API for bulk SMS
    public static function Msorg2($data)
    {
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'recetipient' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
                'sender' => $sendRequest->sender_name,
                'DND' => true
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website2,
                'endpoint' => $api_website->msorg_website2 . "/api/sms/",
                'api_key' => $msorg_api->msorg2
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                // Use same success detection logic as Msorg1
                $isSuccess = false;

                if (isset($response['Status']) && strtolower($response['Status']) === 'successful') {
                    $isSuccess = true;
                } elseif (isset($response['http_code']) && ($response['http_code'] == 200 || $response['http_code'] == 201)) {
                    $isSuccess = true;
                } elseif (isset($response['message'])) {
                    $message = strtolower($response['message']);
                    if (strpos($message, 'success') !== false ||
                        strpos($message, 'sent') !== false ||
                        strpos($message, 'completed') !== false ||
                        strpos($message, 'delivered') !== false) {
                        $isSuccess = true;
                    }
                } elseif (isset($response['data']) && isset($response['data']['successful_deliveries']) &&
                         (int)$response['data']['successful_deliveries'] > 0) {
                    $isSuccess = true;
                } elseif (isset($response['message']) && strpos($response['message'], 'HTTP Error:') === false &&
                         (isset($response['data']) || !isset($response['Status']))) {
                    $isSuccess = true;
                }

                return $isSuccess ? 'success' : 'fail';
            } else {
                return 'fail';
            }
        } else {
            return 'fail';
        }
    }

    // MSORG3 API for bulk SMS
    public static function Msorg3($data)
    {
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'recetipient' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
                'sender' => $sendRequest->sender_name,
                'DND' => true
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website3,
                'endpoint' => $api_website->msorg_website3 . "/api/sms/",
                'api_key' => $msorg_api->msorg3
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                // Use same success detection logic as Msorg1
                $isSuccess = false;

                if (isset($response['Status']) && strtolower($response['Status']) === 'successful') {
                    $isSuccess = true;
                } elseif (isset($response['http_code']) && ($response['http_code'] == 200 || $response['http_code'] == 201)) {
                    $isSuccess = true;
                } elseif (isset($response['message'])) {
                    $message = strtolower($response['message']);
                    if (strpos($message, 'success') !== false ||
                        strpos($message, 'sent') !== false ||
                        strpos($message, 'completed') !== false ||
                        strpos($message, 'delivered') !== false) {
                        $isSuccess = true;
                    }
                } elseif (isset($response['data']) && isset($response['data']['successful_deliveries']) &&
                         (int)$response['data']['successful_deliveries'] > 0) {
                    $isSuccess = true;
                } elseif (isset($response['message']) && strpos($response['message'], 'HTTP Error:') === false &&
                         (isset($response['data']) || !isset($response['Status']))) {
                    $isSuccess = true;
                }

                return $isSuccess ? 'success' : 'fail';
            } else {
                return 'fail';
            }
        } else {
            return 'fail';
        }
    }

    // MSORG4 API for bulk SMS
    public static function Msorg4($data)
    {
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            $payload = array(
                'recetipient' => $sendRequest->correct_number,
                'message' => $sendRequest->message,
                'sender' => $sendRequest->sender_name,
                'DND' => true
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website4,
                'endpoint' => $api_website->msorg_website4 . "/api/sms/",
                'api_key' => $msorg_api->msorg4
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if (!empty($response)) {
                // Use same success detection logic as Msorg1
                $isSuccess = false;

                if (isset($response['Status']) && strtolower($response['Status']) === 'successful') {
                    $isSuccess = true;
                } elseif (isset($response['http_code']) && ($response['http_code'] == 200 || $response['http_code'] == 201)) {
                    $isSuccess = true;
                } elseif (isset($response['message'])) {
                    $message = strtolower($response['message']);
                    if (strpos($message, 'success') !== false ||
                        strpos($message, 'sent') !== false ||
                        strpos($message, 'completed') !== false ||
                        strpos($message, 'delivered') !== false) {
                        $isSuccess = true;
                    }
                } elseif (isset($response['data']) && isset($response['data']['successful_deliveries']) &&
                         (int)$response['data']['successful_deliveries'] > 0) {
                    $isSuccess = true;
                } elseif (isset($response['message']) && strpos($response['message'], 'HTTP Error:') === false &&
                         (isset($response['data']) || !isset($response['Status']))) {
                    $isSuccess = true;
                }

                return $isSuccess ? 'success' : 'fail';
            } else {
                return 'fail';
            }
        } else {
            return 'fail';
        }
    }



    public static function Hollatag($data)
    {
        if (DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('bulksms')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $adex_api = DB::table('other_api')->first();

            $request = array(
                "user" => $adex_api->hollatag_username,
                "pass" => $adex_api->hollatag_password,
                "from" => $sendRequest->sender_name,
                "to" => $sendRequest->correct_number,
                "msg" => $sendRequest->message,
                "type" => 0,
            );

            $url = 'https://sms.hollatags.com/api/send/';  //this is the url of the gateway's interface

            $ch = curl_init(); //initialize curl handle
            curl_setopt($ch, CURLOPT_URL, $url); //set the url
            curl_setopt($ch, CURLOPT_POSTFIELDS,  http_build_query($request)); //set the POST variables
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1); //return as a variable
            curl_setopt($ch, CURLOPT_POST, 1); //set POST method

            $response_sms = curl_exec($ch);      // grab URL and pass it to the browser. Run the whole process and return the response
            curl_close($ch); //close the curl handle
            if (!empty($response_sms)) {
                if ($response_sms == "sent") {
                    return 'success';
                } else {
                    return 'fail';
                }
            } else {
                return 'proccess';
            }
        } else {
            return 'fail';
        }
    }
}

