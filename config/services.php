<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'gowa' => [
        'url' => rtrim((string) env('GOWA_API_URL', ''), '/'),
        'username' => (string) env('GOWA_BASIC_USER', ''),
        'password' => (string) env('GOWA_BASIC_PASS', ''),
    ],

    'gemini' => [
        'api_key' => (string) env('GEMINI_API_KEY', ''),
        'model' => (string) env('GEMINI_MODEL', 'gemini-2.5-flash'),
    ],

    'stripe' => [
        'key' => (string) env('STRIPE_KEY', ''),
        'secret' => (string) env('STRIPE_SECRET', ''),
        'currency' => strtolower((string) env('STRIPE_CURRENCY', 'sar')),
    ],

    'jitsi' => [
        'domain' => trim(preg_replace('#^https?://#i', '', (string) env('JITSI_DOMAIN', 'meet.jit.si')), '/'),
        'room_prefix' => trim((string) env('JITSI_ROOM_PREFIX', 'saad-school'), '-'),
    ],

];
