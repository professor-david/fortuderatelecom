<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Bus\DispatchesJobs;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class Controller extends BaseController
{
    use AuthorizesRequests, DispatchesJobs, ValidatesRequests;

    public function core()
    {
        $sets = DB::table('settings');
        if ($sets->count() == 1) {
            return $sets->first();
        } else {
            return null;
        }
    }

    public function adex_key()
    {
        $sets = DB::table('adex_key');
        if ($sets->count() == 1) {
            return $sets->first();
        } else {
            return null;
        }
    }

    public function general()
    {
        $sets = DB::table('general');
        if ($sets->count() == 1) {
            return $sets->first();
        } else {
            return null;
        }
    }

    public function feature()
    {
        return DB::table('feature')->get();
    }

    public function updateData($data, $tablename, $tableid)
    {
        return DB::table($tablename)
            ->where($tableid)
            ->update($data);
    }

    public function generatetoken($req)
    {
        if (DB::table('user')->where('id', $req)->count() == 1) {
            $characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            $pin = mt_rand(1000000, 9999999)
                . mt_rand(1000000, 9999999)
                . $characters[rand(0, strlen($characters) - 1)];
            $secure_key = str_shuffle($pin);
            DB::table('user')->where('id', $req)->update(['adex_key' => $secure_key]);
            return $secure_key;
        } else {
            return null;
        }
    }

    public function generateapptoken($key)
    {
        if (DB::table('user')->where('id', $key)->count() == 1) {
            $characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            $pin = mt_rand(1000000, 9999999)
                . mt_rand(1000000, 9999999)
                . $characters[rand(0, strlen($characters) - 1)];
            $secure_key = str_shuffle($pin);
            DB::table('user')->where('id', $key)->update(['app_key' => $secure_key]);
            return $secure_key;
        } else {
            return null;
        }
    }

    public function verifyapptoken($key)
    {
        if (DB::table('user')->where('app_key', $key)->count() == 1) {
            $user = DB::table('user')->where('app_key', $key)->first();
            return $user->id;
        } else {
            return null;
        }
    }

    public function verifytoken($request)
    {
        if (DB::table('user')->where('adex_key', $request)->count() == 1) {
            $user = DB::table('user')->where('adex_key', $request)->first();
            return $user->id;
        } else {
            return null;
        }
    }

    public function generate_ref($title)
    {
        $code = random_int(100000, 999999);
        $me = random_int(1000, 9999);
        $app_name = env('APP_NAME');
        $ref = "|$app_name|$title|$code|mavislab-dev-$me";
        return $ref;
    }

    public function purchase_ref($d)
    {
        return uniqid($d) . bin2hex(random_bytes(4));
    }

    public function insert_stock($username)
    {
        $check_first = DB::table('wallet_funding')->where('username', $username);
        if ($check_first->count() == 0) {
            $values = array('username' => $username);
            DB::table('wallet_funding')->insert($values);
        }
    }

    public function inserting_data($table, $data)
    {
        return DB::table($table)->insert($data);
    }

    public function system_date()
    {
        return Carbon::now('Africa/Lagos')->toDateTimeString();
    }

    private function getKycEncryptionKey()
    {
        return env('ADEX_APP_KEY') . 'mavislab';
    }

    public function encryptKycData($data)
    {
        if (empty($data)) {
            return null;
        }
        $key = $this->getKycEncryptionKey();

        return base64_encode(openssl_encrypt($data, 'AES-256-CBC', $key, 0, substr(hash('sha256', $key), 0, 16)));
    }

    public function decryptKycData($encryptedData)
    {
        if (empty($encryptedData)) {
            return null;
        }
        $key = $this->getKycEncryptionKey();

        return openssl_decrypt(base64_decode($encryptedData), 'AES-256-CBC', $key, 0, substr(hash('sha256', $key), 0, 16));
    }



    public function payvessel_account($username, $given_bvn = null, $given_nin = null)
    {
        $check_first = DB::table('user')->where('username', $username);
        if ($check_first->count() != 1) {
            return;
        }

        $get_user = $check_first->first();
        $setting = $this->core();
        $adex_key = $this->adex_key();

        if (!$setting || (int) ($setting->payvessel ?? 0) !== 1) {
            Log::info('[Payvessel] Disabled in settings, skipping', ['username' => $username]);
            return;
        }

        if (
            empty($adex_key->payvessel_api_key) ||
            empty($adex_key->payvessel_api_secret) ||
            empty($adex_key->payvessel_business_id)
        ) {
            return;
        }

        $needs9psb = empty($get_user->payvessel_9psb) && (int) ($setting->payvessel_9psb ?? 1) === 1;
        $needsPalmpay = empty($get_user->payvessel_palmpay) && (int) ($setting->payvessel_palmpay ?? 1) === 1;

        if (!$needs9psb && !$needsPalmpay) {
            Log::info('[Payvessel] Accounts already exist, skipping', ['username' => $username]);
            return;
        }

        $bankCodes = [];
        if ($needsPalmpay) {
            $bankCodes[] = '999991';
        }
        if ($needs9psb) {
            $bankCodes[] = '120001';
        }

        $bvn = null;
        $nin = null;
        if (!empty($given_bvn) || !empty($given_nin)) {
            $bvn = $given_bvn;
            $nin = $given_nin;
        } else {
            $userKyc = DB::table('userkyc')
                ->where('username', $username)
                ->where('kyc_status', 1)
                ->first();
            if ($userKyc) {
                if (!empty($userKyc->encrypted_bvn)) {
                    $bvn = $this->decryptKycData($userKyc->encrypted_bvn);
                }
                if (!empty($userKyc->encrypted_nin)) {
                    $nin = $this->decryptKycData($userKyc->encrypted_nin);
                }
            }
        }

        // PalmPay STATIC requires BVN/NIN. Without KYC, only create 9PSB.
        if ($needsPalmpay && empty($bvn) && empty($nin)) {
            $bankCodes = array_values(array_filter($bankCodes, fn ($code) => $code !== '999991'));
            Log::info('[Payvessel] Skipping PalmPay — BVN/NIN required for STATIC', [
                'username' => $username,
            ]);
        }

        if (empty($bankCodes)) {
            return;
        }

        $payload = [
            'email' => $get_user->email,
            'name' => $get_user->name ?: $get_user->username,
            'phoneNumber' => $get_user->phone,
            'bankcode' => $bankCodes,
            'account_type' => 'STATIC',
            'businessid' => $adex_key->payvessel_business_id,
        ];
        if (!empty($bvn)) {
            $payload['bvn'] = $bvn;
        }
        if (!empty($nin)) {
            $payload['nin'] = $nin;
        }

        $baseUrl = rtrim(env('PAYVESSEL_API_BASE', 'https://api.payvessel.com'), '/');
        $url = $baseUrl . '/pms/api/external/request/customerReservedAccount/';

        Log::info('[Payvessel] Request', [
            'username' => $username,
            'url' => $url,
            'bankcode' => $bankCodes,
            'has_bvn' => !empty($bvn),
            'has_nin' => !empty($nin),
        ]);

        $curl = curl_init();
        curl_setopt_array($curl, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 45,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'POST',
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => [
                'api-key: ' . $adex_key->payvessel_api_key,
                'api-secret: ' . $adex_key->payvessel_api_secret,
                'Content-Type: application/json',
            ],
        ]);

        $response = curl_exec($curl);
        $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        $curlError = curl_error($curl);
        curl_close($curl);
        $value = json_decode($response, true);

        Log::info('[Payvessel] Response', [
            'username' => $username,
            'http_code' => $httpCode,
            'curl_error' => $curlError,
            'response' => $value,
        ]);

        if (!isset($value['status']) || $value['status'] !== true) {
            Log::warning('[Payvessel] Create failed', ['username' => $username, 'response' => $value]);
            return;
        }

        $banks = $value['banks'] ?? [];
        if (isset($banks['accountNumber']) || isset($banks['bankCode']) || isset($banks['bankName'])) {
            $banks = [$banks];
        }
        if (!is_array($banks)) {
            return;
        }

        $data_update = [];
        foreach ($banks as $account) {
            if (!is_array($account)) {
                continue;
            }
            $accountNumber = $account['accountNumber'] ?? null;
            if (empty($accountNumber)) {
                continue;
            }

            $bankCode = (string) ($account['bankCode'] ?? '');
            $bankName = strtolower((string) ($account['bankName'] ?? ''));

            if (
                $bankCode === '999991' ||
                str_contains($bankName, 'palmpay')
            ) {
                $data_update['payvessel_palmpay'] = $accountNumber;
            } elseif (
                $bankCode === '120001' ||
                str_contains($bankName, '9payment') ||
                str_contains($bankName, '9psb')
            ) {
                $data_update['payvessel_9psb'] = $accountNumber;
            }
        }

        if (!empty($data_update)) {
            $data_update['payvessel_active'] = 'ACTIVE';
            $data_update['autofund'] = 'ACTIVE';
            $this->updateData($data_update, 'user', ['username' => $get_user->username]);
            Log::info('[Payvessel] Accounts saved', [
                'username' => $username,
                'accounts' => $data_update,
            ]);
        }
    }


    public function virjupay_account($username, $given_bvn = null, $given_nin = null)
    {
        $user = DB::table('user')->where('username', $username)->first();
        if (! $user) {
            return false;
        }

        $adex_key = $this->adex_key();
        $setting = $this->core();
        if (! isset($setting->virjupay) || $setting->virjupay != 1) {
            return false;
        }

        if (empty($adex_key->virjupay_api_key) || empty($adex_key->virjupay_api_secret) || empty($adex_key->virjupay_business_id)) {
            Log::error('[VirjuPay] Missing credentials', ['username' => $username]);

            return false;
        }

        if (! empty($user->virjupay_dotmfb)) {
            return true;
        }

        $age = random_int(18, 69);
        $payload = [
            'email' => $user->email,
            'name' => strtoupper($user->name),
            'phoneNumber' => $user->phone,
            'bankCode' => ['000283'],
            'account_type' => 'STATIC',
            'businessId' => $adex_key->virjupay_business_id,
            'dateOfBirth' => sprintf('%04d-%02d-%02d', (int) date('Y') - $age, random_int(1, 12), random_int(1, 28)),
            'gender' => 'MALE',
        ];

        // send the BVN or NIN when we have one, typed id first then the saved KYC
        $bvn = $given_bvn;
        $nin = $given_nin;
        if (empty($bvn) && empty($nin)) {
            $user_kyc = DB::table('userkyc')->where(['username' => $username, 'kyc_status' => 1])->first();
            if ($user_kyc) {
                if (! empty($user_kyc->encrypted_bvn)) {
                    $bvn = $this->decryptKycData($user_kyc->encrypted_bvn);
                }
                if (! empty($user_kyc->encrypted_nin)) {
                    $nin = $this->decryptKycData($user_kyc->encrypted_nin);
                }
            }
        }
        if (! empty($bvn)) {
            $payload['idType'] = 'bvn';
            $payload['idNumber'] = $bvn;
        } elseif (! empty($nin)) {
            $payload['idType'] = 'nin';
            $payload['idNumber'] = $nin;
        }

        Log::info('[VirjuPay] Request', [
            'username' => $username,
            'email' => $payload['email'],
            'businessId' => $payload['businessId'],
            'idType' => $payload['idType'] ?? null,
        ]);

        try {
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://virjupay.com/api/v1/virtual-accounts/dedicated');
            curl_setopt($ch, CURLOPT_POST, 1);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'api-key: '.$adex_key->virjupay_api_key,
                'api-secret: '.$adex_key->virjupay_api_secret,
            ]);
            curl_setopt($ch, CURLOPT_TIMEOUT, 30);
            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $curlError = curl_error($ch);
            curl_close($ch);

            if ($curlError) {
                Log::error('[VirjuPay] CURL error', ['username' => $username, 'error' => $curlError]);

                return false;
            }

            $result = json_decode($response, true);
            Log::info('[VirjuPay] Response', [
                'username' => $username,
                'http_code' => $httpCode,
                'status' => $result['status'] ?? null,
                'message' => $result['message'] ?? null,
            ]);

            if (! (($httpCode === 200 || $httpCode === 201) && isset($result['status']) && $result['status'] === 'success')) {
                Log::error('[VirjuPay] Account creation failed', [
                    'username' => $username,
                    'http_code' => $httpCode,
                    'message' => $result['message'] ?? null,
                ]);

                return false;
            }

            $accountNumber = null;
            if (isset($result['bankAccounts']) && is_array($result['bankAccounts'])) {
                foreach ($result['bankAccounts'] as $account) {
                    if (($account['bankCode'] ?? null) === '000283' && ! empty($account['accountNumber'])) {
                        $accountNumber = $account['accountNumber'];
                        break;
                    }
                }
            }

            if (empty($accountNumber)) {
                Log::error('[VirjuPay] No account number returned', ['username' => $username]);

                return false;
            }

            DB::table('user')->where('username', $username)->update([
                'virjupay_dotmfb' => $accountNumber,
                'autofund' => 'ACTIVE',
            ]);

            Log::info('[VirjuPay] Account created', ['username' => $username]);

            return true;
        } catch (\Exception $e) {
            Log::error('[VirjuPay] Exception', [
                'username' => $username,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }
}
