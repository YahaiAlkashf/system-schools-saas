<?php

namespace App\Services;

use App\Enums\WhatsAppConnectionStatus;
use App\Enums\WhatsAppMessageStatus;
use App\Enums\WhatsAppMessageType;
use App\Models\School;
use App\Models\SchoolWhatsAppInstance;
use App\Models\SchoolWhatsAppMessage;
use Illuminate\Support\Facades\Http;
use Throwable;

class EvolutionWhatsAppService
{
    public function isConfigured(): bool
    {
        return ! empty(config('services.evolution.url')) && ! empty(config('services.evolution.api_key'));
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

    /**
     * Create or reconnect the school's Evolution API instance and retrieve QR code.
     */
    public function connectAndFetchQr(School $school): array
    {
        $instance = $this->getOrCreateInstanceRecord($school);

        if (! $this->isConfigured()) {
            $demoPayload = "EVOLUTION_SANDBOX::{$instance->instance_name}::".now()->timestamp;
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
                'message' => 'النظام يعمل في الوضع التجريبي (Sandbox). لتفعيل الربط الفعلي شغّل docker-compose.evolution.yml وأضف EVOLUTION_API_URL في .env.',
            ];
        }

        $baseUrl = config('services.evolution.url');
        $apiKey = config('services.evolution.api_key');

        try {
            // Ensure instance exists (ignore 403/409 if already created)
            Http::withHeaders(['apikey' => $apiKey])
                ->timeout(15)
                ->post("{$baseUrl}/instance/create", [
                    'instanceName' => $instance->instance_name,
                    'qrcode' => true,
                    'integration' => 'WHATSAPP-BAILEYS',
                ]);

            $res = Http::withHeaders(['apikey' => $apiKey])
                ->timeout(15)
                ->get("{$baseUrl}/instance/connect/{$instance->instance_name}");

            $json = $res->json() ?? [];
            $qrBase64 = $json['base64'] ?? $json['qrcode']['base64'] ?? null;
            $qrCodeText = $json['code'] ?? $json['qrcode']['code'] ?? null;

            $instance->update([
                'status' => WhatsAppConnectionStatus::CONNECTING,
                'qr_code_base64' => $qrBase64 ?? $qrCodeText,
            ]);

            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'qr_image' => $qrBase64,
                'qr_text' => $qrCodeText,
                'message' => 'تم توليد باركود واتساب المدرسة عبر Evolution API. امسحه من الأجهزة المرتبطة في واتساب.',
            ];
        } catch (Throwable $e) {
            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'qr_image' => null,
                'qr_text' => null,
                'error' => true,
                'message' => 'تعذّر الاتصال بخادم Evolution API: '.$e->getMessage(),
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

        $baseUrl = config('services.evolution.url');
        $apiKey = config('services.evolution.api_key');

        try {
            $res = Http::withHeaders(['apikey' => $apiKey])
                ->timeout(10)
                ->get("{$baseUrl}/instance/connectionState/{$instance->instance_name}");

            $state = strtolower((string) ($res->json('instance.state') ?? $res->json('state') ?? 'close'));
            $newStatus = match ($state) {
                'open', 'connected' => WhatsAppConnectionStatus::CONNECTED,
                'connecting' => WhatsAppConnectionStatus::CONNECTING,
                default => WhatsAppConnectionStatus::DISCONNECTED,
            };

            $instance->update([
                'status' => $newStatus,
                'connected_at' => $newStatus === WhatsAppConnectionStatus::CONNECTED ? ($instance->connected_at ?? now()) : null,
                'qr_code_base64' => $newStatus === WhatsAppConnectionStatus::CONNECTED ? null : $instance->qr_code_base64,
            ]);

            return [
                'mode' => 'live',
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'phone_number' => $instance->phone_number,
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
                Http::withHeaders(['apikey' => config('services.evolution.api_key')])
                    ->timeout(10)
                    ->delete(config('services.evolution.url')."/instance/logout/{$instance->instance_name}");
            } catch (Throwable) {
                // Ignore logout network error and still reset local status
            }
        }

        $instance->update([
            'status' => WhatsAppConnectionStatus::DISCONNECTED,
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
            $res = Http::withHeaders(['apikey' => config('services.evolution.api_key')])
                ->timeout(15)
                ->post(config('services.evolution.url')."/message/sendText/{$instance->instance_name}", [
                    'number' => $phone,
                    'text' => $messageBody,
                ]);

            if ($res->successful()) {
                return SchoolWhatsAppMessage::create([
                    'school_id' => $school->id,
                    'recipient_name' => $recipientName,
                    'recipient_phone' => $phone,
                    'message_type' => $type,
                    'message_body' => $messageBody,
                    'status' => WhatsAppMessageStatus::SENT,
                    'provider_message_id' => (string) ($res->json('key.id') ?? $res->json('id') ?? ''),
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
