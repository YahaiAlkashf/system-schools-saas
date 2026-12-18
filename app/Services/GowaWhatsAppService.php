<?php

namespace App\Services;

use App\Enums\WhatsAppConnectionStatus;
use App\Enums\WhatsAppMessageStatus;
use App\Enums\WhatsAppMessageType;
use App\Models\School;
use App\Models\SchoolWhatsAppInstance;
use App\Models\SchoolWhatsAppMessage;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Throwable;

class GowaWhatsAppService
{
    public function isConfigured(): bool
    {
        return ! empty(config('services.gowa.url'));
    }

    public function getOrCreateInstanceRecord(School $school): SchoolWhatsAppInstance
    {
        return SchoolWhatsAppInstance::firstOrCreate(
            ['school_id' => $school->id],
            [
                'instance_name' => "school_{$school->id}",
                'status' => WhatsAppConnectionStatus::DISCONNECTED,
                'auto_notify_settings' => [
                    'absence_late' => true,
                    'permission' => true,
                    'waiting_class' => true,
                    'approval_alert' => true,
                ],
            ]
        );
    }

    public function normalizeSaudiPhone(string $raw): string
    {
        $digits = preg_replace('/\D+/', '', $raw) ?? '';
        if (str_starts_with($digits, '00966')) {
            return substr($digits, 2);
        }
        if (str_starts_with($digits, '05') && strlen($digits) === 10) {
            return '966'.substr($digits, 1);
        }
        if (str_starts_with($digits, '5') && strlen($digits) === 9) {
            return '966'.$digits;
        }

        return $digits;
    }

    private function client(string $deviceId): PendingRequest
    {
        $req = Http::timeout(15)
            ->acceptJson()
            ->withHeaders(['X-Device-Id' => $deviceId]);

        $user = (string) config('services.gowa.username', '');
        $pass = (string) config('services.gowa.password', '');
        if ($user !== '' || $pass !== '') {
            $req = $req->withBasicAuth($user, $pass);
        }

        return $req;
    }

    /**
     * Initialize or reconnect the school's GOWA WhatsApp device and fetch QR code.
     */
    public function connectAndFetchQr(School $school): array
    {
        $instance = $this->getOrCreateInstanceRecord($school);

        if (! $this->isConfigured()) {
            $demoPayload = "GOWA_SANDBOX::{$instance->instance_name}::".now()->timestamp;
            $instance->update([
                'status' => WhatsAppConnectionStatus::CONNECTING,
                'qr_code_base64' => $demoPayload,
            ]);

            return [
                'mode' => 'sandbox',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'qr_text' => $demoPayload,
                'qr_image' => null,
                'message' => 'النظام يعمل في الوضع التجريبي (Sandbox). لتفعيل الربط الفعلي شغّل docker-compose.gowa.yml وأضف GOWA_API_URL في .env.',
            ];
        }

        $baseUrl = config('services.gowa.url');
        $deviceId = $instance->instance_name;

        try {
            $res = $this->client($deviceId)->get("{$baseUrl}/app/login");

            // If device is not registered yet on GOWA, create it and persist its returned UUID
            if ($res->json('code') === 'DEVICE_NOT_FOUND' || $res->status() === 404) {
                $createRes = $this->client($deviceId)->post("{$baseUrl}/devices", [
                    'display_name' => $school->name ?? $deviceId,
                ]);
                $returnedId = (string) ($createRes->json('results.id') ?? $createRes->json('id') ?? '');
                if ($returnedId !== '') {
                    $deviceId = $returnedId;
                    $instance->update(['instance_name' => $deviceId]);
                }
                $res = $this->client($deviceId)->get("{$baseUrl}/app/login");
            }

            $client = $this->client($deviceId);
            $json = $res->json() ?? [];
            $results = is_array($json['results'] ?? null) ? $json['results'] : $json;

            $qrImage = $results['base64'] ?? $results['qr_base64'] ?? null;
            $qrLink = $results['qr_link'] ?? null;
            $qrText = $results['qr_code'] ?? $results['code'] ?? null;

            // If GOWA returned a QR PNG link, fetch and embed it as Base64 data URI
            if (! $qrImage && is_string($qrLink) && $qrLink !== '') {
                $fullLink = str_starts_with($qrLink, 'http') ? $qrLink : "{$baseUrl}/".ltrim($qrLink, '/');
                $imgRes = $client->get($fullLink);
                if ($imgRes->successful()) {
                    $qrImage = 'data:image/png;base64,'.base64_encode($imgRes->body());
                }
            }

            $instance->update([
                'status' => WhatsAppConnectionStatus::CONNECTING,
                'qr_code_base64' => $qrImage ?? $qrText,
            ]);

            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'qr_image' => $qrImage,
                'qr_text' => $qrText,
                'message' => 'تم توليد باركود واتساب المدرسة عبر GOWA. امسحه من الأجهزة المرتبطة في واتساب.',
            ];
        } catch (Throwable $e) {
            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'qr_image' => null,
                'qr_text' => null,
                'error' => true,
                'message' => 'تعذّر الاتصال بخادم GOWA: '.$e->getMessage(),
            ];
        }
    }

    public function refreshConnectionState(School $school): array
    {
        $instance = $this->getOrCreateInstanceRecord($school);

        if (! $this->isConfigured()) {
            return [
                'mode' => 'sandbox',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'phone_number' => $instance->phone_number,
            ];
        }

        $baseUrl = config('services.gowa.url');
        $deviceId = $instance->instance_name;
        $client = $this->client($deviceId);

        try {
            $res = $client->get("{$baseUrl}/devices");
            $devices = $res->json('results');
            $matched = null;

            if (is_array($devices)) {
                foreach ($devices as $dev) {
                    if (($dev['id'] ?? $dev['device'] ?? '') === $deviceId) {
                        $matched = $dev;
                        break;
                    }
                }
            }

            // Fallback to /app/devices if /devices did not return a match
            if ($matched === null) {
                $fallbackRes = $client->get("{$baseUrl}/app/devices");
                $fallbackList = $fallbackRes->json('results');
                if (is_array($fallbackList)) {
                    foreach ($fallbackList as $dev) {
                        if (($dev['device'] ?? $dev['id'] ?? '') === $deviceId || count($fallbackList) === 1) {
                            $matched = $dev;
                            break;
                        }
                    }
                }
            }

            $state = strtolower((string) ($matched['state'] ?? ''));
            $rawJid = (string) ($matched['jid'] ?? '');
            $isConnected = $matched !== null && ($state === 'logged_in' || $state === 'connected' || $rawJid !== '');

            $phone = null;
            if ($isConnected) {
                $phoneSource = $rawJid !== '' ? $rawJid : (string) ($matched['device'] ?? $matched['phone'] ?? '');
                $cleanPhone = preg_replace('/[:@].*$/', '', $phoneSource) ?: '';
                $phone = $cleanPhone !== '' ? $cleanPhone : $instance->phone_number;
            }

            $newStatus = $isConnected
                ? WhatsAppConnectionStatus::CONNECTED
                : ($instance->status === WhatsAppConnectionStatus::CONNECTING && ! empty($instance->qr_code_base64)
                    ? WhatsAppConnectionStatus::CONNECTING
                    : WhatsAppConnectionStatus::DISCONNECTED);

            $instance->update([
                'status' => $newStatus,
                'phone_number' => $isConnected ? $phone : null,
                'connected_at' => $isConnected ? ($instance->connected_at ?? now()) : null,
                'qr_code_base64' => $isConnected ? null : $instance->qr_code_base64,
            ]);

            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'phone_number' => $instance->phone_number,
                'connected_at' => $instance->connected_at?->format('Y-m-d H:i'),
            ];
        } catch (Throwable $e) {
            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'error' => $e->getMessage(),
            ];
        }
    }

    public function disconnect(School $school): void
    {
        $instance = $this->getOrCreateInstanceRecord($school);

        if ($this->isConfigured()) {
            try {
                $baseUrl = config('services.gowa.url');
                $client = $this->client($instance->instance_name);
                $client->get("{$baseUrl}/app/logout");
                $client->delete("{$baseUrl}/devices/{$instance->instance_name}");
            } catch (Throwable) {
                // Ignore logout network error and still reset local status
            }
        }

        $instance->update([
            'status' => WhatsAppConnectionStatus::DISCONNECTED,
            'phone_number' => null,
            'qr_code_base64' => null,
            'connected_at' => null,
        ]);
    }

    public function sendText(
        School $school,
        string $rawPhone,
        string $messageBody,
        WhatsAppMessageType $type = WhatsAppMessageType::GENERAL,
        ?string $recipientName = null,
        ?int $sentBy = null
    ): SchoolWhatsAppMessage {
        $instance = $this->getOrCreateInstanceRecord($school);
        $phone = $this->normalizeSaudiPhone($rawPhone);

        if (! $this->isConfigured()) {
            return SchoolWhatsAppMessage::create([
                'school_id' => $school->id,
                'recipient_name' => $recipientName,
                'recipient_phone' => $phone,
                'message_type' => $type,
                'message_body' => $messageBody,
                'status' => WhatsAppMessageStatus::SANDBOX,
                'provider_message_id' => 'SANDBOX-'.now()->timestamp,
                'sent_by' => $sentBy,
            ]);
        }

        try {
            $res = $this->client($instance->instance_name)
                ->post(config('services.gowa.url').'/send/message', [
                    'phone' => "{$phone}@s.whatsapp.net",
                    'message' => $messageBody,
                ]);

            if ($res->successful()) {
                return SchoolWhatsAppMessage::create([
                    'school_id' => $school->id,
                    'recipient_name' => $recipientName,
                    'recipient_phone' => $phone,
                    'message_type' => $type,
                    'message_body' => $messageBody,
                    'status' => WhatsAppMessageStatus::SENT,
                    'provider_message_id' => (string) ($res->json('results.message_id') ?? $res->json('message_id') ?? ''),
                    'sent_by' => $sentBy,
                ]);
            }

            return SchoolWhatsAppMessage::create([
                'school_id' => $school->id,
                'recipient_name' => $recipientName,
                'recipient_phone' => $phone,
                'message_type' => $type,
                'message_body' => $messageBody,
                'status' => WhatsAppMessageStatus::FAILED,
                'error_message' => $res->body(),
                'sent_by' => $sentBy,
            ]);
        } catch (Throwable $e) {
            return SchoolWhatsAppMessage::create([
                'school_id' => $school->id,
                'recipient_name' => $recipientName,
                'recipient_phone' => $phone,
                'message_type' => $type,
                'message_body' => $messageBody,
                'status' => WhatsAppMessageStatus::FAILED,
                'error_message' => $e->getMessage(),
                'sent_by' => $sentBy,
            ]);
        }
    }
}
