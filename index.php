<?php

date_default_timezone_set('Asia/Jakarta');

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || ((int) ($_SERVER['SERVER_PORT'] ?? 0) === 443)
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();
}

$scriptDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');

define('APP_BASE_PATH', $scriptDir === '' ? '' : $scriptDir);

if (APP_BASE_PATH !== '/Tandain') {
    ob_start(function ($buffer) {
        $contentType = '';

        foreach (headers_list() as $header) {
            if (stripos($header, 'Content-Type:') === 0) {
                $contentType = strtolower($header);
            }
        }

        if ($contentType === '' || str_contains($contentType, 'text/html') || str_contains($contentType, 'application/json')) {
            $prefix = APP_BASE_PATH;
            $rootReplacement = $prefix === '' ? '/' : $prefix;
            $buffer = str_replace(
                ['"/Tandain/', "'/Tandain/", '"/Tandain"', "'/Tandain'"],
                ['"' . $prefix . '/', "'" . $prefix . '/', '"' . $rootReplacement . '"', "'" . $rootReplacement . "'"],
                $buffer
            );
        }

        return $buffer;
    });
}


require_once 'vendor/autoload.php';
require_once 'core/App.php';
require_once 'core/Controller.php';
require_once 'core/Database.php';
require_once 'core/ViewHelpers.php';
require_once 'core/PDFStamper.php';

$app = new App;
