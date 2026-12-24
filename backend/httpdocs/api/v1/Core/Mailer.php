<?php

declare(strict_types=1);

namespace GoCab\Core;

use RuntimeException;

/**
 * Pure-PHP outbound SMTP mailer (zero external dependencies).
 *
 * Security guarantees:
 * - Reads SMTP credentials strictly from private server configuration.
 * - Verifies TLS peer certificates (verify_peer & verify_peer_name enabled).
 * - Refuses to transmit SMTP AUTH credentials over unencrypted non-loopback connections.
 * - Strips CR/LF/NUL characters from all header values to block header injection.
 * - Applies RFC 5321 dot-stuffing to message bodies.
 * - Never logs or throws SMTP passwords, raw reset tokens, or full reset URLs.
 */
final class Mailer
{
    private const CONNECT_TIMEOUT_SECONDS = 10;
    private const IO_TIMEOUT_SECONDS = 10;

    public function __construct(
        private readonly Config $config
    ) {
    }

    public function isEnabled(): bool
    {
        return (bool) $this->config->get('mail.enabled', false);
    }

    /**
     * Send a branded GO CAB UK password reset email (multipart HTML + plain text).
     */
    public function sendPasswordResetEmail(
        string $toEmail,
        string $toName,
        string $resetUrl,
        int $expiresMinutes
    ): void {
        if (!$this->isEnabled()) {
            throw new RuntimeException('Outbound mail is disabled.');
        }

        $safeToEmail = $this->sanitizeEmailAddress($toEmail);
        if ($safeToEmail === '') {
            throw new RuntimeException('Invalid recipient email address.');
        }

        // Only allow https:// reset URLs in production (http:// allowed solely for localhost dev)
        $scheme = strtolower((string) parse_url($resetUrl, PHP_URL_SCHEME));
        $urlHost = strtolower((string) parse_url($resetUrl, PHP_URL_HOST));
        $isLocal = in_array($urlHost, ['localhost', '127.0.0.1'], true);
        if ($scheme !== 'https' && !($scheme === 'http' && $isLocal)) {
            throw new RuntimeException('Password reset URL must use HTTPS.');
        }

        $greetingName = $this->sanitizeHeaderText($toName);
        if ($greetingName === '') {
            $greetingName = 'Administrator';
        }
        $safeMinutes = max(1, min(120, $expiresMinutes));
        $subject = 'Reset Your GO CAB UK Admin Password';

        $plainText = $this->buildPasswordResetText($greetingName, $resetUrl, $safeMinutes);
        $htmlBody = $this->buildPasswordResetHtml($greetingName, $resetUrl, $safeMinutes);

        $this->send($safeToEmail, $subject, $plainText, $htmlBody);
    }

    /**
     * Sends a MIME multipart/alternative email via configured SMTP server.
     */
    public function send(string $toEmail, string $subject, string $plainTextBody, string $htmlBody): void
    {
        if (!$this->isEnabled()) {
            throw new RuntimeException('Outbound mail is disabled.');
        }

        $host = trim((string) $this->config->get('mail.host', ''));
        $port = (int) $this->config->get('mail.port', 587);
        $encryption = strtolower(trim((string) $this->config->get('mail.encryption', 'tls')));
        $username = (string) $this->config->get('mail.username', '');
        $password = (string) $this->config->get('mail.password', '');
        $fromEmail = $this->sanitizeEmailAddress((string) $this->config->get('mail.from_email', ''));
        $fromName = $this->sanitizeHeaderText((string) $this->config->get('mail.from_name', 'GO CAB UK'));
        $safeTo = $this->sanitizeEmailAddress($toEmail);
        $safeSubject = $this->sanitizeHeaderText($subject);

        if ($host === '' || preg_match('/^[a-zA-Z0-9.-]+$/', $host) !== 1) {
            throw new RuntimeException('Invalid SMTP host configuration.');
        }
        if ($port < 1 || $port > 65535) {
            throw new RuntimeException('Invalid SMTP port configuration.');
        }
        if (!in_array($encryption, ['tls', 'ssl', 'none'], true)) {
            throw new RuntimeException('Invalid SMTP encryption mode.');
        }
        if ($fromEmail === '' || $safeTo === '') {
            throw new RuntimeException('Invalid sender or recipient email address.');
        }
        if ($fromName === '') {
            $fromName = 'GO CAB UK';
        }

        $isLoopback = in_array(strtolower($host), ['localhost', '127.0.0.1', '::1'], true);
        if ($username !== '' && $encryption === 'none' && !$isLoopback) {
            throw new RuntimeException('Refusing to authenticate over an unencrypted non-local SMTP connection.');
        }

        $streamContext = stream_context_create([
            'ssl' => [
                'verify_peer' => true,
                'verify_peer_name' => true,
                'peer_name' => $host,
                'allow_self_signed' => false,
                'SNI_enabled' => true,
            ],
        ]);

        $remote = ($encryption === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
        $errno = 0;
        $errstr = '';
        $socket = @stream_socket_client(
            $remote,
            $errno,
            $errstr,
            self::CONNECT_TIMEOUT_SECONDS,
            STREAM_CLIENT_CONNECT,
            $streamContext
        );

        if (!is_resource($socket)) {
            throw new RuntimeException('SMTP connection failed.');
        }

        stream_set_timeout($socket, self::IO_TIMEOUT_SECONDS);

        try {
            $this->expectCode($socket, [220], 'SMTP greeting');

            $heloHost = $this->resolveHeloHost();
            $this->sendCommand($socket, "EHLO {$heloHost}", [250], 'SMTP EHLO');

            if ($encryption === 'tls') {
                $this->sendCommand($socket, 'STARTTLS', [220], 'SMTP STARTTLS');
                $cryptoMethod = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
                if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) {
                    $cryptoMethod |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
                }
                if (@stream_socket_enable_crypto($socket, true, $cryptoMethod) !== true) {
                    throw new RuntimeException('SMTP TLS negotiation failed.');
                }
                $this->sendCommand($socket, "EHLO {$heloHost}", [250], 'SMTP EHLO (TLS)');
            }

            if ($username !== '') {
                $this->sendCommand($socket, 'AUTH LOGIN', [334], 'SMTP AUTH');
                $this->sendCommand($socket, base64_encode($username), [334], 'SMTP username');
                $this->sendCommand($socket, base64_encode($password), [235], 'SMTP authentication');
            }

            $this->sendCommand($socket, "MAIL FROM:<{$fromEmail}>", [250], 'SMTP MAIL FROM');
            $this->sendCommand($socket, "RCPT TO:<{$safeTo}>", [250, 251], 'SMTP RCPT TO');
            $this->sendCommand($socket, 'DATA', [354], 'SMTP DATA');

            $mimeMessage = $this->buildMimeMessage(
                $fromEmail,
                $fromName,
                $safeTo,
                $safeSubject,
                $plainTextBody,
                $htmlBody
            );
            $this->writeAll($socket, $this->dotStuff($mimeMessage) . "\r\n.\r\n");
            $this->expectCode($socket, [250], 'SMTP message acceptance');

            @fwrite($socket, "QUIT\r\n");
        } finally {
            @fclose($socket);
        }
    }

    /**
     * @param resource $socket
     * @param list<int> $expectedCodes
     */
    private function sendCommand($socket, string $command, array $expectedCodes, string $stage): void
    {
        $this->writeAll($socket, $command . "\r\n");
        $this->expectCode($socket, $expectedCodes, $stage);
    }

    /**
     * @param resource $socket
     */
    private function writeAll($socket, string $data): void
    {
        $total = strlen($data);
        $written = 0;
        while ($written < $total) {
            $chunk = @fwrite($socket, substr($data, $written));
            if ($chunk === false || $chunk === 0) {
                throw new RuntimeException('SMTP write failed.');
            }
            $written += $chunk;
        }
    }

    /**
     * @param resource $socket
     * @param list<int> $expectedCodes
     */
    private function expectCode($socket, array $expectedCodes, string $stage): void
    {
        $code = 0;
        $lineCount = 0;
        while ($lineCount < 50) {
            $line = @fgets($socket, 2048);
            if ($line === false) {
                $meta = stream_get_meta_data($socket);
                if (!empty($meta['timed_out'])) {
                    throw new RuntimeException("{$stage} timed out.");
                }
                throw new RuntimeException("{$stage} closed unexpectedly.");
            }
            $lineCount++;
            if (preg_match('/^(\d{3})([ -])/', $line, $m) === 1) {
                $code = (int) $m[1];
                if ($m[2] === ' ') {
                    break;
                }
            }
        }

        if (!in_array($code, $expectedCodes, true)) {
            throw new RuntimeException("{$stage} rejected (SMTP {$code}).");
        }
    }

    private function buildMimeMessage(
        string $fromEmail,
        string $fromName,
        string $toEmail,
        string $subject,
        string $plainTextBody,
        string $htmlBody
    ): string {
        $boundary = 'gocab_' . bin2hex(random_bytes(16));
        $msgIdDomain = substr(strrchr($fromEmail, '@') ?: '@gocabuk.co.uk', 1);
        $messageId = '<' . bin2hex(random_bytes(16)) . '@' . $msgIdDomain . '>';

        $normalizedText = $this->normalizeCrlf($plainTextBody);
        $normalizedHtml = $this->normalizeCrlf($htmlBody);

        $headers = [
            'Date: ' . gmdate('r'),
            'Message-ID: ' . $messageId,
            'From: ' . $this->encodeDisplayName($fromName) . ' <' . $fromEmail . '>',
            'To: <' . $toEmail . '>',
            'Subject: ' . $this->encodeHeaderValue($subject),
            'MIME-Version: 1.0',
            'Auto-Submitted: auto-generated',
            'X-Auto-Response-Suppress: OOF, AutoReply',
            'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        ];

        $parts = [
            "--{$boundary}",
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: quoted-printable',
            '',
            quoted_printable_encode($normalizedText),
            '',
            "--{$boundary}",
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: quoted-printable',
            '',
            quoted_printable_encode($normalizedHtml),
            '',
            "--{$boundary}--",
        ];

        return implode("\r\n", $headers) . "\r\n\r\n" . implode("\r\n", $parts);
    }

    private function buildPasswordResetText(string $name, string $resetUrl, int $expiresMinutes): string
    {
        return implode("\n", [
            'GO CAB UK — Admin Password Reset',
            '================================',
            '',
            "Hello {$name},",
            '',
            'We received a request to reset the password for your GO CAB UK Admin Portal account.',
            '',
            'Use the secure link below to choose a new password:',
            $resetUrl,
            '',
            "This link expires in {$expiresMinutes} minutes and can only be used once.",
            'After you reset your password, all existing signed-in sessions will be revoked.',
            '',
            'If you did not request a password reset, you can safely ignore this email.',
            'Your password will remain unchanged.',
            '',
            '— GO CAB UK Security Team',
            'https://gocabuk.co.uk',
        ]);
    }

    private function buildPasswordResetHtml(string $name, string $resetUrl, int $expiresMinutes): string
    {
        $safeName = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $safeUrl = htmlspecialchars($resetUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $year = gmdate('Y');

        return <<<HTML
<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your GO CAB UK Admin Password</title>
</head>
<body style="margin:0;padding:0;background-color:#F3F6F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#10243A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F3F6F8;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #DCE3EA;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#10243A;padding:24px 32px;">
              <div style="font-size:20px;font-weight:700;letter-spacing:0.04em;color:#FFFFFF;">GO CAB <span style="color:#38B29A;">UK</span></div>
              <div style="margin-top:4px;font-size:12px;color:#CBD5E1;letter-spacing:0.02em;">Staff Administration Portal</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-size:20px;line-height:1.35;color:#10243A;">Reset your password</h1>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#344252;">Hello {$safeName},</p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#344252;">We received a request to reset the password for your GO CAB UK Admin Portal account. Click the button below to choose a new password:</p>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;">
                <tr>
                  <td style="border-radius:6px;background-color:#0F7E69;">
                    <a href="{$safeUrl}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:6px;">Reset Password</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 10px;font-size:13px;line-height:1.55;color:#506072;"><strong>Security notice:</strong> This link is single-use and expires in <strong>{$expiresMinutes} minutes</strong>. Once your password is updated, all existing signed-in sessions are automatically revoked.</p>
              <p style="margin:0 0 18px;font-size:13px;line-height:1.55;color:#506072;">If the button does not work, copy and paste this link into your browser:</p>
              <p style="margin:0 0 22px;padding:10px 12px;background-color:#F3F6F8;border:1px solid #DCE3EA;border-radius:6px;font-size:12px;line-height:1.5;word-break:break-all;color:#10243A;">{$safeUrl}</p>
              <p style="margin:0;font-size:13px;line-height:1.55;color:#506072;">If you did not request this password reset, you can safely ignore this email—your account remains secure and unchanged.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background-color:#F8FAFC;border-top:1px solid #DCE3EA;font-size:12px;line-height:1.5;color:#64748B;">
              &copy; {$year} GO CAB UK · Automated security notification. Please do not reply to this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
    }

    private function resolveHeloHost(): string
    {
        $urlHost = strtolower(trim((string) parse_url((string) $this->config->get('app.url', ''), PHP_URL_HOST)));
        if ($urlHost !== '' && preg_match('/^[a-z0-9.-]+$/', $urlHost) === 1) {
            return $urlHost;
        }
        return 'gocabuk.co.uk';
    }

    private function sanitizeEmailAddress(string $email): string
    {
        $cleaned = trim(str_replace(["\r", "\n", "\0"], '', $email));
        if ($cleaned === '' || filter_var($cleaned, FILTER_VALIDATE_EMAIL) === false) {
            return '';
        }
        return $cleaned;
    }

    private function sanitizeHeaderText(string $value): string
    {
        $cleaned = preg_replace('/[\x00-\x1F\x7F]+/', ' ', $value) ?? '';
        return trim($cleaned);
    }

    private function encodeHeaderValue(string $value): string
    {
        if (preg_match('/^[\x20-\x7E]*$/', $value) === 1) {
            return $value;
        }
        return '=?UTF-8?B?' . base64_encode($value) . '?=';
    }

    private function encodeDisplayName(string $name): string
    {
        if (preg_match('/^[\x20-\x7E]*$/', $name) === 1) {
            $escaped = str_replace(['\\', '"'], ['\\\\', '\\"'], $name);
            return '"' . $escaped . '"';
        }
        return '=?UTF-8?B?' . base64_encode($name) . '?=';
    }

    private function normalizeCrlf(string $text): string
    {
        $unix = str_replace(["\r\n", "\r"], "\n", $text);
        return str_replace("\n", "\r\n", $unix);
    }

    private function dotStuff(string $message): string
    {
        return (string) preg_replace('/^\./m', '..', $message);
    }
}
