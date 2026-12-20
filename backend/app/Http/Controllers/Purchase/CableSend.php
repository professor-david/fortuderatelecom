<?php
namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class  CableSend extends Controller {
    public static function Adex1($data){
  if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
    $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
    $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
    $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
    $api_website = DB::table('web_api')->first();
    $adex_api = DB::table('adex_api')->first();
    $accessToken = base64_encode($adex_api->adex1_username.":".$adex_api->adex1_password);
    $paypload = array(
         'cable' => $cable_id->plan_id,
         'iuc' => $sendRequest->iuc,
         'cable_plan' => $cable_plan->adex1,
         'bypass' => true,
         'request-id' => $data['transid']);

    $admin_details = [
        'website_url' => $api_website->adex_website1,
        'endpoint' => $api_website->adex_website1."/api/cable/",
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
        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
          $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
          $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
          $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
          $api_website = DB::table('web_api')->first();
          $adex_api = DB::table('adex_api')->first();
          $accessToken = base64_encode($adex_api->adex2_username.":".$adex_api->adex2_password);
          $paypload = array(
               'cable' => $cable_id->plan_id,
               'iuc' => $sendRequest->iuc,
               'cable_plan' => $cable_plan->adex2,
               'bypass' => true,
               'request-id' => $data['transid']);

          $admin_details = [
              'website_url' => $api_website->adex_website2,
              'endpoint' => $api_website->adex_website2."/api/cable/",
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
          public static function Adex3($data){
            if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
              $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
              $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
              $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
              $api_website = DB::table('web_api')->first();
              $adex_api = DB::table('adex_api')->first();
              $accessToken = base64_encode($adex_api->adex3_username.":".$adex_api->adex3_password);
              $paypload = array(
                   'cable' => $cable_id->plan_id,
                   'iuc' => $sendRequest->iuc,
                   'cable_plan' => $cable_plan->adex3,
                   'bypass' => true,
                   'request-id' => $data['transid']);

              $admin_details = [
                  'website_url' => $api_website->adex_website3,
                  'endpoint' => $api_website->adex_website3."/api/cable/",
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

              public static function Adex4($data){
                if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                  $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                  $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                  $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                  $api_website = DB::table('web_api')->first();
                  $adex_api = DB::table('adex_api')->first();
                  $accessToken = base64_encode($adex_api->adex4_username.":".$adex_api->adex4_password);
                  $paypload = array(
                       'cable' => $cable_id->plan_id,
                       'iuc' => $sendRequest->iuc,
                       'cable_plan' => $cable_plan->adex4,
                       'bypass' => true,
                       'request-id' => $data['transid']);

                  $admin_details = [
                      'website_url' => $api_website->adex_website4,
                      'endpoint' => $api_website->adex_website4."/api/cable/",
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

                  public static function Adex5($data){
                    if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                      $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                      $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                      $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                      $api_website = DB::table('web_api')->first();
                      $adex_api = DB::table('adex_api')->first();
                      $accessToken = base64_encode($adex_api->adex5_username.":".$adex_api->adex5_password);
                      $paypload = array(
                           'cable' => $cable_id->plan_id,
                           'iuc' => $sendRequest->iuc,
                           'cable_plan' => $cable_plan->adex5,
                           'bypass' => true,
                           'request-id' => $data['transid']);

                      $admin_details = [
                          'website_url' => $api_website->adex_website5,
                          'endpoint' => $api_website->adex_website5."/api/cable/",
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

                      public static function Vtpass($data){
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where(['plan_id' => $data['plan_id']])->first();
                            $other_api = DB::table('other_api')->first();
                            $system = DB::table('general')->first();
                            if($sendRequest->cable_name == 'STARTIME'){
                                $cable_name = 'startimes';
                            }else{
                            $cable_name = strtolower($sendRequest->cable_name);
                            }
                            $paypload = array(
                                'serviceID' => strtolower($cable_name),
                                 'billersCode' => $sendRequest->iuc,
                                 'variation_code' => $cable_plan->vtpass,
                                 'phone' => $system->app_phone,
                                 'request_id' => Carbon::parse(Carbon::now("Africa/Lagos")->toDateTimeString())->formatLocalized("%Y%m%d%H%M%S").'_'.$data['transid']
                                );
                            $endpoints = "https://vtpass.com/api/pay";
                            $headers =  [
                                "Authorization: Basic ".base64_encode($other_api->vtpass_username.":".$other_api->vtpass_password),
                                     'Content-Type: application/json'
                           ];
                              
                            // Log Vtpass request
                            \Log::info('🚀 [Vtpass Cable] Request Details:', [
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
                            \Log::info('📦 [Vtpass Cable] Response Details:', [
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


                    // msorg1 api
                    public static function Msorg1($data){
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                            $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                            $api_website = DB::table('web_api')->first();
                            $msorg_api = DB::table('msorg_api')->first();

                            // MSORG1 API payload
                            $payload = array(
                                'cablename' => $cable_id->msorg1_id, // Cable provider ID for MSORG1
                                'cableplan' => $cable_plan->msorg1, // Cable plan ID for MSORG1
                                'smart_card_number' => $sendRequest->iuc
                            );

                            $admin_details = [
                                'website_url' => $api_website->msorg_website1,
                                'endpoint' => $api_website->msorg_website1."/api/cablesub/",
                                'api_key' => $msorg_api->msorg1
                            ];

                            $response = ApiSending::MSORG1Api($admin_details, $payload);

                            if(!empty($response)){
                                if($response['Status'] == 'successful'){
                                    $plan_status = 'success';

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
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                            $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                            $api_website = DB::table('web_api')->first();
                            $msorg_api = DB::table('msorg_api')->first();

                            // MSORG2 API payload
                            $payload = array(
                                'cablename' => isset($cable_id->msorg2_id) ? $cable_id->msorg2_id : $cable_id->msorg1_id, // Cable provider ID for MSORG2, fallback to msorg1_id
                                'cableplan' => $cable_plan->msorg2, // Cable plan ID for MSORG2
                                'smart_card_number' => $sendRequest->iuc
                            );

                            $admin_details = [
                                'endpoint' => $api_website->msorg_website2."/api/cablesub/",
                                'token' => $msorg_api->msorg2
                            ];

                            $response = ApiSending::MSORGAPI($admin_details, $payload);

                            if(!empty($response)){
                                if(isset($response['Status'])){
                                    if($response['Status'] == 'successful'){
                                        $plan_status = 'success';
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
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                            $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                            $api_website = DB::table('web_api')->first();
                            $msorg_api = DB::table('msorg_api')->first();

                            // MSORG3 API payload
                            $payload = array(
                                'cablename' => isset($cable_id->msorg3_id) ? $cable_id->msorg3_id : $cable_id->msorg1_id, // Cable provider ID for MSORG3, fallback to msorg1_id
                                'cableplan' => $cable_plan->msorg3, // Cable plan ID for MSORG3
                                'smart_card_number' => $sendRequest->iuc
                            );

                            $admin_details = [
                                'endpoint' => $api_website->msorg_website3."/api/cablesub/",
                                'token' => $msorg_api->msorg3
                            ];

                            $response = ApiSending::MSORGAPI($admin_details, $payload);

                            if(!empty($response)){
                                if(isset($response['Status'])){
                                    if($response['Status'] == 'successful'){
                                        $plan_status = 'success';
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
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                            $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                            $api_website = DB::table('web_api')->first();
                            $msorg_api = DB::table('msorg_api')->first();

                            // MSORG4 API payload
                            $payload = array(
                                'cablename' => isset($cable_id->msorg4_id) ? $cable_id->msorg4_id : $cable_id->msorg1_id, // Cable provider ID for MSORG4, fallback to msorg1_id
                                'cableplan' => $cable_plan->msorg4, // Cable plan ID for MSORG4
                                'smart_card_number' => $sendRequest->iuc
                            );

                            $admin_details = [
                                'endpoint' => $api_website->msorg_website4."/api/cablesub/",
                                'token' => $msorg_api->msorg4
                            ];

                            $response = ApiSending::MSORGAPI($admin_details, $payload);

                            if(!empty($response)){
                                if(isset($response['Status'])){
                                    if($response['Status'] == 'successful'){
                                        $plan_status = 'success';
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
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                            $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                            $api_website = DB::table('web_api')->first();
                            $msorg_api = DB::table('msorg_api')->first();

                            // MSORG5 API payload
                            $payload = array(
                                'cablename' => isset($cable_id->msorg5_id) ? $cable_id->msorg5_id : $cable_id->msorg1_id, // Cable provider ID for MSORG5, fallback to msorg1_id
                                'cableplan' => $cable_plan->msorg5, // Cable plan ID for MSORG5
                                'smart_card_number' => $sendRequest->iuc
                            );

                            $admin_details = [
                                'endpoint' => $api_website->msorg_website5."/api/cablesub/",
                                'token' => $msorg_api->msorg5
                            ];

                            $response = ApiSending::MSORGAPI($admin_details, $payload);

                            if(!empty($response)){
                                if(isset($response['Status'])){
                                    if($response['Status'] == 'successful'){
                                        $plan_status = 'success';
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

                    // Ncwallet NG API for Free1
                    public static function Ncwallet($data){
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                            $cable_plan = DB::table('cable_plan')->where('plan_id',$data['plan_id'])->first();
                            $cable_id = DB::table('cable_id')->where(['cable_name' => strtolower($sendRequest->cable_name)])->first();
                            $other_api = DB::table('other_api')->first();

                            // Map cable names to Ncwallet cable IDs
                            // 1: Gotv, 2: Dstv, 3: Startimes, 4: Showmax
                            $cable_name = strtolower($sendRequest->cable_name);
                            if($cable_name == 'gotv'){
                                $ncwallet_cable_id = '1';
                            } else if($cable_name == 'dstv'){
                                $ncwallet_cable_id = '2';
                            } else if($cable_name == 'startimes' || $cable_name == 'startime'){
                                $ncwallet_cable_id = '3';
                            } else if($cable_name == 'showmax'){
                                $ncwallet_cable_id = '4';
                            } else {
                                // Default to DSTV if unknown
                                $ncwallet_cable_id = '2';
                            }

                            // Ncwallet API payload
                            $payload = array(
                                'cable_id' => $ncwallet_cable_id,
                                'cable_number' => $sendRequest->iuc,
                                'cable_plan' => $cable_plan->ncwallet, // 
                                'bypass' => true
                            );

                            $endpoint = 'https://ncwallet.ng/api/cable/';
                            $headers = [
                                'Content-Type: application/json',
                                'Accept: application/json',
                                'Authorization: ' . $other_api->ncwallet // PIN + API Key format: "1234nrnvsgjyrnvndgjg"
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

                            // Log Ncwallet request and response for debugging
                            \Log::info('🏦 [Ncwallet] Cable Request Details:', [
                                'endpoint' => $endpoint,
                                'payload' => $payload,
                                'headers' => $headers,
                                'http_code' => $httpCode,
                                'raw_response' => $resp,
                                'parsed_response' => $response,
                                'transid' => $data['transid'],
                                'username' => $data['username']
                            ]);

                            if(!empty($response)){
                                if(isset($response['status'])){
                                    if($response['status'] == 'success'){
                                        $plan_status = 'success';
                                    } else if($response['status'] == 'fail'){
                                        $plan_status = 'fail';
                                    } else if($response['status'] == 'process'){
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
                        if(DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->count() == 1){
                            $sendRequest = DB::table('cable')->where(['username' => $data['username'], 'transid' => $data['transid']])->first();
                     $message = strtoupper($sendRequest->username).' wants to buy '.$sendRequest->cable_name.' '.$sendRequest->cable_plan.' ₦'.number_format($sendRequest->amount,2).' to '.$sendRequest->iuc.'.  Refreence is '.$sendRequest->transid;
                     $datas = [
                        'mes' => $message,
                        'title' => 'CABLE PURCHASE'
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
