<?php

namespace App\Services;

use RuntimeException;

class SafeUrlValidator
{
    /**
     * Validate that a user-supplied URL is a safe public HTTPS endpoint (SSRF protection).
     * Returns an error message string if unsafe, or null if valid.
     */
    public static function validate(?string $url): ?string
    {
        $url = trim((string) $url);
        if ($url === '') {
            return null;
        }

        $parts = parse_url($url);
        if (! is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
            return 'الرابط المدخل غير صالح.';
        }

        if (strtolower((string) $parts['scheme']) !== 'https') {
            return 'يجب أن يبدأ رابط Base URL ببروتوكول https:// الآمن فقط.';
        }

        if (isset($parts['user']) || isset($parts['pass'])) {
            return 'غير مسموح بتضمين بيانات دخول داخل رابط Base URL.';
        }

        if (isset($parts['port']) && (int) $parts['port'] !== 443) {
            return 'غير مسموح باستخدام منافذ غير قياسية في رابط Base URL.';
        }

        $host = strtolower(trim((string) $parts['host'], '[]'));
        if ($host === '' || $host === 'localhost' || str_ends_with($host, '.localhost') || str_ends_with($host, '.local') || str_ends_with($host, '.internal')) {
            return 'غير مسموح باستخدام عناوين محلية أو داخلية في رابط Base URL.';
        }

        // Direct IP literal check
        if (filter_var($host, FILTER_VALIDATE_IP) !== false) {
            if (! self::isPublicIp($host)) {
                return 'غير مسموح باستخدام عناوين IP داخلية أو محجوزة في رابط Base URL.';
            }

            return null;
        }

        // Resolve DNS records and verify every resolved IP is public
        $ips = self::resolveHostIps($host);
        if ($ips === []) {
            return 'تعذّر التحقق من النطاق المدخل في رابط Base URL.';
        }

        foreach ($ips as $ip) {
            if (! self::isPublicIp($ip)) {
                return 'النطاق المدخل يشير إلى عنوان شبكة داخلي أو محجوز وغير مسموح به.';
            }
        }

        return null;
    }

    /**
     * Throw a RuntimeException if the URL is not a safe public HTTPS endpoint.
     */
    public static function assertSafe(string $url): void
    {
        $error = self::validate($url);
        if ($error !== null) {
            throw new RuntimeException($error);
        }
    }

    private static function isPublicIp(string $ip): bool
    {
        return filter_var(
            $ip,
            FILTER_VALIDATE_IP,
            FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
        ) !== false;
    }

    /**
     * @return list<string>
     */
    private static function resolveHostIps(string $host): array
    {
        $ips = [];

        $records = @dns_get_record($host, DNS_A | DNS_AAAA);
        if (is_array($records)) {
            foreach ($records as $record) {
                if (! empty($record['ip'])) {
                    $ips[] = (string) $record['ip'];
                }
                if (! empty($record['ipv6'])) {
                    $ips[] = (string) $record['ipv6'];
                }
            }
        }

        if ($ips === []) {
            $ipv4s = @gethostbynamel($host);
            if (is_array($ipv4s)) {
                foreach ($ipv4s as $ip) {
                    $ips[] = (string) $ip;
                }
            }
        }

        return array_values(array_unique($ips));
    }
}
