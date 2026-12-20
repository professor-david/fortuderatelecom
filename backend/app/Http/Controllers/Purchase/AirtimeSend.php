<?php
namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class  AirtimeSend extends Controller {
    public static function Adex1($data){
        if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
    $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
    $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
    $api_website = DB::table('web_api')->first();
    $adex_api = DB::table('adex_api')->first();
    $accessToken = base64_encode($adex_api->adex1_username.":".$adex_api->adex1_password);
    $paypload = array(
        'network' => $network->adex_id,
         'phone' => $sendRequest->plan_phone,
         'plan_type' => strtoupper($sendRequest->network_type),
         'bypass' => true,
         'amount' => $sendRequest->amount,
         'request-id' => $data['transid']);

    $admin_details = [
        'website_url' => $api_website->adex_website1,
        'endpoint' => $api_website->adex_website1."/api/topup/",
        'accessToken' => $accessToken
    ];
      $response = ApiSending::AdexApi($admin_details, $paypload);
      if(!empty($response)){

        if($response['status'] == 'success'){
            $plan_status = 'success';
        }else if($response['status'] == 'fail'){
            $plan_status = 'fail';
        }else if($response['status'] == 'process'){
            $plan_status = 'process';
        }else{
            $plan_status = 'process';
        }
       }else{
      $plan_status = null;
       }
      return $plan_status;
        }else{
            return 'fail';
        }
    }
public static function Adex2($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $adex_api = DB::table('adex_api')->first();
        $accessToken = base64_encode($adex_api->adex2_username.":".$adex_api->adex2_password);
        $paypload = array(
            'network' => $network->adex_id,
             'phone' => $sendRequest->plan_phone,
             'plan_type' => strtoupper($sendRequest->network_type),
             'bypass' => true,
             'amount' => $sendRequest->amount,
             'request-id' => $data['transid']);

        $admin_details = [
            'website_url' => $api_website->adex_website2,
            'endpoint' => $api_website->adex_website2."/api/topup/",
            'accessToken' => $accessToken
        ];
          $response = ApiSending::AdexApi($admin_details, $paypload);
          if(!empty($response)){

            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else if($response['status'] == 'process'){
                $plan_status = 'process';
            }else{
                $plan_status = 'process';
            }
           }else{
          $plan_status = null;
           }
          return $plan_status;
            }else{
                return 'fail';
            }
}
public static  function Adex3($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $adex_api = DB::table('adex_api')->first();
        $accessToken = base64_encode($adex_api->adex3_username.":".$adex_api->adex3_password);
        $paypload = array(
            'network' => $network->adex_id,
             'phone' => $sendRequest->plan_phone,
             'plan_type' => strtoupper($sendRequest->network_type),
             'bypass' => true,
             'amount' => $sendRequest->amount,
             'request-id' => $data['transid']);

        $admin_details = [
            'website_url' => $api_website->adex_website3,
            'endpoint' => $api_website->adex_website3."/api/topup/",
            'accessToken' => $accessToken
        ];
          $response = ApiSending::AdexApi($admin_details, $paypload);
          if(!empty($response)){

            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else if($response['status'] == 'process'){
                $plan_status = 'process';
            }else{
                $plan_status = 'process';
            }
           }else{
          $plan_status = null;
           }
          return $plan_status;
            }else{
                return 'fail';
            }
}
public static  function Adex4($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $adex_api = DB::table('adex_api')->first();
        $accessToken = base64_encode($adex_api->adex4_username.":".$adex_api->adex4_password);
        $paypload = array(
            'network' => $network->adex_id,
             'phone' => $sendRequest->plan_phone,
             'plan_type' => strtoupper($sendRequest->network_type),
             'bypass' => true,
             'amount' => $sendRequest->amount,
             'request-id' => $data['transid']);

        $admin_details = [
            'website_url' => $api_website->adex_website4,
            'endpoint' => $api_website->adex_website4."/api/topup/",
            'accessToken' => $accessToken
        ];
          $response = ApiSending::AdexApi($admin_details, $paypload);
          if(!empty($response)){

            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else if($response['status'] == 'process'){
                $plan_status = 'process';
            }else{
                $plan_status = 'process';
            }
           }else{
          $plan_status = null;
           }
          return $plan_status;
            }else{
                return 'fail';
            }
}
public static  function Adex5($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $adex_api = DB::table('adex_api')->first();
        $accessToken = base64_encode($adex_api->adex5_username.":".$adex_api->adex5_password);
        $paypload = array(
            'network' => $network->adex_id,
             'phone' => $sendRequest->plan_phone,
             'plan_type' => strtoupper($sendRequest->network_type),
             'bypass' => true,
             'amount' => $sendRequest->amount,
             'request-id' => $data['transid']);

        $admin_details = [
            'website_url' => $api_website->adex_website5,
            'endpoint' => $api_website->adex_website5."/api/topup/",
            'accessToken' => $accessToken
        ];
          $response = ApiSending::AdexApi($admin_details, $paypload);
          if(!empty($response)){

            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else if($response['status'] == 'process'){
                $plan_status = 'process';
            }else{
                $plan_status = 'process';
            }
           }else{
          $plan_status = null;
           }
          return $plan_status;
            }else{
                return 'fail';
            }
}
public static  function Msorg1($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $msorg_api = DB::table('msorg_api')->first();
        $paypload = array(
            'network' => $network->msorg_id,
             'mobile_number' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'airtime_type' => strtoupper($sendRequest->network_type),
             'Ported_number' => true,);
        $admin_details = [
            'endpoint' => $api_website->msorg_website1."/api/topup/",
            'token' => $msorg_api->msorg1
        ];
          $response = ApiSending::MSORGAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['Status'])){
            if($response['Status'] == 'successful'){
                $plan_status = 'success';
            }
           elseif($response['Status'] == 'processing' || $response['Status'] == 'proccessing'){    
                $plan_status = 'process';

            }else if($response['Status'] == 'failed'){ 
                $plan_status = 'fail';
            }else{
                $plan_status = 'fail';
            }
        }else{
            $plan_status = 'fail';
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}



public  static function Msorg2($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $msorg_api = DB::table('msorg_api')->first();
        $paypload = array(
            'network' => $network->msorg_id,
             'mobile_number' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'airtime_type' => strtoupper($sendRequest->network_type),
             'Ported_number' => true,);
        $admin_details = [
            'endpoint' => $api_website->msorg_website2."/api/topup/",
            'token' => $msorg_api->msorg2
        ];
          $response = ApiSending::MSORGAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['Status'])){
            if($response['Status'] == 'successful'){
                $plan_status = 'success';
            }
           elseif($response['Status'] == 'processing' || $response['Status'] == 'proccessing'){    
                $plan_status = 'process';

            }else if($response['Status'] == 'failed'){ 
                $plan_status = 'fail';
            }else{
                $plan_status = 'fail';
            }
        }else{
            $plan_status = 'fail';
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}


public static  function Msorg3($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $msorg_api = DB::table('msorg_api')->first();
        $paypload = array(
            'network' => $network->msorg_id,
             'mobile_number' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'airtime_type' => strtoupper($sendRequest->network_type),
             'Ported_number' => true,);
        $admin_details = [
            'endpoint' => $api_website->msorg_website3."/api/topup/",
            'token' => $msorg_api->msorg3
        ];
          $response = ApiSending::MSORGAPI($admin_details, $paypload);
         // declare plan status
         if(!empty($response)){
            if(isset($response['Status'])){
            if($response['Status'] == 'successful'){
                $plan_status = 'success';
            }
           elseif($response['Status'] == 'processing' || $response['Status'] == 'proccessing'){    
                $plan_status = 'process';

            }else if($response['Status'] == 'failed'){ 
                $plan_status = 'fail';
            }else{
                $plan_status = 'fail';
            }
        }else{
            $plan_status = 'fail';
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}



public static function Msorg4($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $msorg_api = DB::table('msorg_api')->first();
        $paypload = array(
            'network' => $network->msorg_id,
             'mobile_number' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'airtime_type' => strtoupper($sendRequest->network_type),
             'Ported_number' => true,);
        $admin_details = [
            'endpoint' => $api_website->msorg_website4."/api/topup/",
            'token' => $msorg_api->msorg4
        ];
          $response = ApiSending::MSORGAPI($admin_details, $paypload);
         // declare plan status
         if(!empty($response)){
            if(isset($response['Status'])){
            if($response['Status'] == 'successful'){
                $plan_status = 'success';
            }
           elseif($response['Status'] == 'processing' || $response['Status'] == 'proccessing'){    
                $plan_status = 'process';

            }else if($response['Status'] == 'failed'){ 
                $plan_status = 'fail';
            }else{
                $plan_status = 'fail';
            }
        }else{
            $plan_status = 'fail';
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}



public static function Msorg5($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $msorg_api = DB::table('msorg_api')->first();
        $paypload = array(
            'network' => $network->msorg_id,
             'mobile_number' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'airtime_type' => strtoupper($sendRequest->network_type),
             'Ported_number' => true,);
        $admin_details = [
            'endpoint' => $api_website->msorg_website5."/api/topup/",
            'token' => $msorg_api->msorg5
        ];
          $response = ApiSending::MSORGAPI($admin_details, $paypload);
         // declare plan status
         if(!empty($response)){
            if(isset($response['Status'])){
            if($response['Status'] == 'successful'){
                $plan_status = 'success';
            }
           elseif($response['Status'] == 'processing' || $response['Status'] == 'proccessing'){    
                $plan_status = 'process';

            }else if($response['Status'] == 'failed'){ 
                $plan_status = 'fail';
            }else{
                $plan_status = 'fail';
            }
        }else{
            $plan_status = 'fail';
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}


public static function Virus1($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $virus_api = DB::table('virus_api')->first();

        $paypload = array(
            'network' => $network->virus_id,
             'mobile' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'token' => $virus_api->virus1,
             'request_id' => $data['transid']
            );
        $admin_details = [
            'endpoint' => $api_website->virus_website1."/api/airtime",
        ];
          $response = ApiSending::VIRUSAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['status'])){
            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else{
                $plan_status = 'process';
            }
        }else if(isset($response['code'])){
          if($response['code'] == 'fail'){
            $plan_status = "fail";
          }else{
            $plan_status = null;
          }
        }else{
            $plan_status = null;
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}
public static function Virus2($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $virus_api = DB::table('virus_api')->first();

        $paypload = array(
            'network' => $network->virus_id,
             'mobile' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'token' => $virus_api->virus2,
             'request_id' => $data['transid']
            );
        $admin_details = [
            'endpoint' => $api_website->virus_website2."/api/airtime",
        ];
          $response = ApiSending::VIRUSAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['status'])){
            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else{
                $plan_status = 'process';
            }
        }else if(isset($response['code'])){
          if($response['code'] == 'fail'){
            $plan_status = "fail";
          }else{
            $plan_status = null;
          }
        }else{
            $plan_status = null;
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}
public static function Virus3($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $virus_api = DB::table('virus_api')->first();

        $paypload = array(
            'network' => $network->virus_id,
             'mobile' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'token' => $virus_api->virus3,
             'request_id' => $data['transid']
            );
        $admin_details = [
            'endpoint' => $api_website->virus_website3."/api/airtime",
        ];
          $response = ApiSending::VIRUSAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['status'])){
            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else{
                $plan_status = 'process';
            }
        }else if(isset($response['code'])){
          if($response['code'] == 'fail'){
            $plan_status = "fail";
          }else{
            $plan_status = null;
          }
        }else{
            $plan_status = null;
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}
public static function Virus4($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $virus_api = DB::table('virus_api')->first();

        $paypload = array(
            'network' => $network->virus_id,
             'mobile' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'token' => $virus_api->virus4,
             'request_id' => $data['transid']
            );
        $admin_details = [
            'endpoint' => $api_website->virus_website4."/api/airtime",
        ];
          $response = ApiSending::VIRUSAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['status'])){
            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else{
                $plan_status = 'process';
            }
        }else if(isset($response['code'])){
          if($response['code'] == 'fail'){
            $plan_status = "fail";
          }else{
            $plan_status = null;
          }
        }else{
            $plan_status = null;
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}
public static function Virus5($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $api_website = DB::table('web_api')->first();
        $virus_api = DB::table('virus_api')->first();

        $paypload = array(
            'network' => $network->virus_id,
             'mobile' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             'token' => $virus_api->virus5,
             'request_id' => $data['transid']
            );
        $admin_details = [
            'endpoint' => $api_website->virus_website5."/api/airtime",
        ];
          $response = ApiSending::VIRUSAPI($admin_details, $paypload);
          // declare plan status
          if(!empty($response)){
            if(isset($response['status'])){
            if($response['status'] == 'success'){
                $plan_status = 'success';
            }else if($response['status'] == 'fail'){
                $plan_status = 'fail';
            }else{
                $plan_status = 'process';
            }
        }else if(isset($response['code'])){
          if($response['code'] == 'fail'){
            $plan_status = "fail";
          }else{
            $plan_status = null;
          }
        }else{
            $plan_status = null;
        }
           }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}

public static function Autopilotng($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $other_api = DB::table('other_api')->first();

        // Map network name to Autopilot networkId
        if($network->network == 'MTN'){
            $networkId = '1';
        }else if($network->network == 'AIRTEL'){
            $networkId = '2';
        }else if($network->network == 'GLO'){
            $networkId = '3';
        }else{
            // 9MOBILE / ETISALAT
            $networkId = '4';
        }

        // Map internal network_type to Autopilot airtimeType
        $airtimeType = strtoupper($sendRequest->network_type);
        if($airtimeType == 'VTU' || $airtimeType == 'VTU'){
            $airtimeType = 'VTU';
        }else if($airtimeType == 'SNS' || $airtimeType == 'SHARE & SELL'){
            $airtimeType = 'SNS';
        }else if($airtimeType == 'AWUF' || $airtimeType == 'AWUFF'){
            $airtimeType = 'AWUF';
        }else{
            // Default to VTU for unknown types
            $airtimeType = 'VTU';
        }

        // Ensure reference length >= 25 characters as required by AutopilotNG
        $reference = $data['transid'];
        if(strlen($reference) < 25){
            $needed = 25 - strlen($reference);
            // Append random hex characters to reach required length
            $suffix = '';
            while($needed > 0){
                $chunk = bin2hex(random_bytes(16)); // 32 chars
                $take = min($needed, strlen($chunk));
                $suffix .= substr($chunk, 0, $take);
                $needed -= $take;
            }
            $reference .= $suffix;
        }

        // Build payload as per AutopilotNG airtime API docs
        $payload = [
            'networkId' => $networkId,
            'airtimeType' => $airtimeType,
            'amount' => $sendRequest->amount,
            'phone' => $sendRequest->plan_phone,
            'reference' => $reference
        ];

        // Add quantity for SNS if needed (optional parameter)
        if($airtimeType == 'SNS'){
            $payload['quantity'] = '1'; // Default quantity
        }

        // Endpoint and headers
        $endpoint = 'https://autopilotng.com/api/live/v1/airtime';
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

        // Log AutopilotNG airtime request and response for debugging
        \Log::info('🚀 [AutopilotNG Airtime] Request Details:', [
            'endpoint' => $endpoint,
            'payload' => $payload,
            'headers' => $headers,
            'http_code' => $httpCode,
            'raw_response' => $resp,
            'parsed_response' => $response,
            'transid' => $data['transid'],
            'username' => $data['username']
        ]);

        // Map response to internal plan status and persist API response message when available
        if(!empty($response)){
            if(isset($response['status'])){
                if($response['status'] === true && $httpCode == 200){
                    if(isset($response['data']['message'])){
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['data']['message']]);
                    }
                    $plan_status = 'success';
                }else if($response['status'] === false){
                    if(isset($response['data']['message'])){
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['data']['message']]);
                    }
                    $plan_status = 'fail';
                }else{
                    $plan_status = 'process';
                }
            }else{
                $plan_status = null;
            }
        }else{
            $plan_status = null;
        }

        return $plan_status;
    }else{
        return 'fail';
    }
}

public static function Smeplug($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
        $other_api = DB::table('other_api')->first();

        if($network->network == 'MTN'){
            $the_network = '1';
        }else if($network->network == 'AIRTEL'){
            $the_network = '2';
        }else if($network->network == 'GLO'){
            $the_network = '4';
        }else {
            $the_network = '3';
        }

        $paypload = array(
            'network_id' => $the_network,
             'phone' => $sendRequest->plan_phone,
             'amount' => $sendRequest->amount,
             "customer_reference" => $sendRequest->transid
            );
        $endpoints = "https://smeplug.ng/api/v1/airtime/purchase";
        $headers =  [
            "Authorization: Bearer ".$other_api->smeplug,
           'Content-Type: application/json'
       ];
          $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);
          // declare plan status
          if(!empty($response)){
            if(isset($response['status'])){
            if($response['status'] == true){
                $plan_status = 'success';
            }else if($response['status'] == false){
                $plan_status = 'fail';
            }else{
                $plan_status = 'process';
            }
        }else{
            $plan_status = null;
        }
     }else{
          $plan_status = null;
           }

          return $plan_status;
            }else{
                return 'fail';
            }
}
public static function Msplug($data){
    return null;
    }
    public static function Simserver($data){
        if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $other_api = DB::table('other_api')->first();

            $paypload = array(
                'process' => "buy",
               'recipient' => $sendRequest->plan_phone,
               'api_key' => $other_api->simserver,
                 'amount' => $sendRequest->amount,
               'callback' => null,
               'user_reference' => $data['transid'],
                );
            $endpoints = "https://api.simservers.io";

              $response = ApiSending::OTHERAPI($endpoints, $paypload,null);
              // declare plan status
              if(!empty($response)){
                if(isset($response['status'])){
                if($response['status'] == 'success'){
                    $plan_status = 'success';
                }else if($response['status'] == 'fail'){
                    $plan_status = 'fail';
                }else{
                    $plan_status = 'process';
                }
            }else{
                $plan_status = null;
            }
         }else{
              $plan_status = null;
               }

              return $plan_status;
                }else{
                    return 'fail';
                }
    }
    public static function Ogdamns($data){
        if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $other_api = DB::table('other_api')->first();

            if($network->network == 'MTN'){
                $the_network = '1';
            }else if($network->network == 'AIRTEL'){
                $the_network = '2';
            }else if($network->network == 'GLO'){
                $the_network = '3';
            }else {
                $the_network = '4';
            }

            $paypload = array(
                'networkId' => $the_network,
                 'phoneNumber' => $sendRequest->plan_phone,
                 'amount' => $sendRequest->amount,
                  'type' => strtolower($sendRequest->network_type),
                 'reference' => $data['transid']
                );
            $endpoints = "https://simhosting.ogdams.ng/api/v1/vend/airtime";
            $headers =  [
                "Authorization: Bearer ".$other_api->ogdamns,
                     'Content-Type: application/json'
           ];
              $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);
              // declare plan status
              if(!empty($response)){
                if(isset($response['status'])){
                if($response['status'] == true){
                    $plan_status = 'success';
                }else if($response['status'] == false){
                    $plan_status = 'fail';
                }else{
                    $plan_status = 'process';
                }
            }else{
                $plan_status = null;
            }
         }else{
              $plan_status = null;
               }

              return $plan_status;
                }else{
            return 'fail';
        }
    }

    public static function Free1($data)
    {
        if (DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();
            
            if (!$free_api || empty($free_api->free1)) {
                \Log::warning('[Free1 Airtime] API key not configured', ['username' => $data['username'], 'transid' => $data['transid']]);
                return 'fail';
            }
            
            // Map network name to network ID (number) as required by massolution.com.ng API
            // Common mapping: MTN=1, AIRTEL=2, GLO=3, 9MOBILE=4
            if ($network->network == 'MTN') {
                $network_id = 1;
            } else if ($network->network == 'AIRTEL') {
                $network_id = 2;
            } else if ($network->network == 'GLO') {
                $network_id = 3;
            } else {
                // 9MOBILE / ETISALAT
                $network_id = 4;
            }
            
            // Build payload according to massolution.com.ng API spec
            $payload = array(
                'network' => $network_id,
                'phone' => $sendRequest->plan_phone,
                'amount' => (string)$sendRequest->amount, // API expects string
                'request-id' => $data['transid']
            );
            
            // Add optional parameters
            if (!empty($sendRequest->network_type)) {
                $payload['plan_type'] = strtoupper($sendRequest->network_type);
            } else {
                $payload['plan_type'] = 'VTU'; // Default as per API spec
            }
            
            // Set endpoint
            $base_url = $api_website->free_website1 ?? 'https://massolution.com.ng';
            $endpoint = rtrim($base_url, '/') . '/api/airtime';
            
            // Log request
            \Log::info('🚀 [Free1 Airtime] Request Details:', [
                'endpoint' => $endpoint,
                'payload' => $payload,
                'transid' => $data['transid'],
                'username' => $data['username']
            ]);
            
            // Use FreeApi helper method
            $admin_details = [
                'endpoint' => $endpoint,
                'token' => $free_api->free1
            ];
            
            $response_data = ApiSending::FreeApi($admin_details, $payload);
            
            // Log response
            \Log::info('📦 [Free1 Airtime] Response Details:', [
                'transid' => $data['transid'],
                'username' => $data['username'],
                'response' => $response_data
            ]);
            
            // Handle response and determine plan status
            if (!empty($response_data)) {
                if (isset($response_data['status']) && $response_data['status'] == 'success') {
                    // Save API response message if available
                    if (isset($response_data['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response_data['response']]);
                    } else if (isset($response_data['message'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response_data['message']]);
                    }
                    $plan_status = 'success';
                } else if (isset($response_data['status']) && $response_data['status'] == 'fail') {
                    // Failed response
                    if (isset($response_data['message'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response_data['message']]);
                    }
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

    public static function Free2($data)
    {
        if (DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $api_website = DB::table('web_api')->first();
            $free_api = DB::table('free_api')->first();
            
            if (!$free_api || empty($free_api->free2)) {
                return 'fail';
            }
            
            // Use adex_id for network if free_id doesn't exist
            $network_id = isset($network->free_id) ? $network->free_id : $network->adex_id;
            
            $payload = array(
                'network' => $network_id,
                'phone' => $sendRequest->plan_phone,
                'plan_type' => strtoupper($sendRequest->network_type),
                'bypass' => true,
                'amount' => $sendRequest->amount,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website2 . "/api/topup",
                'token' => $free_api->free2
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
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

    public static function Free3($data)
    {
        if (DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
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
                'plan_type' => strtoupper($sendRequest->network_type),
                'bypass' => true,
                'amount' => $sendRequest->amount,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website3 . "/api/topup",
                'token' => $free_api->free3
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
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
        if (DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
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
                'plan_type' => strtoupper($sendRequest->network_type),
                'bypass' => true,
                'amount' => $sendRequest->amount,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website4 . "/api/topup",
                'token' => $free_api->free4
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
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
        if (DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1) {
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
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
                'plan_type' => strtoupper($sendRequest->network_type),
                'bypass' => true,
                'amount' => $sendRequest->amount,
                'request-id' => $data['transid']
            );
            
            $admin_details = [
                'endpoint' => $api_website->free_website5 . "/api/topup",
                'token' => $free_api->free5
            ];
            
            $response = ApiSending::FreeApi($admin_details, $payload);
            
            if (!empty($response)) {
                if ($response['status'] == 'success') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
                    }
                    $plan_status = 'success';
                } else if ($response['status'] == 'fail') {
                    if (isset($response['response'])) {
                        DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->update(['api_response' => $response['response']]);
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

    public  function Vtpass($data){
        if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
            $other_api = DB::table('other_api')->first();
            $paypload = array(
                'serviceID' => strtolower($network->virus_id),
                 'phone' => $sendRequest->plan_phone,
                 'amount' => $sendRequest->amount,
                 'request_id' => Carbon::parse($this->system_date())->formatLocalized("%Y%m%d%H%M%S").'_'.$data['transid']
                );
            $endpoints = "https://vtpass.com/api/pay";
            $headers =  [
                "Authorization: Basic ".base64_encode($other_api->vtpass_username.":".$other_api->vtpass_password),
                     'Content-Type: application/json'
           ];
              
            // Log Vtpass request
            \Log::info('🚀 [Vtpass Airtime] Request Details:', [
                'endpoint' => $endpoints,
                'payload' => $paypload,
                'headers' => [
                    'Authorization' => 'Basic ' . substr(base64_encode($other_api->vtpass_username.":".$other_api->vtpass_password), 0, 20) . '...',
                    'Content-Type' => 'application/json'
                ],
                'transid' => $data['transid'],
                'username' => $data['username']
            ]);
              
            $response = ApiSending::OTHERAPI($endpoints, $paypload, $headers);
            
            // Log Vtpass response
            \Log::info('📦 [Vtpass Airtime] Response Details:', [
                'transid' => $data['transid'],
                'username' => $data['username'],
                'response' => $response
            ]);
              
              // declare plan status
              if(!empty($response)){
                if(isset($response['code'])){
                if($response['code'] == 000){
                    $plan_status = 'success';
                }else if($response['response_description'] !=  'TRANSACTION SUCCESSFUL'){
                    $plan_status = 'fail';
                }else{
                    $plan_status = 'process';
                }
            }else{
                $plan_status = null;
            }
         }else{
              $plan_status = null;
               }

              return $plan_status;
                }else{
                    return 'fail';
                }
    }
public static function Email($data){
    if(DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
        $sendRequest = DB::table('airtime')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
        $network = DB::table('network')->where(['network' => $sendRequest->network])->first();
 $message = strtoupper($sendRequest->username).' wants to buy '.$network->network.' '.$sendRequest->network_type.' ₦'.number_format($sendRequest->amount,2).' to '.$sendRequest->plan_phone.'.  Refreence is '.$sendRequest->transid;
 $datas = [
    'mes' => $message,
    'title' => 'AIRTIME PURCHASE'
 ];
 $response = ApiSending::ADMINEMAIL($datas);

if(!empty($response)){
    if($response['status'] == 'success'){
        $plan_status = 'success';
    }else if($response['status'] !=  'fail'){
        $plan_status = 'fail';
    }else{
        $plan_status = 'process';
    }
}else{
  $plan_status = null;
   }

   return $plan_status;

}else{
    return 'fail';
}
}
}

