<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DataPlanApiRoutingService
{
    public const MAX_FAILOVERS_PER_PLAN = 3;

    private static $failover_has_enabled = null;

    private static $failover_has_priority = null;

    public function getApiProvider($network, $plan_id, $plan_type, $plan_size = null, $default_vending = null)
    {
        $network = strtoupper(trim((string) $network));
        $plan_type = ! empty($plan_type) ? strtoupper(trim((string) $plan_type)) : null;
        $plan_size = ! empty($plan_size) ? strtoupper(trim((string) $plan_size)) : null;

        // 1. Exact plan match (plan_id + plan_type, or plan_id with NULL plan_type)
        $exact_match = null;
        if (! empty($plan_type)) {
            $exact_match = DB::table('data_plan_api_routing')
                ->where('network', $network)
                ->where('plan_id', $plan_id)
                ->where('plan_type', $plan_type)
                ->where('status', 1)
                ->orderBy('priority')
                ->orderBy('id')
                ->first();
        }
        if (! $exact_match) {
            $exact_match = DB::table('data_plan_api_routing')
                ->where('network', $network)
                ->where('plan_id', $plan_id)
                ->whereNull('plan_type')
                ->where('status', 1)
                ->orderBy('priority')
                ->orderBy('id')
                ->first();
        }

        if ($exact_match) {
            return $exact_match->api_provider;
        } else {
            // 2. Network + plan_type + plan_size match
            if ($plan_size && $plan_type) {
                $size_match = DB::table('data_plan_api_routing')
                    ->where('network', $network)
                    ->whereNull('plan_id')
                    ->where('plan_type', $plan_type)
                    ->where('plan_size', $plan_size)
                    ->where('status', 1)
                    ->orderBy('priority')
                    ->orderBy('id')
                    ->first();
            } else {
                $size_match = null;
            }

            if ($size_match) {
                return $size_match->api_provider;
            } else {
                // 3. Network + plan_type match
                if ($plan_type) {
                    $type_match = DB::table('data_plan_api_routing')
                        ->where('network', $network)
                        ->whereNull('plan_id')
                        ->where('plan_type', $plan_type)
                        ->whereNull('plan_size')
                        ->where('status', 1)
                        ->orderBy('priority')
                        ->orderBy('id')
                        ->first();
                } else {
                    $type_match = null;
                }

                if ($type_match) {
                    return $type_match->api_provider;
                } else {
                    // 4. Network-wide routing match
                    $network_match = DB::table('data_plan_api_routing')
                        ->where('network', $network)
                        ->whereNull('plan_id')
                        ->whereNull('plan_type')
                        ->whereNull('plan_size')
                        ->where('status', 1)
                        ->orderBy('priority')
                        ->orderBy('id')
                        ->first();

                    if ($network_match) {
                        return $network_match->api_provider;
                    } else {
                        // 5. No data_plan_api_routing rule matched -> fall back to default data_sel
                        if ($default_vending) {
                            $data_sel = DB::table('data_sel')->first();
                            if ($data_sel && isset($data_sel->$default_vending) && ! empty($data_sel->$default_vending)) {
                                return $data_sel->$default_vending;
                            } else {
                                return null;
                            }
                        } else {
                            return null;
                        }
                    }
                }
            }
        }
    }

    public function getAllApiProviders($network, $plan_id, $plan_type, $plan_size = null, $default_vending = null)
    {
        $network = strtoupper(trim((string) $network));
        $plan_type = ! empty($plan_type) ? strtoupper(trim((string) $plan_type)) : '';
        $providers = [];

        // Primary = data_plan_api_routing if set for this plan/type/network, otherwise default data_sel
        $primary = $this->getApiProvider($network, $plan_id, $plan_type, $plan_size, $default_vending);
        if (! empty($primary)) {
            $providers[] = $primary;
        }

        // Append configured failover provider(s), if any exist for this plan
        if (self::$failover_has_enabled === null) {
            self::$failover_has_enabled = Schema::hasColumn('data_failover', 'enabled');
        }
        if (self::$failover_has_priority === null) {
            self::$failover_has_priority = Schema::hasColumn('data_failover', 'priority');
        }

        $failover_check = DB::table('data_failover')
            ->where('network', $network)
            ->where('plan_id', $plan_id)
            ->where('plan_type', $plan_type);

        if (self::$failover_has_enabled) {
            $failover_check->where('enabled', 1);
        } else {
            $failover_check->where('status', 1);
        }

        if (self::$failover_has_priority) {
            $failover_check->orderBy('priority');
        }

        $failover_rows = $failover_check
            ->orderBy('id')
            ->limit(self::MAX_FAILOVERS_PER_PLAN)
            ->get();

        if ($failover_rows->count() > 0) {
            foreach ($failover_rows as $failover_row) {
                if (! empty($failover_row->api_provider)) {
                    if (! in_array($failover_row->api_provider, $providers, true)) {
                        $providers[] = $failover_row->api_provider;
                    }
                }
            }
        }

        return $providers;
    }

    public function extractPlanSize($plan_name)
    {
        if (empty($plan_name)) {
            return null;
        }

        if (preg_match('/(\d+(?:\.\d+)?)\s*(GB|MB|TB)/i', $plan_name, $matches)) {
            return strtoupper($matches[1].$matches[2]);
        }

        return null;
    }
}
