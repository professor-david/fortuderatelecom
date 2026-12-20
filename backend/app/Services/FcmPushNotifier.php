<?php

namespace App\Services;

use Google\Auth\Credentials\ServiceAccountCredentials;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class FcmPushNotifier
{
    public const FCM_SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';

    public static function notifyAll(string $title, string $body, array $data = [], ?string $imageUrl = null): void
    {
        self::notifyAllByTokens($title, $body, $data, $imageUrl);
    }


    public static function broadcastToAllDevices(string $title, string $body, array $data = [], ?string $imageUrl = null): array
    {
        $ctx = self::buildContext();
        if ($ctx === null) {
            return [
                'attempted' => 0,
                'sent' => 0,
                'failed' => 0,
                'unique_tokens' => 0,
            ];
        }

        $dataValue = self::stringifyData($data);
        $imageUrl = self::normalizeImageUrl($imageUrl);
        $attempted = 0;
        $sent = 0;
        $failed = 0;
        $unique = 0;

        DB::table('app_user')
            ->select(['id', 'device_token'])
            ->where('status', 1)
            ->whereNotNull('device_token')
            ->where('device_token', '!=', '')
            ->orderBy('id')
            ->chunkById(500, function ($rows) use ($ctx, $title, $body, $dataValue, $imageUrl, &$attempted, &$sent, &$failed, &$unique) {
                $seen = [];

                foreach ($rows as $row) {
                    $token = (string) ($row->device_token ?? '');
                    if ($token === '' || isset($seen[$token])) {
                        continue;
                    }
                    $seen[$token] = true;
                    $unique++;
                    $attempted++;

                    $ok = self::postFcmMessage(
                        $ctx['client'],
                        $ctx['url'],
                        $ctx['accessToken'],
                        self::tokenNotificationPayload($token, $title, $body, $dataValue, $imageUrl),
                        'broadcast #' . $attempted
                    );

                    if ($ok) {
                        $sent++;
                    } else {
                        $failed++;
                    }
                }
            });

        return [
            'attempted' => $attempted,
            'sent' => $sent,
            'failed' => $failed,
            'unique_tokens' => $unique,
        ];
    }

    public static function notifyAllByTokens(string $title, string $body, array $data = [], ?string $imageUrl = null): void
    {
        self::broadcastToAllDevices($title, $body, $data, $imageUrl);
    }

    public static function notifyTopic(string $topic, string $title, string $body, array $data = [], ?string $imageUrl = null): void
    {
        $ctx = self::buildContext();
        if ($ctx === null) {
            return;
        }

        $dataValue = self::stringifyData($data);
        $imageUrl = self::normalizeImageUrl($imageUrl);

        $payload = [
            'message' => [
                'topic' => $topic,
                'notification' => [
                    'title' => $title,
                    'body' => $body,
                    ...(empty($imageUrl) ? [] : ['image' => $imageUrl]),
                ],
                'data' => $dataValue,
                ...(empty($imageUrl) ? [] : [
                    'apns' => [
                        'fcm_options' => [
                            'image' => $imageUrl,
                        ],
                    ],
                ]),
            ],
        ];

        self::postFcmMessage(
            $ctx['client'],
            $ctx['url'],
            $ctx['accessToken'],
            $payload,
            'topic:' . $topic
        );
    }

    public static function notifyCatalogRefresh(array $extraData = []): void
    {
        $ctx = self::buildContext();
        if ($ctx === null) {
            return;
        }

        $topic = (string) config('services.firebase.default_topic', 'all');
        if ($topic === '') {
            $topic = 'all';
        }

        $data = [
            'action' => 'catalog_refresh',
            'type' => 'catalog_refresh',
        ];
        foreach ($extraData as $k => $v) {
            $data[(string) $k] = (string) $v;
        }

        $payload = [
            'message' => [
                'topic' => $topic,
                'data' => $data,
                'android' => [
                    'priority' => 'high',
                ],
                'apns' => [
                    'headers' => [
                        'apns-priority' => '5',
                        'apns-push-type' => 'background',
                    ],
                    'payload' => [
                        'aps' => [
                            'content-available' => 1,
                        ],
                    ],
                ],
            ],
        ];

        self::postFcmMessage(
            $ctx['client'],
            $ctx['url'],
            $ctx['accessToken'],
            $payload,
            'catalog_refresh topic:' . $topic
        );
    }

    public static function notifyUser(string $username, string $title, string $body, array $data = [], ?string $imageUrl = null): void
    {
        $ctx = self::buildContext();
        if ($ctx === null) {
            return;
        }

        $tokens = DB::table('app_user')
            ->where('username', $username)
            ->where('status', 1)
            ->whereNotNull('device_token')
            ->where('device_token', '!=', '')
            ->pluck('device_token')
            ->unique()
            ->values()
            ->all();

        if ($tokens === []) {
            return;
        }

        $dataValue = self::stringifyData($data);
        $imageUrl = self::normalizeImageUrl($imageUrl);

        foreach ($tokens as $index => $deviceToken) {
            self::postFcmMessage(
                $ctx['client'],
                $ctx['url'],
                $ctx['accessToken'],
                self::tokenNotificationPayload((string) $deviceToken, $title, $body, $dataValue, $imageUrl),
                'user:' . $username . ' #' . $index
            );
        }
    }

   
    public static function buildContext(): ?array
    {
        $projectId = (string) config('services.firebase.project_id', '');
        $credEnv = config('services.firebase.credentials') ?: config('services.firebase.google_application_credentials');
        $credPath = self::resolveCredentialsPath($credEnv ? (string) $credEnv : null);

        if ($projectId === '') {
            Log::debug('FCM: FIREBASE_PROJECT_ID is empty.');

            return null;
        }

        if ($credPath === null) {
            $tried = self::credentialsPathCandidates($credEnv ? (string) $credEnv : null);
            Log::debug(
                'FCM: service account JSON not found. '
                . 'FIREBASE_CREDENTIALS=' . ($credEnv ?: '(empty)') . '. '
                . 'Tried: ' . implode(' | ', $tried)
            );

            return null;
        }

        $json = json_decode((string) file_get_contents($credPath), true);
        if (! is_array($json)) {
            Log::warning('FCM: service account JSON is invalid.');

            return null;
        }

        $accessToken = self::fetchMessagingAccessToken($json);
        if ($accessToken === null) {
            return null;
        }

        return [
            'client' => new Client(['timeout' => 20]),
            'url' => 'https://fcm.googleapis.com/v1/projects/' . rawurlencode($projectId) . '/messages:send',
            'accessToken' => $accessToken,
        ];
    }

    public static function postFcmMessage(Client $client, string $url, string $accessToken, array $payload, string $context): bool
    {
        $bodyJson = json_encode($payload);

        Log::info('FCM request', [
            'context' => $context,
            'url' => $url,
            'body_json' => json_encode(self::redactFcmPayloadForLog($payload), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ]);

        try {
            $response = $client->post($url, [
                'headers' => [
                    'Authorization' => 'Bearer ' . $accessToken,
                    'Content-Type' => 'application/json',
                ],
                'body' => $bodyJson,
                'http_errors' => false,
            ]);

            $status = $response->getStatusCode();
            $responseBody = (string) $response->getBody();

            Log::info('FCM response', [
                'context' => $context,
                'status' => $status,
                'body' => $responseBody,
            ]);

            if ($status >= 400) {
                Log::warning('FCM error response', [
                    'context' => $context,
                    'status' => $status,
                    'body' => $responseBody,
                ]);

                return false;
            }

            return true;
        } catch (RequestException $e) {
            $detail = $e->hasResponse() ? (string) $e->getResponse()->getBody() : '';
            Log::warning('FCM request failed (RequestException)', [
                'context' => $context,
                'message' => $e->getMessage(),
                'response_body' => $detail !== '' ? $detail : null,
            ]);

            return false;
        } catch (\Throwable $e) {
            Log::warning('FCM request failed', [
                'context' => $context,
                'message' => $e->getMessage(),
            ]);

            return false;
        }
    }

    public static function tokenNotificationPayload(
        string $token,
        string $title,
        string $body,
        $dataValue,
        ?string $imageUrl
    ): array {
        return [
            'message' => [
                'token' => $token,
                'notification' => [
                    'title' => $title,
                    'body' => $body,
                    ...(empty($imageUrl) ? [] : ['image' => $imageUrl]),
                ],
                'data' => $dataValue,
                ...(empty($imageUrl) ? [] : [
                    'apns' => [
                        'fcm_options' => [
                            'image' => $imageUrl,
                        ],
                    ],
                ]),
            ],
        ];
    }

    public static function stringifyData(array $data)
    {
        $out = [];
        foreach ($data as $k => $v) {
            $out[(string) $k] = (string) $v;
        }

        return $out === [] ? new \stdClass() : $out;
    }

    public static function normalizeImageUrl(?string $imageUrl): ?string
    {
        if (! is_string($imageUrl)) {
            return null;
        }
        $imageUrl = trim($imageUrl);

        return $imageUrl === '' ? null : $imageUrl;
    }

    public static function redactFcmPayloadForLog(array $payload): array
    {
        $copy = $payload;
        if (isset($copy['message']['token']) && is_string($copy['message']['token'])) {
            $t = $copy['message']['token'];
            $len = strlen($t);
            $copy['message']['token'] = $len > 16
                ? substr($t, 0, 8) . '…' . substr($t, -4) . ' (len=' . $len . ')'
                : '***';
        }

        return $copy;
    }

    public static function credentialsPathCandidates(?string $path): array
    {
        if ($path === null || $path === '') {
            return ['(no path configured)'];
        }

        $path = trim($path);
        $norm = str_replace('\\', '/', $path);
        $candidates = [];

        foreach (self::resolveCredentialsPathCandidates($path, $norm) as $c) {
            if ($c !== '' && ! in_array($c, $candidates, true)) {
                $candidates[] = $c;
            }
        }

        return $candidates !== [] ? $candidates : [$path];
    }

    public static function resolveCredentialsPathCandidates(string $path, string $norm): array
    {
        $out = [];

        if ($norm !== '' && $norm[0] === '/') {
            $out[] = $path;
        }
        if (strlen($path) > 2 && ctype_alpha($path[0]) && $path[1] === ':') {
            $out[] = $path;
        }

        $out[] = base_path($path);
        $out[] = base_path($norm);

        if (strpos($norm, 'storage/') === 0) {
            $out[] = storage_path(substr($norm, strlen('storage/')));
        }
        if (strpos($norm, '/') === false && substr($norm, -5) === '.json') {
            $out[] = storage_path('app/' . $norm);
        }

        return $out;
    }

    public static function resolveCredentialsPath(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        $path = trim($path);
        $norm = str_replace('\\', '/', $path);

        foreach (self::resolveCredentialsPathCandidates($path, $norm) as $candidate) {
            if ($candidate !== '' && is_file($candidate) && is_readable($candidate)) {
                return $candidate;
            }
        }

        return null;
    }

    public static function fetchMessagingAccessToken(array $serviceAccountJson): ?string
    {
        try {
            $credentials = new ServiceAccountCredentials(self::FCM_SCOPE, $serviceAccountJson);
            $token = $credentials->fetchAuthToken();
            if (! is_array($token) || empty($token['access_token'])) {
                Log::warning('FCM: no access_token from service account.');

                return null;
            }

            return (string) $token['access_token'];
        } catch (\Throwable $e) {
            Log::warning('FCM: could not obtain access token: ' . $e->getMessage());

            return null;
        }
    }
}
