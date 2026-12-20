<?php
namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class IUCsend extends Controller
{
    public static function Adex1($data)
    {
        $api_website = DB::table('web_api')->first();
        $send_request = $api_website->adex_website1 . '/api/cable/cable-validation?iuc=' . $data['iuc'] . '&cable=' . $data['cable'];
        $response = json_decode(file_get_contents($send_request), true);
        if (!empty($response)) {
            if (!empty($response['name'])) {
                return $response['name'];
            }
        }
    }

    public static function Adex2($data)
    {
        $api_website = DB::table('web_api')->first();
        $send_request = $api_website->adex_website2 . '/api/cable/cable-validation?iuc=' . $data['iuc'] . '&cable=' . $data['cable'];
        $response = json_decode(file_get_contents($send_request), true);
        if (!empty($response)) {
            if (!empty($response['name'])) {
                return $response['name'];
            }
        }
    }

    public static function Adex3($data)
    {
        $api_website = DB::table('web_api')->first();
        $send_request = $api_website->adex_website3 . '/api/cable/cable-validation?iuc=' . $data['iuc'] . '&cable=' . $data['cable'];
        $response = json_decode(file_get_contents($send_request), true);
        if (!empty($response)) {
            if (!empty($response['name'])) {
                return $response['name'];
            }
        }
    }

    public static function Adex4($data)
    {
        $api_website = DB::table('web_api')->first();
        $send_request = $api_website->adex_website4 . '/api/cable/cable-validation?iuc=' . $data['iuc'] . '&cable=' . $data['cable'];
        $response = json_decode(file_get_contents($send_request), true);
        if (!empty($response)) {
            if (!empty($response['name'])) {
                return $response['name'];
            }
        }
    }

    public static function Adex5($data)
    {
        $api_website = DB::table('web_api')->first();
        $send_request = $api_website->adex_website5 . '/api/cable/cable-validation?iuc=' . $data['iuc'] . '&cable=' . $data['cable'];
        $response = json_decode(file_get_contents($send_request), true);
        if (!empty($response)) {
            if (!empty($response['name'])) {
                return $response['name'];
            }
        }
    }

    // msorg iuc verify here
    public static function Msorg1($data)
    {
        $api_website = DB::table('web_api')->first();
        $msorg_api = DB::table('msorg_api')->first();
        $cable_id = DB::table('cable_id')->where('plan_id', $data['cable'])->first();

        // Log the cable ID lookup
        \Log::info('🔍 [IUCsend] Cable ID lookup', [
            'requested_cable_id' => $data['cable'],
            'found_cable_record' => $cable_id ? true : false,
            'msorg1_id' => $cable_id ? $cable_id->msorg1_id : 'not found'
        ]);

        if (!$cable_id) {
            \Log::error('❌ [IUCsend] Cable ID not found in cable_id table', [
                'requested_cable_id' => $data['cable']
            ]);
            return null;
        }

        if (empty($cable_id->msorg1_id)) {
            \Log::error('❌ [IUCsend] msorg1_id is empty for cable', [
                'cable_record' => $cable_id
            ]);
            return null;
        }

        // Build the validation URL with proper parameters
        $validation_url = $api_website->msorg_website1 . '/api/msorg-validate-iuc';
        $validation_url .= '?cable_id=' . $cable_id->msorg1_id;
        $validation_url .= '&smart_card_number=' . $data['iuc'];

        // Log the validation request
        \Log::info('🔍 [IUCsend] Starting IUC validation', [
            'cable_id' => $cable_id->msorg1_id,
            'iuc' => $data['iuc'],
            'validation_url' => $validation_url
        ]);

        // Initialize cURL
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $validation_url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10);
        curl_setopt($ch, CURLOPT_HTTPGET, true);

        // Set headers for validation API
        $headers = [
            'Accept: application/json',
            'Content-Type: application/json'
        ];

        // Add API key if available
        if (!empty($msorg_api->msorg1)) {
            $headers[] = 'Authorization: Token ' . $msorg_api->msorg1;
            \Log::info('🔑 [IUCsend] Using API key for validation');
        } else {
            \Log::warning('⚠️ [IUCsend] No API key found in msorg_api table');
        }

        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        $response = curl_exec($ch);
        $httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curl_error = curl_error($ch);
        curl_close($ch);

        // Log the response for debugging
        \Log::info('📡 [IUCsend] IUC validation response', [
            'url' => $validation_url,
            'http_code' => $httpcode,
            'response' => $response,
            'curl_error' => $curl_error
        ]);

        // Also log to file for debugging
        file_put_contents('msorg1_iuc_validation.txt',
            "URL: $validation_url\nHTTP Code: $httpcode\nResponse: $response\nCURL Error: $curl_error\n",
            FILE_APPEND);

        if ($curl_error) {
            return null;  // Connection error
        }

        if ($httpcode == 200) {
            $decoded_response = json_decode($response, true);
            if ($decoded_response && isset($decoded_response['invalid'])) {
                // Return the full API response so frontend can handle both valid and invalid IUCs
                \Log::info('✅ [IUCsend] Returning API response', [
                    'decoded_response' => $decoded_response
                ]);
                return $decoded_response;
            }
        }

        \Log::error('❌ [IUCsend] Invalid response or HTTP error', [
            'http_code' => $httpcode,
            'response' => $response
        ]);
        return null;  // Connection error or invalid response format
    }

    //

    public static function Email($data)
    {
        $api_website = DB::table('web_api')->first();
        $send_request = $api_website->adex_website1 . '/api/cable/cable-validation?iuc=' . $data['iuc'] . '&cable=' . $data['cable'];
        $response = json_decode(file_get_contents($send_request), true);
        if (!empty($response)) {
            if (!empty($response['name'])) {
                return $response['name'];
            }
        }
    }

    public static function Vtpass($data)
    {
        $other_api = DB::table('other_api')->first();
        $cable = DB::table('cable_id')->where('plan_id', $data['cable'])->first();
        if ($cable->cable_name == 'STARTIME') {
            $cable_name = 'startimes';
        } else {
            $cable_name = strtolower($cable->cable_name);
        }
        $vtpass_token = base64_encode($other_api->vtpass_username . ':' . $other_api->vtpass_password);
        $postdata = array(
            'serviceID' => $cable_name,
            'billersCode' => $data['iuc'],
        );
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, 'https://vtpass.com/api/merchant-verify');
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postdata));  // Post Fields
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $headers = [
            'Authorization: Basic ' . $vtpass_token . '',
            'Content-Type: application/json',
        ];
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        $request = curl_exec($ch);
        curl_close($ch);
        $response = (json_decode($request, true));
        if (!empty($response)) {
            if (!empty($response['content']['Customer_Name'])) {
                return $response['content']['Customer_Name'];
            }
        }
    }
}
