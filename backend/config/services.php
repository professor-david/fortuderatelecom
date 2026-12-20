<?php

return [
    /*
     * |--------------------------------------------------------------------------
     * | Third Party Services
     * |--------------------------------------------------------------------------
     * |
     * | This file is for storing the credentials for third party services such
     * | as Mailgun, Postmark, AWS and more. This file provides the de facto
     * | location for this type of information, allowing packages to have
     * | a conventional file to locate the various service credentials.
     * |
     */
    'mailgun' => [
        'domain' => env('MAILGUN_DOMAIN'),
        'secret' => env('MAILGUN_SECRET'),
        'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
    ],
    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],
    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],
    'firebase' => [
        'project_id' => env('FIREBASE_PROJECT_ID'),
        'credentials' => env('FIREBASE_CREDENTIALS'),
        'google_application_credentials' => env('GOOGLE_APPLICATION_CREDENTIALS'),
        // Topic used for "broadcast to all app installs"
        'default_topic' => env('FIREBASE_DEFAULT_TOPIC', 'all'),
    ],

    /*
     * WhatsApp support ticket "live channel": when true, users are told an agent may reply on this chat.
     * When false or unset, tickets still open and admins are emailed/notified, but users also see contacts from `general`.
     */
    'whatsapp' => [
        'ticket_live' => filter_var(env('WHATSAPP_TICKET', false), FILTER_VALIDATE_BOOLEAN),
    ],
];
