<?php

namespace App\Http\Controllers\Purchase;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;



class  IUCvad extends Controller
{
    public function IUC(Request $request)
    {
        if ((isset($request->iuc)) and (!empty($request->iuc))) {
            if ((isset($request->cable)) and (!empty($request->cable))) {
                if (DB::table('cable_id')->where('plan_id', $request->cable)->count() == 1) {
                    $cable = DB::table('cable_id')->where('plan_id', $request->cable)->first();
                    $cable_sel = DB::table('cable_sel')->first();
                    $adm = new IUCsend();
                    $cable_name = strtolower($cable->cable_name);
                    $check_now = $cable_sel->$cable_name;
                    $sending_data = [
                        'iuc' => $request->iuc,
                        'cable' => $request->cable
                    ];
                    $response = $adm->$check_now($sending_data);

                    // Log the response from IUCsend
                    \Log::info('📦 [IUCvad] Response from IUCsend', [
                        'response' => $response
                    ]);

                    if (!empty($response)) {
                        // Check if response is an array (new format) or string (old format)
                        if (is_array($response)) {
                            // New format: API response array
                            if (isset($response['invalid'])) {
                                if ($response['invalid'] === false && !empty($response['name'])) {
                                    // Valid IUC
                                    return response()->json([
                                        'status' => 'success',
                                        'name' => $response['name']
                                    ]);
                                } else {
                                    // Invalid IUC
                                    return response()->json([
                                        'status' => 'fail',
                                        'message' => 'Invalid IUC NUMBER',
                                        'invalid' => true
                                    ]);
                                }
                            }
                        } else {
                            // Old format: just the customer name string
                            return response()->json([
                                'status' => 'success',
                                'name' => $response
                            ]);
                        }
                    }

                    // No response or connection error
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'Unable to validate IUC. Please try again.'
                    ])->setStatusCode(500);
                } else {
                    return response()->json([
                        'status' => 'fail',
                        'message' => 'inavlid cable id'
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 'fail',
                    'message' => 'cable id required'
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 'fail',
                'message' => 'iuc number required'
            ])->setStatusCode(403);
        }
    }
}
