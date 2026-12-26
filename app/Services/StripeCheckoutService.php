<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class StripeCheckoutService
{
    public function isConfigured(): bool
    {
        return trim((string) config('services.stripe.secret', '')) !== '';
    }

    /**
     * Create a Stripe Checkout Session. Fails closed when STRIPE_SECRET is not configured.
     *
     * @return array{mode: string, session_id: string, checkout_url: string}
     */
    public function createCheckoutSession(
        string $planName,
        string $schoolName,
        float $grossAmount,
        string $customerEmail,
        string $successUrl,
        string $cancelUrl,
        array $metadata = []
    ): array {
        $currency = config('services.stripe.currency', 'sar');

        if (! $this->isConfigured()) {
            throw new \RuntimeException('بوابة الدفع الإلكتروني Stripe غير مفعّلة حالياً. يتم تفعيل الاشتراكات عبر إدارة المنصة فقط.');
        }

        $unitAmount = max(50, (int) round($grossAmount * 100));

        $payload = [
            'mode' => 'payment',
            'customer_email' => $customerEmail,
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'line_items[0][quantity]' => 1,
            'line_items[0][price_data][currency]' => $currency,
            'line_items[0][price_data][unit_amount]' => $unitAmount,
            'line_items[0][price_data][product_data][name]' => "اشتراك {$planName} — {$schoolName}",
        ];

        foreach ($metadata as $k => $v) {
            $payload["metadata[{$k}]"] = (string) $v;
        }

        $response = Http::withToken((string) config('services.stripe.secret'))
            ->asForm()
            ->timeout(20)
            ->post('https://api.stripe.com/v1/checkout/sessions', $payload);

        if (! $response->successful()) {
            $msg = (string) ($response->json('error.message') ?? 'تعذر إنشاء جلسة الدفع عبر Stripe.');
            throw new \RuntimeException($msg);
        }

        return [
            'mode' => 'live',
            'session_id' => (string) $response->json('id'),
            'checkout_url' => (string) $response->json('url'),
        ];
    }

    /**
     * Verify whether a Stripe Checkout Session has been paid and matches expected metadata/amount.
     * Never accepts sandbox session IDs.
     *
     * @param  array<string, string>|null  $expectedMetadata
     * @return array{paid: bool, mode: string, payment_status: string}
     */
    public function verifySession(
        string $sessionId,
        ?array $expectedMetadata = null,
        ?float $expectedAmount = null
    ): array {
        if (! $this->isConfigured()) {
            return [
                'paid' => false,
                'mode' => 'disabled',
                'payment_status' => 'unpaid',
            ];
        }

        if (! preg_match('/^cs_(live|test)_[A-Za-z0-9_]+$/', $sessionId)) {
            return [
                'paid' => false,
                'mode' => 'live',
                'payment_status' => 'invalid_session',
            ];
        }

        $response = Http::withToken((string) config('services.stripe.secret'))
            ->timeout(20)
            ->get("https://api.stripe.com/v1/checkout/sessions/{$sessionId}");

        if (! $response->successful()) {
            return [
                'paid' => false,
                'mode' => 'live',
                'payment_status' => 'unpaid',
            ];
        }

        $status = (string) $response->json('payment_status', 'unpaid');
        if ($status !== 'paid') {
            return [
                'paid' => false,
                'mode' => 'live',
                'payment_status' => $status,
            ];
        }

        if ($expectedMetadata !== null) {
            foreach ($expectedMetadata as $key => $expectedValue) {
                if ((string) $response->json("metadata.{$key}", '') !== (string) $expectedValue) {
                    return [
                        'paid' => false,
                        'mode' => 'live',
                        'payment_status' => 'metadata_mismatch',
                    ];
                }
            }
        }

        if ($expectedAmount !== null) {
            $expectedUnitAmount = max(50, (int) round($expectedAmount * 100));
            $actualUnitAmount = (int) $response->json('amount_total', 0);
            if ($actualUnitAmount < $expectedUnitAmount) {
                return [
                    'paid' => false,
                    'mode' => 'live',
                    'payment_status' => 'amount_mismatch',
                ];
            }
        }

        return [
            'paid' => true,
            'mode' => 'live',
            'payment_status' => $status,
        ];
    }
}
