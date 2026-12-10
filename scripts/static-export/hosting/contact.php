<?php
/**
 * PKL Schedule contact form handler for PHP hosting (cPanel, Hostinger, LiteSpeed/Apache).
 * Every message is saved to a private folder first; it is also emailed when
 * contact-config.php has a recipient address. The visitor sees "received" only
 * when the message was really saved or sent.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

function reply(int $code, array $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }
function field(string $k): string { return trim((string)($_POST[$k] ?? '')); }
function len(string $s): int { return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s); }

$cfgFile = __DIR__ . '/contact-config.php';
$cfg = is_file($cfgFile) ? (require $cfgFile) : [];
$to = trim((string)($cfg['to'] ?? ''));
$from = trim((string)($cfg['from'] ?? 'noreply@pklschedule.org'));

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, ['ok' => false, 'message' => 'Please use the contact form.']);
$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if ($origin !== '' && strcasecmp((string)parse_url($origin, PHP_URL_HOST), (string)preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? ''))) !== 0) {
    reply(403, ['ok' => false, 'message' => 'This form can only be sent from PKL Schedule.']);
}
// Spam traps: a hidden field people leave empty, and a minimum time on the page.
if (field('website') !== '') reply(200, ['ok' => true, 'message' => 'Thanks, your message has been received.']);
if ((int)field('elapsed') < 3000) reply(400, ['ok' => false, 'message' => 'That was very fast. Please wait a moment and try again.']);

$d = ['name' => field('name'), 'email' => field('email'), 'subject' => field('subject'), 'message' => field('message')];
$errors = [];
if (len($d['name']) < 2 || len($d['name']) > 80) $errors['name'] = 'Please enter your name.';
if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL) || len($d['email']) > 160) $errors['email'] = 'Please enter a valid email address.';
if (len($d['subject']) < 3 || len($d['subject']) > 140) $errors['subject'] = 'Please add a subject.';
if (len($d['message']) < 20 || len($d['message']) > 4000) $errors['message'] = 'Please write at least 20 characters.';
if ($errors) reply(422, ['ok' => false, 'message' => 'Please fix the highlighted fields.', 'errors' => $errors]);

// Private storage: outside the public web folder when the host allows it.
$dir = (string)($cfg['storage_dir'] ?? '');
if ($dir === '') {
    $outside = dirname(__DIR__) . '/pklschedule-contact-messages';
    $dir = (is_dir($outside) || @mkdir($outside, 0700, true)) && is_writable($outside) ? $outside : __DIR__ . '/contact-data';
}
if (!is_dir($dir)) @mkdir($dir, 0700, true);
if (is_dir($dir) && !is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");

// Rate limit: 5 messages per hour per connection (IP stored only as a salted hash).
$saltFile = $dir . '/.salt';
if (!is_file($saltFile)) @file_put_contents($saltFile, bin2hex(random_bytes(16)));
$ipHash = hash('sha256', (string)@file_get_contents($saltFile) . ($_SERVER['REMOTE_ADDR'] ?? ''));
$rlFile = $dir . '/rate-limit.json';
$fh = @fopen($rlFile, 'c+');
if ($fh && flock($fh, LOCK_EX)) {
    $rl = json_decode((string)stream_get_contents($fh), true) ?: [];
    $now = time();
    foreach ($rl as $k => $times) { $rl[$k] = array_values(array_filter($times, fn($t) => $t > $now - 3600)); if (!$rl[$k]) unset($rl[$k]); }
    if (count($rl[$ipHash] ?? []) >= 5) { flock($fh, LOCK_UN); fclose($fh); reply(429, ['ok' => false, 'message' => 'Too many messages from your connection. Please try again in an hour.']); }
    $rl[$ipHash][] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($rl)); fflush($fh); flock($fh, LOCK_UN); fclose($fh);
}

$record = $d + ['received_at' => gmdate('c'), 'ip_hash' => substr($ipHash, 0, 16)];
$stored = @file_put_contents($dir . '/messages.jsonl', json_encode($record, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX) !== false;

$mailed = false;
if ($to !== '' && filter_var($to, FILTER_VALIDATE_EMAIL) && function_exists('mail')) {
    $clean = fn(string $s) => str_replace(["\r", "\n"], ' ', $s);
    $headers = 'From: PKL Schedule <' . $clean($from) . ">\r\nReply-To: " . $clean($d['email']) . "\r\nContent-Type: text/plain; charset=UTF-8";
    $body = "Name: {$d['name']}\nEmail: {$d['email']}\nSubject: {$d['subject']}\nReceived: {$record['received_at']}\n\n{$d['message']}\n";
    $mailed = @mail($to, '=?UTF-8?B?' . base64_encode('[PKL Schedule] ' . $clean($d['subject'])) . '?=', $body, $headers);
}

if (!$stored && !$mailed) reply(500, ['ok' => false, 'message' => 'Sorry, your message could not be saved. Please try again later.']);
reply(200, ['ok' => true, 'message' => 'Thanks, your message has been received. We usually reply within three working days.']);
