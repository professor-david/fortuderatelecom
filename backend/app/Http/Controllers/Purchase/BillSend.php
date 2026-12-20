<?php
namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class  BillSend extends Controller {
    public static function Adex1($data){
  if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
    $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
    $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
    $api_website = DB::table('web_api')->first();
    $adex_api = DB::table('adex_api')->first();
    $accessToken = base64_encode($adex_api->adex1_username.":".$adex_api->adex1_password);
    $paypload = array(
         'disco' => $bill_plan->adex1,
         'meter_number' => $sendRequest->meter_number,
         'meter_type' => strtolower($sendRequest->meter_type),
         'amount' => $sendRequest->amount,
         'bypass' => true,
         'request-id' => $data['transid']);

    $admin_details = [
        'website_url' => $api_website->adex_website1,
        'endpoint' => $api_website->adex_website1."/api/bill/",
        'accessToken' => $accessToken
    ];
      $response = ApiSending::AdexApi($admin_details, $paypload);
      if(!empty($response)){
        if($response['status'] == 'success'){
            if((isset($response['token'])) && !empty($response['token'])){
 DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
            }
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
        if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
          $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
          $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
          $api_website = DB::table('web_api')->first();
          $adex_api = DB::table('adex_api')->first();
          $accessToken = base64_encode($adex_api->adex2_username.":".$adex_api->adex2_password);
          $paypload = array(
               'disco' => $bill_plan->adex2,
               'meter_number' => $sendRequest->meter_number,
               'meter_type' => strtolower($sendRequest->meter_type),
               'amount' => $sendRequest->amount,
               'bypass' => true,
               'request-id' => $data['transid']);

          $admin_details = [
              'website_url' => $api_website->adex_website2,
              'endpoint' => $api_website->adex_website2."/api/bill/",
              'accessToken' => $accessToken
          ];
            $response = ApiSending::AdexApi($admin_details, $paypload);
            if(!empty($response)){
              if($response['status'] == 'success'){
                  if((isset($response['token'])) && !empty($response['token'])){
       DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                  }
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

          public static function Adex3($data){
            if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
              $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
              $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
              $api_website = DB::table('web_api')->first();
              $adex_api = DB::table('adex_api')->first();
              $accessToken = base64_encode($adex_api->adex3_username.":".$adex_api->adex3_password);
              $paypload = array(
                   'disco' => $bill_plan->adex3,
                   'meter_number' => $sendRequest->meter_number,
                   'meter_type' => strtolower($sendRequest->meter_type),
                   'amount' => $sendRequest->amount,
                   'bypass' => true,
                   'request-id' => $data['transid']);

              $admin_details = [
                  'website_url' => $api_website->adex_website3,
                  'endpoint' => $api_website->adex_website3."/api/bill/",
                  'accessToken' => $accessToken
              ];
                $response = ApiSending::AdexApi($admin_details, $paypload);
                if(!empty($response)){
                  if($response['status'] == 'success'){
                      if((isset($response['token'])) && !empty($response['token'])){
           DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                      }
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
              public static function Adex4($data){
                if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                  $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                  $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
                  $api_website = DB::table('web_api')->first();
                  $adex_api = DB::table('adex_api')->first();
                  $accessToken = base64_encode($adex_api->adex4_username.":".$adex_api->adex4_password);
                  $paypload = array(
                       'disco' => $bill_plan->adex4,
                       'meter_number' => $sendRequest->meter_number,
                       'meter_type' => strtolower($sendRequest->meter_type),
                       'amount' => $sendRequest->amount,
                       'bypass' => true,
                       'request-id' => $data['transid']);

                  $admin_details = [
                      'website_url' => $api_website->adex_website4,
                      'endpoint' => $api_website->adex_website4."/api/bill/",
                      'accessToken' => $accessToken
                  ];
                    $response = ApiSending::AdexApi($admin_details, $paypload);
                    if(!empty($response)){
                      if($response['status'] == 'success'){
                          if((isset($response['token'])) && !empty($response['token'])){
               DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                          }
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

                  public static function Adex5($data){
                    if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                      $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                      $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
                      $api_website = DB::table('web_api')->first();
                      $adex_api = DB::table('adex_api')->first();
                      $accessToken = base64_encode($adex_api->adex5_username.":".$adex_api->adex5_password);
                      $paypload = array(
                           'disco' => $bill_plan->adex5,
                           'meter_number' => $sendRequest->meter_number,
                           'meter_type' => strtolower($sendRequest->meter_type),
                           'amount' => $sendRequest->amount,
                           'bypass' => true,
                           'request-id' => $data['transid']);

                      $admin_details = [
                          'website_url' => $api_website->adex_website5,
                          'endpoint' => $api_website->adex_website5."/api/bill/",
                          'accessToken' => $accessToken
                      ];
                        $response = ApiSending::AdexApi($admin_details, $paypload);
                        if(!empty($response)){
                          if($response['status'] == 'success'){
                              if((isset($response['token'])) && !empty($response['token'])){
                   DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                              }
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

    // msorg1 api
    public static function Msorg1($data){
        if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG1 API payload for bill payment
            $payload = array(
                'disco_id' => $bill_plan->msorg1, // Disco provider ID for MSORG1
                // for disco_name 
                'disco_name' => $bill_plan->disco_name,
                'meter_type' => strtolower($sendRequest->meter_type), // prepaid or postpaid
                // for MeterType 
                'MeterType' => strtolower($sendRequest->meter_type),
                'meter_number' => $sendRequest->meter_number,
                'amount' => $sendRequest->amount
            );

            $admin_details = [
                'website_url' => $api_website->msorg_website1,
                'endpoint' => $api_website->msorg_website1."/api/billpayment/",
                'api_key' => $msorg_api->msorg1
            ];

            $response = ApiSending::MSORG1Api($admin_details, $payload);

            if(!empty($response)){
                if($response['Status'] == 'successful'){
                    $plan_status = 'success';

                    // Update bill record with token if provided
                    if((isset($response['token'])) && !empty($response['token'])){
                        DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                    }

                    // // Optional: Update bill record with MSORG1 response details
                    // DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->update([
                    //     'api_response' => json_encode($response),
                    //     'msorg_id' => $response['id'] ?? null,
                    //     'msorg_ident' => $response['ident'] ?? null,
                    //     'customer_name' => $response['customer_name'] ?? null,
                    //     'balance_before' => $response['balance_before'] ?? null,
                    //     'balance_after' => $response['balance_after'] ?? null,
                    //     'paid_amount' => $response['paid_amount'] ?? null,
                    //     'units' => $response['units'] ?? null,
                    //     'updated_at' => Carbon::now()
                    // ]);

                } else if(isset($response['Status']) && $response['Status'] == 'failed'){
                    $plan_status = 'fail';
                } else if(isset($response['Status']) && $response['Status'] == 'processing'){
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

    // msorg2 api
    public static function Msorg2($data){
        if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG2 API payload for bill payment
            $payload = array(
                'disco_id' => $bill_plan->msorg2, // Disco provider ID for MSORG2
                'disco_name' => $bill_plan->disco_name,
                'meter_type' => strtolower($sendRequest->meter_type), // prepaid or postpaid
                'MeterType' => strtolower($sendRequest->meter_type),
                'meter_number' => $sendRequest->meter_number,
                'amount' => $sendRequest->amount
            );

            $admin_details = [
                'endpoint' => $api_website->msorg_website2."/api/billpayment/",
                'token' => $msorg_api->msorg2
            ];

            $response = ApiSending::MSORGAPI($admin_details, $payload);

            if(!empty($response)){
                if(isset($response['Status'])){
                    if($response['Status'] == 'successful'){
                        $plan_status = 'success';
                        if((isset($response['token'])) && !empty($response['token'])){
                            DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                        }
                    } else if(isset($response['Status']) && $response['Status'] == 'failed'){
                        $plan_status = 'fail';
                    } else if(isset($response['Status']) && $response['Status'] == 'processing'){
                        $plan_status = 'process';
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

    // msorg3 api
    public static function Msorg3($data){
        if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG3 API payload for bill payment
            $payload = array(
                'disco_id' => $bill_plan->msorg3, // Disco provider ID for MSORG3
                'disco_name' => $bill_plan->disco_name,
                'meter_type' => strtolower($sendRequest->meter_type), // prepaid or postpaid
                'MeterType' => strtolower($sendRequest->meter_type),
                'meter_number' => $sendRequest->meter_number,
                'amount' => $sendRequest->amount
            );

            $admin_details = [
                'endpoint' => $api_website->msorg_website3."/api/billpayment/",
                'token' => $msorg_api->msorg3
            ];

            $response = ApiSending::MSORGAPI($admin_details, $payload);

            if(!empty($response)){
                if(isset($response['Status'])){
                    if($response['Status'] == 'successful'){
                        $plan_status = 'success';
                        if((isset($response['token'])) && !empty($response['token'])){
                            DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                        }
                    } else if(isset($response['Status']) && $response['Status'] == 'failed'){
                        $plan_status = 'fail';
                    } else if(isset($response['Status']) && $response['Status'] == 'processing'){
                        $plan_status = 'process';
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

    // msorg4 api
    public static function Msorg4($data){
        if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG4 API payload for bill payment
            $payload = array(
                'disco_id' => $bill_plan->msorg4, // Disco provider ID for MSORG4
                'disco_name' => $bill_plan->disco_name,
                'meter_type' => strtolower($sendRequest->meter_type), // prepaid or postpaid
                'MeterType' => strtolower($sendRequest->meter_type),
                'meter_number' => $sendRequest->meter_number,
                'amount' => $sendRequest->amount
            );

            $admin_details = [
                'endpoint' => $api_website->msorg_website4."/api/billpayment/",
                'token' => $msorg_api->msorg4
            ];

            $response = ApiSending::MSORGAPI($admin_details, $payload);

            if(!empty($response)){
                if(isset($response['Status'])){
                    if($response['Status'] == 'successful'){
                        $plan_status = 'success';
                        if((isset($response['token'])) && !empty($response['token'])){
                            DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                        }
                    } else if(isset($response['Status']) && $response['Status'] == 'failed'){
                        $plan_status = 'fail';
                    } else if(isset($response['Status']) && $response['Status'] == 'processing'){
                        $plan_status = 'process';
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

    // msorg5 api
    public static function Msorg5($data){
        if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
            $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
            $bill_plan = DB::table('bill_plan')->where('plan_id',$data['plan_id'])->first();
            $api_website = DB::table('web_api')->first();
            $msorg_api = DB::table('msorg_api')->first();

            // MSORG5 API payload for bill payment
            $payload = array(
                'disco_id' => $bill_plan->msorg5, // Disco provider ID for MSORG5
                'disco_name' => $bill_plan->disco_name,
                'meter_type' => strtolower($sendRequest->meter_type), // prepaid or postpaid
                'MeterType' => strtolower($sendRequest->meter_type),
                'meter_number' => $sendRequest->meter_number,
                'amount' => $sendRequest->amount
            );

            $admin_details = [
                'endpoint' => $api_website->msorg_website5."/api/billpayment/",
                'token' => $msorg_api->msorg5
            ];

            $response = ApiSending::MSORGAPI($admin_details, $payload);

            if(!empty($response)){
                if(isset($response['Status'])){
                    if($response['Status'] == 'successful'){
                        $plan_status = 'success';
                        if((isset($response['token'])) && !empty($response['token'])){
                            DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['token']]);
                        }
                    } else if(isset($response['Status']) && $response['Status'] == 'failed'){
                        $plan_status = 'fail';
                    } else if(isset($response['Status']) && $response['Status'] == 'processing'){
                        $plan_status = 'process';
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


    public static function Email($data){
            if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
         $message = strtoupper($sendRequest->username).' wants to buy '.$sendRequest->disco_name.' '.$sendRequest->meter_type.' ₦'.number_format($sendRequest->amount,2).' to '.$sendRequest->meter_number.'.  Refreence is '.$sendRequest->transid;
         $datas = [
            'mes' => $message,
            'title' => 'BILL PURCHASE'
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

        public static function Vtpass($data){
            if(DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                $sendRequest = DB::table('bill')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                $bill_plan = DB::table('bill_plan')->where(['plan_id' => $data['plan_id']])->first();
                $other_api = DB::table('other_api')->first();
                $system = DB::table('general')->first();

                $paypload = array(
                    'serviceID' => $bill_plan->vtpass,
                     'billersCode' => $sendRequest->meter_number,
                     'variation_code' => strtolower($sendRequest->meter_type),
                     'phone' => $system->app_phone,
                     'amount' => $sendRequest->amount,
                     'request_id' => Carbon::parse(Carbon::now("Africa/Lagos")->toDateTimeString())->formatLocalized("%Y%m%d%H%M%S").'_'.$data['transid']
                    );
                $endpoints = "https://vtpass.com/api/pay";
                $headers =  [
                    "Authorization: Basic ".base64_encode($other_api->vtpass_username.":".$other_api->vtpass_password),
                         'Content-Type: application/json'
               ];
                  
                // Log Vtpass request
                \Log::info('🚀 [Vtpass Bill] Request Details:', [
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
                \Log::info('📦 [Vtpass Bill] Response Details:', [
                    'transid' => $data['transid'],
                    'username' => $data['username'],
                    'response' => $response
                ]);
                  
                  // declare plan status
                  if(!empty($response)){
                    if(isset($response['code'])){
                    if($response['code'] == 000){
                        if((isset($response['purchased_code'])) && !empty($response['purchased_code'])){
                            DB::table('bill')->where(['username' => $sendRequest->username, 'transid' => $sendRequest->transid])->update(['token' => $response['purchased_code']]);
                                       }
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
}
