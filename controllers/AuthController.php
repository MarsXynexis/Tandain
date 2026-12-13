<?php

use League\OAuth2\Client\Provider\Google;

class AuthController extends Controller
{
    public function index()
    {
        if (isset($_SESSION['user'])) {
            $this->redirect('/Tandain/dashboard');
        } else {
            $data['title'] = 'Login - Tandain';
            $data['error'] = '';
            $data['username'] = '';
            $data['csrf_token'] = $this->getCsrfToken();
            $data['turnstile_site_key'] = $this->getTurnstileKeys()['site_key'];

            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                $username = trim($_POST['username'] ?? $_POST['email'] ?? '');
                $password = trim($_POST['password'] ?? '');
                $csrfToken = $_POST['csrf_token'] ?? '';
                $data['username'] = $username;
                $rateLimitKey = strtolower($username) . '|' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown');

                if (!$this->verifyCsrfToken($csrfToken)) {
                    $data['error'] = 'Sesi formulir tidak valid. Silakan muat ulang halaman.';
                } elseif (empty($username) || empty($password)) {
                    $data['error'] = 'Data tidak boleh kosong.';
                } elseif (!$this->verifyTurnstileToken($_POST['cf-turnstile-response'] ?? '')) {
                    $data['error'] = 'Verifikasi captcha gagal. Silakan coba lagi.';
                } else {
                    $remainingSeconds = $this->getRateLimitRemainingSeconds('login', $rateLimitKey, 5, 900);

                    if ($remainingSeconds > 0) {
                        $remainingMinutes = (int) ceil($remainingSeconds / 60);
                        $data['error'] = 'Terlalu banyak percobaan login gagal. Coba lagi dalam ' . $remainingMinutes . ' menit.';
                    } else {
                        $userModel = $this->model('User');
                        $user = $userModel->findByUsername($username);

                        if ($user && !empty($user['password_hash']) && password_verify($password, $user['password_hash'])) {
                            if ($user['status'] !== 'ACTIVE') {
                                $data['error'] = 'Akun Anda ditangguhkan. Hubungi Administrator Tata Usaha.';
                            } else {
                                $this->clearRateLimit('login', $rateLimitKey);
                                $this->establishUserSession($user);

                                $this->redirect('/Tandain/dashboard');
                            }
                        } else {
                            $attempts = $this->recordRateLimitFailure('login', $rateLimitKey, 900);

                            if ($attempts >= 5) {
                                $data['error'] = 'Terlalu banyak percobaan login gagal. Akun dikunci sementara selama 15 menit.';
                            } else {
                                $data['error'] = 'Email atau password salah. Sisa percobaan: ' . (5 - $attempts) . '.';
                            }
                        }
                    }
                }
            }

            $this->view('auth/login', $data);
        }
    }

    public function google()
    {
        $redirectUrl = '/Tandain/login';
        $provider = $this->getGoogleProvider();

        if (isset($_SESSION['user'])) {
            $redirectUrl = '/Tandain/dashboard';
        } elseif (!$provider) {
            $this->setFlash('error', 'Konfigurasi Google OAuth belum diatur pada file .env.');
        } else {
            $redirectUrl = $provider->getAuthorizationUrl(['prompt' => 'select_account']);

            $_SESSION['google_oauth_state'] = $provider->getState();
        }

        $this->redirect($redirectUrl);
    }

    public function googleCallback()
    {
        $redirectUrl = '/Tandain/login';
        $provider = $this->getGoogleProvider();
        $sessionState = $_SESSION['google_oauth_state'] ?? '';
        $requestState = $_GET['state'] ?? '';
        $code = $_GET['code'] ?? '';

        // State OAuth2 bersifat sekali pakai (langsung dihapus) untuk mencegah serangan CSRF/replay pada callback.
        unset($_SESSION['google_oauth_state']);

        if (isset($_SESSION['user'])) {
            $redirectUrl = '/Tandain/dashboard';
        } elseif (!$provider || empty($code) || empty($sessionState) || $requestState !== $sessionState) {
            $this->setFlash('error', 'Login Google gagal atau dibatalkan.');
        } else {
            try {
                $token = $provider->getAccessToken('authorization_code', ['code' => $code]);
                $googleUser = $provider->getResourceOwner($token);
                $email = strtolower(trim((string) $googleUser->getEmail()));

                // Kebijakan sistem: login Google hanya diizinkan untuk akun civitas yang sudah terdaftar dan ACTIVE.
                $userModel = $this->model('User');
                $user = $userModel->findByEmail($email);

                if (!$user) {
                    $this->setFlash('error', 'Email ' . $email . ' tidak terdaftar di sistem Tandain.');
                } elseif ($user['status'] !== 'ACTIVE') {
                    $this->setFlash('error', 'Akun Anda ditangguhkan. Hubungi Administrator Tata Usaha.');
                } else {
                    $this->establishUserSession($user);

                    $redirectUrl = '/Tandain/dashboard';
                }
            } catch (Exception $e) {
                $this->setFlash('error', 'Gagal memverifikasi akun Google.');
            }
        }

        $this->redirect($redirectUrl);
    }

    public function logout()
    {
        $redirectUrl = isset($_SESSION['user']) ? '/Tandain/dashboard' : '/Tandain/login';

        if ($_SERVER['REQUEST_METHOD'] === 'POST' && $this->verifyCsrfToken($_POST['csrf_token'] ?? '')) {
            unset($_SESSION['user']);

            session_destroy();

            $redirectUrl = '/Tandain/login';
        }

        $this->redirect($redirectUrl);
    }

    /**
     * Membuat sesi login baru dengan regenerasi session ID dan rotasi token CSRF untuk mencegah session fixation.
     */
    private function establishUserSession($user)
    {
        session_regenerate_id(true);

        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        $_SESSION['user'] = [
            'id' => $user['id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
            'role_id' => $user['role_id'],
            'role_name' => $user['role_name'],
            'position' => $user['position'],
            'study_program' => $user['study_program'] ?? null,
            'role_display_name' => $user['role_display_name'],
        ];
    }

    private function getTurnstileKeys()
    {
        $env = is_file('.env') ? (parse_ini_file('.env') ?: []) : [];

        return [
            'site_key' => trim($env['TURNSTILE_SITE_KEY'] ?? ''),
            'secret_key' => trim($env['TURNSTILE_SECRET_KEY'] ?? ''),
        ];
    }

    private function verifyTurnstileToken($token)
    {
        $secretKey = $this->getTurnstileKeys()['secret_key'];
        $isValid = false;

        if ($secretKey === '') {
            $isValid = true;
        } elseif (is_string($token) && $token !== '') {
            $curl = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');

            curl_setopt_array($curl, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => http_build_query([
                    'secret' => $secretKey,
                    'response' => $token,
                    'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '',
                ]),
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => 10,
            ]);

            $response = curl_exec($curl);
            curl_close($curl);

            $result = is_string($response) ? json_decode($response, true) : null;
            $isValid = is_array($result) && !empty($result['success']);
        }

        return $isValid;
    }

    private function getGoogleProvider()
    {
        $env = is_file('.env') ? (parse_ini_file('.env') ?: []) : [];
        $baseUrl = rtrim(trim($env['APP_URL'] ?? ''), '/');
        $clientId = trim($env['GOOGLE_CLIENT_ID'] ?? '');
        $clientSecret = trim($env['GOOGLE_CLIENT_SECRET'] ?? '');
        $redirectUri = trim($env['GOOGLE_REDIRECT_URI'] ?? '');
        $provider = null;

        if ($redirectUri === '' && $baseUrl !== '') {
            $redirectUri = $baseUrl . '/auth/googleCallback';
        }

        if ($clientId !== '' && $clientSecret !== '' && $redirectUri !== '') {
            $provider = new Google([
                'clientId' => $clientId,
                'clientSecret' => $clientSecret,
                'redirectUri' => $redirectUri,
            ]);
        }

        return $provider;
    }
}
