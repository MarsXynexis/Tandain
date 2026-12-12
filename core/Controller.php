<?php

class Controller
{
    public function view($view, $data = [])
    {
        extract($data);

        require_once 'views/' . $view . '.php';
    }

    public function model($model)
    {
        require_once 'models/' . $model . '.php';

        return new $model;
    }

    public function redirect($url)
    {
        $targetUrl = $url;
        $basePath = defined('APP_BASE_PATH') ? APP_BASE_PATH : '/Tandain';

        if ($basePath !== '/Tandain' && is_string($targetUrl)) {
            if ($targetUrl === '/Tandain') {
                $targetUrl = $basePath === '' ? '/' : $basePath;
            } elseif (str_starts_with($targetUrl, '/Tandain/')) {
                $targetUrl = $basePath . substr($targetUrl, 8);
            }
        }

        header('Location: ' . $targetUrl);

        exit;
    }

    /**
     * Sinkronkan ulang data session dari database pada tiap request terautentikasi
     * agar perubahan peran/jabatan atau status SUSPENDED langsung berlaku tanpa menunggu logout.
     */
    protected function refreshAuthenticatedUser()
    {
        $isAuthenticated = false;

        if (isset($_SESSION['user']['id'])) {
            $userModel = $this->model('User');
            $freshUser = $userModel->findById($_SESSION['user']['id']);

            if ($freshUser && ($freshUser['status'] ?? '') === 'ACTIVE') {
                $_SESSION['user'] = [
                    'id' => $freshUser['id'],
                    'full_name' => $freshUser['full_name'],
                    'email' => $freshUser['email'],
                    'role_id' => $freshUser['role_id'],
                    'role_name' => $freshUser['role_name'],
                    'position' => $freshUser['position'],
                    'study_program' => $freshUser['study_program'] ?? null,
                    'role_display_name' => $freshUser['role_display_name'],
                ];

                $isAuthenticated = true;
            } else {
                unset($_SESSION['user'], $_SESSION['csrf_token']);

                session_regenerate_id(true);
            }
        }

        return $isAuthenticated;
    }

    public function authCheck()
    {
        $hadSession = isset($_SESSION['user']);

        if (!$this->refreshAuthenticatedUser()) {
            if ($hadSession) {
                $this->setFlash('error', 'Akun Anda tidak aktif atau telah ditangguhkan. Hubungi Administrator Tata Usaha.');
            }

            $this->redirect('/Tandain/login');
        }
    }

    public function adminCheck()
    {
        $this->authCheck();

        $role = $_SESSION['user']['role_name'] ?? '';
        $roleDisplay = $_SESSION['user']['role_display_name'] ?? '';

        if ($role !== 'admin_tu' && $roleDisplay !== 'Administrator Tata Usaha') {
            $this->redirect('/Tandain/dashboard');
        }
    }

    protected function setFlash($type, $message)
    {
        $_SESSION['flash'] = [
            'type' => $type,
            'message' => $message,
        ];
    }

    protected function getCsrfToken()
    {
        return csrfToken();
    }

    protected function verifyCsrfToken($token)
    {
        $sessionToken = $_SESSION['csrf_token'] ?? '';

        $isValid = is_string($token)
            && is_string($sessionToken)
            && $sessionToken !== ''
            && hash_equals($sessionToken, $token);

        return $isValid;
    }

    protected function getRateLimitRemainingSeconds($bucket, $key, $maxAttempts = 5, $windowSeconds = 900)
    {
        $remaining = 0;
        $attempts = $this->readRateLimitAttempts($bucket, $key, $windowSeconds);

        if (count($attempts) >= $maxAttempts) {
            $oldestRelevant = (int) $attempts[count($attempts) - $maxAttempts];
            $expiresAt = $oldestRelevant + $windowSeconds;
            $remaining = max(0, $expiresAt - time());
        }

        return $remaining;
    }

    protected function recordRateLimitFailure($bucket, $key, $windowSeconds = 900)
    {
        $attempts = $this->readRateLimitAttempts($bucket, $key, $windowSeconds);
        $attempts[] = time();

        $filePath = $this->getRateLimitFilePath($bucket, $key);

        if ($filePath !== '') {
            @file_put_contents($filePath, json_encode(array_values($attempts)), LOCK_EX);
        }

        return count($attempts);
    }

    protected function clearRateLimit($bucket, $key)
    {
        $filePath = $this->getRateLimitFilePath($bucket, $key);

        if ($filePath !== '' && is_file($filePath)) {
            @unlink($filePath);
        }
    }

    private function readRateLimitAttempts($bucket, $key, $windowSeconds)
    {
        $attempts = [];
        $filePath = $this->getRateLimitFilePath($bucket, $key);

        if ($filePath !== '' && is_file($filePath) && is_readable($filePath)) {
            $raw = @file_get_contents($filePath);
            $decoded = is_string($raw) ? json_decode($raw, true) : null;

            if (is_array($decoded)) {
                $cutoff = time() - $windowSeconds;

                foreach ($decoded as $timestamp) {
                    if (is_int($timestamp) && $timestamp > $cutoff) {
                        $attempts[] = $timestamp;
                    }
                }
            }
        }

        return $attempts;
    }

    private function getRateLimitFilePath($bucket, $key)
    {
        $dir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'tandain_rate_limit';
        $filePath = '';

        if (!is_dir($dir)) {
            @mkdir($dir, 0700, true);
        }

        if (is_dir($dir)) {
            $filePath = $dir . DIRECTORY_SEPARATOR . hash('sha256', $bucket . '|' . $key) . '.json';
        }

        return $filePath;
    }
}
