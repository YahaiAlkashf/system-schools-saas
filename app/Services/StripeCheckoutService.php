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
     * Create a Stripe Checkout Session (or safe sandbox redirect when STRIPE_SECRET is not set).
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
            $sandboxId = 'cs_sandbox_'.Str::random(24);
            $separator = str_contains($successUrl, '?') ? '&' : '?';

            return [
                'mode' => 'sandbox',
                'session_id' => $sandboxId,
                'checkout_url' => str_replace('{CHECKOUT_SESSION_ID}', $sandboxId, $successUrl)
                    .(str_contains($successUrl, '{CHECKOUT_SESSION_ID}') ? '' : "{$separator}session_id={$sandboxId}"),
            ];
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
     * Verify whether a Stripe Checkout Session has been paid.
     *
     * @return array{paid: bool, mode: string, payment_status: string}
     */
    public function verifySession(string $sessionId): array
    {
        if (! $this->isConfigured() || str_starts_with($sessionId, 'cs_sandbox_')) {
            return [
                'paid' => str_starts_with($sessionId, 'cs_sandbox_'),
                'mode' => 'sandbox',
                'payment_status' => 'paid',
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

        return [
            'paid' => $status === 'paid',
            'mode' => 'live',
            'payment_status' => $status,
        ];
    }
}
