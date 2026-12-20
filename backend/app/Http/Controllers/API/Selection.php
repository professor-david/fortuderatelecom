<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\DataPlanApiRoutingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;

class Selection extends Controller
{
    public function DataSel(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('data_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('data', 1)->get();

                    return response()->json([
                        'mtn_sme' => $sel->mtn_sme,
                        'airtel_sme' => $sel->airtel_sme,
                        'glo_sme' => $sel->glo_sme,
                        'mobile_sme' => $sel->mobile_sme,
                        'mtn_cg' => $sel->mtn_cg,
                        'airtel_cg' => $sel->airtel_cg,
                        'glo_cg' => $sel->glo_cg,
                        'mobile_cg' => $sel->mobile_cg,
                        'mtn_g' => $sel->mtn_g,
                        'airtel_g' => $sel->airtel_g,
                        'glo_g' => $sel->glo_g,
                        'mobile_g' => $sel->mobile_g,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function AirtimeSel(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('airtime_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('airtime', 1)->get();

                    return response()->json([
                        'airtime' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function CableSel(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('cable_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('cable', 1)->get();

                    return response()->json([
                        'cable' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function BulksmsSel(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('bulksms_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('bulksms', 1)->get();

                    return response()->json([
                        'bulksms' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function BillSel(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('bill_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('bill', 1)->get();

                    return response()->json([
                        'bill' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function ResultSel(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('exam_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('result', 1)->get();

                    return response()->json([
                        'exam' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function DataCard(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('data_card_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('data_card', 1)->get();

                    return response()->json([
                        'data_card' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function RechargeCard(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $sel = DB::table('recharge_card_sel')->first();
                    $select_adex = DB::table('sel')->select('name', 'key')->where('recharge_card', 1)->get();

                    return response()->json([
                        'recharge_card' => $sel,
                        'adex_code' => $select_adex,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    // Get all data plan API routing rules
    public function DataPlanApiRouting(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $routingRules = DB::table('data_plan_api_routing')
                        ->where(function ($query) {
                            $query->whereNull('plan_id')
                                ->orWhereExists(function ($sub) {
                                    $sub->select(DB::raw(1))
                                        ->from('data_plan')
                                        ->whereColumn('data_plan.plan_id', 'data_plan_api_routing.plan_id');
                                });
                        })
                        ->orderBy('network')
                        ->orderBy('priority')
                        ->get();

                    return response()->json([
                        'status' => 'success',
                        'data' => $routingRules,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }

    public function CreateDataPlanApiRouting(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $validator = Validator::make($request->all(), [
                        'network' => 'required|string|max:50',
                        'plan_id' => 'nullable|integer',
                        'plan_type' => 'nullable|string|max:50',
                        'plan_size' => 'nullable|string|max:50',
                        'api_provider' => 'required|string|max:50',
                        'priority' => 'nullable|integer|min:1|max:1000',
                        'status' => 'nullable|boolean',
                    ]);

                    if ($validator->fails()) {
                        return response()->json([
                            'status' => 'fail',
                            'message' => $validator->errors()->first(),
                        ])->setStatusCode(400);
                    } else {
                        $data = [
                            'network' => strtoupper($request->network),
                            'plan_id' => $request->plan_id,
                            'plan_type' => ! empty($request->plan_type) ? strtoupper($request->plan_type) : null,
                            'plan_size' => ! empty($request->plan_size) ? strtoupper($request->plan_size) : null,
                            'api_provider' => $request->api_provider,
                            'priority' => $request->priority ?? 100,
                            'status' => $request->status ?? 1,
                        ];

                        if ($request->routing_id) {
                            DB::table('data_plan_api_routing')
                                ->where('id', $request->routing_id)
                                ->update($data);

                            return response()->json([
                                'status' => 'success',
                                'message' => 'Routing rule updated successfully',
                            ]);
                        } else {
                            $id = DB::table('data_plan_api_routing')->insertGetId($data);

                            return response()->json([
                                'status' => 'success',
                                'message' => 'Routing rule created successfully',
                                'id' => $id,
                            ]);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    /**
     * Get data plans by network for routing management
     */
    public function GetDataPlansByNetwork(Request $request, $network)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $plans = DB::table('data_plan')
                        ->where('network', $network)
                        ->where('plan_status', 1)
                        ->select('plan_id', 'plan_name', 'plan_size', 'plan_type', 'plan_day', 'smart')
                        ->orderBy('plan_name')
                        ->get();

                    return response()->json([
                        'status' => 'success',
                        'data' => $plans,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }

    /**
     * Delete data plan API routing rule
     */
    public function DeleteDataPlanApiRouting(Request $request, $routingId)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $deleted = DB::table('data_plan_api_routing')
                        ->where('id', $routingId)
                        ->delete();

                    if ($deleted) {
                        return response()->json([
                            'status' => 'success',
                            'message' => 'Routing rule deleted successfully',
                        ]);
                    } else {
                        return response()->json([
                            'status' => 'fail',
                            'message' => 'Routing rule not found',
                        ])->setStatusCode(404);
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }

    public function DataFailover(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $collate = 'utf8mb4_unicode_ci';
                    $rows = DB::table('data_failover')
                        ->join('data_plan', function ($join) use ($collate) {
                            $join
                                ->whereRaw(
                                    "(LOWER(TRIM(data_plan.network)) COLLATE {$collate}) = (LOWER(TRIM(data_failover.network)) COLLATE {$collate})"
                                )
                                ->on('data_plan.plan_id', '=', 'data_failover.plan_id')
                                ->whereRaw(
                                    "(LOWER(TRIM(data_plan.plan_type)) COLLATE {$collate}) = (LOWER(TRIM(data_failover.plan_type)) COLLATE {$collate})"
                                );
                        })
                        ->select(
                            'data_failover.*',
                            'data_plan.plan_name',
                            'data_plan.plan_size'
                        )
                        ->orderBy('data_failover.network')
                        ->orderBy('data_failover.plan_id');

                    if (Schema::hasColumn('data_failover', 'priority')) {
                        $rows = $rows->orderBy('data_failover.priority');
                    }

                    $rows = $rows->orderBy('data_failover.id')->get();

                    return response()->json([
                        'status' => 'success',
                        'data' => $rows,
                    ]);
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function CreateDataFailover(Request $request)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $validator = Validator::make($request->all(), [
                        'network' => 'required|string|max:50',
                        'plan_id' => 'required|integer',
                        'plan_type' => 'required|string|max:50',
                        'api_provider' => 'required|string|max:50',
                        'priority' => 'nullable|integer|min:1|max:1000',
                        'enabled' => 'nullable|boolean',
                        'status' => 'nullable|boolean',
                    ]);

                    if ($validator->fails()) {
                        return response()->json([
                            'status' => 'fail',
                            'message' => $validator->errors()->first(),
                        ])->setStatusCode(400);
                    } else {
                        $enabled = $request->has('enabled') ? (bool) $request->enabled : true;
                        $has_priority_col = Schema::hasColumn('data_failover', 'priority');

                        $data = [
                            'network' => strtoupper($request->network),
                            'plan_id' => (int) $request->plan_id,
                            'plan_type' => strtoupper($request->plan_type),
                            'api_provider' => $request->api_provider,
                            'status' => $request->status ?? 1,
                        ];

                        if (Schema::hasColumn('data_failover', 'enabled')) {
                            $data['enabled'] = $enabled;
                        }

                        if ($has_priority_col) {
                            $data['priority'] = (int) ($request->priority ?? 100);
                        }

                        if ($request->failover_id) {
                            $data['updated_at'] = now();

                            $dup = DB::table('data_failover')
                                ->where('network', $data['network'])
                                ->where('plan_id', $data['plan_id'])
                                ->where('plan_type', $data['plan_type'])
                                ->where('api_provider', $data['api_provider'])
                                ->where('id', '!=', $request->failover_id)
                                ->first();
                            if ($dup) {
                                return response()->json([
                                    'status' => 'fail',
                                    'message' => 'Another failover rule for this plan already uses '.$data['api_provider'].'.',
                                ])->setStatusCode(422);
                            } else {
                                DB::table('data_failover')
                                    ->where('id', $request->failover_id)
                                    ->update($data);

                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'Failover rule updated successfully',
                                ]);
                            }
                        } else {
                            $max_failovers = DataPlanApiRoutingService::MAX_FAILOVERS_PER_PLAN;
                            $existing_failover = DB::table('data_failover')
                                ->where('network', $data['network'])
                                ->where('plan_id', $data['plan_id'])
                                ->where('plan_type', $data['plan_type']);
                            if ($existing_failover->count() >= $max_failovers) {
                                return response()->json([
                                    'status' => 'fail',
                                    'message' => 'This plan already has the maximum of '.$max_failovers.' failover providers. Remove one before adding another.',
                                ])->setStatusCode(422);
                            } else {
                                $dup = DB::table('data_failover')
                                    ->where('network', $data['network'])
                                    ->where('plan_id', $data['plan_id'])
                                    ->where('plan_type', $data['plan_type'])
                                    ->where('api_provider', $data['api_provider'])
                                    ->first();
                                if ($dup) {
                                    return response()->json([
                                        'status' => 'fail',
                                        'message' => 'This plan already has a failover rule for '.$data['api_provider'].'. Change provider or priority.',
                                    ])->setStatusCode(422);
                                } else {
                                    $id = DB::table('data_failover')->insertGetId(array_merge($data, [
                                        'created_at' => now(),
                                        'updated_at' => now(),
                                    ]));

                                    return response()->json([
                                        'status' => 'success',
                                        'message' => 'Failover rule created successfully',
                                        'id' => $id,
                                    ]);
                                }
                            }
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return redirect(env('ERROR_500'));

                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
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

    public function DeleteDataFailover(Request $request, $failoverId)
    {
        $explode_url = explode(',', env('ADEX_APP_KEY'));
        if (in_array($request->headers->get('origin'), $explode_url)) {
            if (! empty($request->id)) {
                $check_user = DB::table('user')->where(['status' => 1, 'id' => $this->verifytoken($request->id)])->where(function ($query) {
                    $query->where('type', 'ADMIN');
                });
                if ($check_user->count() > 0) {
                    $deleted = DB::table('data_failover')
                        ->where('id', $failoverId)
                        ->delete();

                    if ($deleted) {
                        return response()->json([
                            'status' => 'success',
                            'message' => 'Failover rule deleted successfully',
                        ]);
                    } else {
                        return response()->json([
                            'status' => 'fail',
                            'message' => 'Failover rule not found',
                        ])->setStatusCode(404);
                    }
                } else {
                    return response()->json([
                        'status' => 403,
                        'message' => 'Not Authorised',
                    ])->setStatusCode(403);
                }
            } else {
                return response()->json([
                    'status' => 403,
                    'message' => 'Unable to Authenticate System',
                ])->setStatusCode(403);
            }
        } else {
            return response()->json([
                'status' => 403,
                'message' => 'Unable to Authenticate System',
            ])->setStatusCode(403);
        }
    }
}
