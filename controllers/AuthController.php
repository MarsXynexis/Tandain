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
                } elseif (!$this->verifyLoginCaptcha($_POST['captcha'] ?? '')) {
                    $data['error'] = 'Kode captcha salah. Silakan coba lagi.';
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

    public function captcha()
    {
        $characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $code = '';

        for ($i = 0; $i < 5; $i++) {
            $code .= $characters[random_int(0, strlen($characters) - 1)];
        }

        $_SESSION['login_captcha'] = $code;

        $width = 180;
        $height = 56;
        $image = imagecreatetruecolor($width, $height);
        $background = imagecolorallocate($image, 241, 245, 249);

        imagefilledrectangle($image, 0, 0, $width, $height, $background);

        for ($i = 0; $i < 7; $i++) {
            $lineColor = imagecolorallocate($image, random_int(140, 200), random_int(150, 205), random_int(170, 220));

            imageline($image, random_int(0, $width), random_int(0, $height), random_int(0, $width), random_int(0, $height), $lineColor);
        }

        foreach (str_split($code) as $index => $character) {
            $glyph = imagecreatetruecolor(10, 16);
            $glyphBackground = imagecolorallocate($glyph, 241, 245, 249);
            $glyphColor = imagecolorallocate($glyph, random_int(0, 40), random_int(40, 80), random_int(100, 150));

            imagefilledrectangle($glyph, 0, 0, 10, 16, $glyphBackground);
            imagestring($glyph, 5, 1, 0, $character, $glyphColor);

            $scaled = imagecreatetruecolor(24, 38);

            imagecopyresized($scaled, $glyph, 0, 0, 0, 0, 24, 38, 10, 16);

            $rotated = imagerotate($scaled, random_int(-22, 22), imagecolorallocate($scaled, 241, 245, 249));

            imagecolortransparent($rotated, imagecolorallocate($rotated, 241, 245, 249));
            imagecopy($image, $rotated, 14 + ($index * 31) + random_int(-3, 3), random_int(2, 10), 0, 0, imagesx($rotated), imagesy($rotated));

            imagedestroy($glyph);
            imagedestroy($scaled);
            imagedestroy($rotated);
        }

        for ($i = 0; $i < 140; $i++) {
            $dotColor = imagecolorallocate($image, random_int(90, 180), random_int(100, 190), random_int(120, 200));

            imagesetpixel($image, random_int(0, $width - 1), random_int(0, $height - 1), $dotColor);
        }

        for ($i = 0; $i < 2; $i++) {
            $strikeColor = imagecolorallocate($image, random_int(30, 80), random_int(60, 100), random_int(120, 160));

            imageline($image, 0, random_int(14, $height - 14), $width, random_int(14, $height - 14), $strikeColor);
        }

        imagefilter($image, IMG_FILTER_GAUSSIAN_BLUR);

        header('Content-Type: image/png');
        header('Cache-Control: no-store, no-cache, must-revalidate');
        header('X-Content-Type-Options: nosniff');

        imagepng($image);
        imagedestroy($image);
    }

    private function verifyLoginCaptcha($answer)
    {
        $expectedCode = (string) ($_SESSION['login_captcha'] ?? '');
        $givenCode = is_string($answer) ? strtoupper(trim($answer)) : '';

        unset($_SESSION['login_captcha']);

        return $expectedCode !== '' && hash_equals($expectedCode, $givenCode);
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
