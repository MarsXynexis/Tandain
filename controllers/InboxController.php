<?php

class InboxController extends Controller
{
    public function index()
    {
        $this->authCheck();

        $data['title'] = 'Persetujuan Dokumen - Tandain';
        $data['active_menu'] = 'signed';
        $data['user'] = $_SESSION['user'];

        $documentSignerModel = $this->model('DocumentSigner');

        $data['documents'] = $documentSignerModel->getDocumentsBySignerId($data['user']['id']);

        $this->view('inbox/index', $data);
    }

    public function detail()
    {
        $this->authCheck();

        $data['title'] = 'Persetujuan Dokumen - Tandain';
        $data['active_menu'] = 'signed';
        $data['user'] = $_SESSION['user'];

        $documentSignerModel = $this->model('DocumentSigner');
        $documentId = trim($_GET['document_id'] ?? '');
        $document = ($documentId !== '') ? $documentSignerModel->getDetailDocumentById($documentId, $data['user']['id']) : null;
        $redirectUrl = '';
        $downloadFile = '';

        if (!$document) {
            $redirectUrl = '/Tandain/inbox';
        } elseif (($_GET['download'] ?? '') === 'signed') {
            $finalFilePath = $document['final_file_path'] ?? '';

            if (
                $document['status'] !== 'COMPLETED'
                || !is_string($finalFilePath)
                || !preg_match('/\Auploads\/(?:documents|signed)\/[A-Za-z0-9._-]+\.pdf\z/i', $finalFilePath)
            ) {
                $this->setFlash('error', 'Berkas Signed belum tersedia.');

                $redirectUrl = '/Tandain/inbox/detail?document_id=' . rawurlencode($documentId);
            } elseif (!is_file($finalFilePath) || !is_readable($finalFilePath)) {
                error_log('Signed document file is missing or unreadable for document ' . $documentId);

                $this->setFlash('error', 'Berkas Signed tidak dapat diunduh saat ini.');

                $redirectUrl = '/Tandain/inbox/detail?document_id=' . rawurlencode($documentId);
            } else {
                $downloadFile = $finalFilePath;
            }
        } else {
            $data['document'] = $document;
            $data['signers'] = $documentSignerModel->getSignerByDocumentId($documentId);
            $data['must_include_qr'] = $documentSignerModel->mustIncludeQrFromSigners($data['signers'], $data['user']['id']);

            foreach ($data['signers'] as &$signer) {
                if ($signer['signer_id'] === $data['user']['id']) {
                    $signaturePath = $signer['signer_signature_image_path'] ?? '';
                    $isValidSignaturePath = is_string($signaturePath)
                        && preg_match('/\Auploads\/signatures\/[A-Za-z0-9._-]+\.png\z/i', $signaturePath);

                    $signer['has_active_signature'] = $isValidSignaturePath && is_file($signaturePath);
                }
            }
            unset($signer);

            if (
                $data['document']['signer_status'] === 'CURRENT_TURN'
                && $data['document']['status'] === 'IN_PROGRESS'
            ) {
                $currentSigner = null;

                foreach ($data['signers'] as $signer) {
                    if ($signer['signer_id'] === $data['user']['id']) {
                        $currentSigner = $signer;
                        break;
                    }
                }

                $hasActiveCertificate = $currentSigner !== null && (int) ($currentSigner['has_active_cert'] ?? 0) === 1;
                $hasActiveSignature = $currentSigner !== null && !empty($currentSigner['has_active_signature']);
                $currentStampType = (string) ($currentSigner['stamp_type'] ?? $data['document']['signer_stamp_type'] ?? 'DUAL_DISPLAY');
                $requiresSignatureImage = $currentStampType !== 'QR_ONLY';
                $expiryTimestamp = !empty($data['document']['expires_at']) ? strtotime((string) $data['document']['expires_at']) : false;
                $isDocumentExpired = $expiryTimestamp !== false && date('Y-m-d', $expiryTimestamp) < date('Y-m-d');

                if ($isDocumentExpired) {
                    $data['signing_warning'] = 'Dokumen ini telah melewati batas kedaluwarsa (' . formatTanggalIndo($data['document']['expires_at']) . ') sehingga tidak dapat ditandatangani.';
                } elseif ($data['must_include_qr'] && $currentStampType === 'SIGNATURE_ONLY') {
                    $data['signing_warning'] = 'Dokumen wajib memuat minimal satu QR verifikasi. Pilih mode TTD + QR atau QR Saja sebelum menandatangani.';
                } elseif (!$hasActiveCertificate || ($requiresSignatureImage && !$hasActiveSignature)) {
                    $missingItems = [];

                    if (!$hasActiveCertificate) {
                        $missingItems[] = 'sertifikat TTE aktif';
                    }

                    if ($requiresSignatureImage && !$hasActiveSignature) {
                        $missingItems[] = 'gambar tanda tangan aktif';
                    }

                    if ($hasActiveCertificate && $requiresSignatureImage && !$hasActiveSignature) {
                        $data['signing_warning'] = 'Untuk menyetujui dokumen, lengkapi gambar tanda tangan aktif terlebih dahulu atau pilih mode QR Saja.';
                    } else {
                        $data['signing_warning'] = 'Untuk menyetujui dokumen, lengkapi terlebih dahulu ' . implode(' dan ', $missingItems) . '.';
                    }
                }
            }

            $data['stamp_csrf_token'] = $this->getCsrfToken();
        }

        if ($redirectUrl !== '') {
            $this->redirect($redirectUrl);
        } elseif ($downloadFile !== '') {
            header('Content-Type: application/pdf');
            header('Content-Length: ' . filesize($downloadFile));
            header('Content-Disposition: attachment; filename="signed-document-' . rawurlencode($documentId) . '.pdf"');
            header('X-Content-Type-Options: nosniff');

            readfile($downloadFile);

            exit;
        } else {
            $this->view('inbox/detail', $data);
        }
    }

    public function updateStampType()
    {
        $this->authCheck();

        $documentIdInput = $_POST['document_id'] ?? '';
        $documentId = is_string($documentIdInput) ? trim($documentIdInput) : '';
        $stampType = $_POST['stamp_type'] ?? '';
        $csrfToken = $_POST['csrf_token'] ?? '';
        $redirectUrl = '/Tandain/inbox';

        if (
            $_SERVER['REQUEST_METHOD'] !== 'POST'
            || $documentId === ''
            || !in_array($stampType, ['SIGNATURE_ONLY', 'DUAL_DISPLAY', 'QR_ONLY'], true)
            || !$this->verifyCsrfToken($csrfToken)
        ) {
            $this->setFlash('error', 'Pilihan tanda tangan tidak valid. Silakan coba lagi.');
        } else {
            $documentSignerModel = $this->model('DocumentSigner');
            $document = $documentSignerModel->getDetailDocumentById($documentId, $_SESSION['user']['id']);

            if (!$document || $document['signer_status'] !== 'CURRENT_TURN') {
                $this->setFlash('error', 'Pilihan tanda tangan hanya dapat diubah saat dokumen menunggu giliran Anda.');
            } else {
                $redirectUrl = '/Tandain/inbox/detail?document_id=' . rawurlencode($documentId);

                if ($stampType === 'SIGNATURE_ONLY' && $documentSignerModel->mustIncludeQr($documentId, $_SESSION['user']['id'])) {
                    $this->setFlash('error', 'Dokumen wajib memuat minimal satu QR verifikasi. Pilih mode TTD + QR atau QR Saja.');
                } elseif ($document['signer_stamp_type'] !== $stampType) {
                    if ($documentSignerModel->updateStampType($documentId, $_SESSION['user']['id'], $stampType)) {
                        $this->setFlash('success', 'Pilihan tanda tangan berhasil diperbarui.');
                    } else {
                        $this->setFlash('error', 'Gagal menyimpan pilihan tanda tangan. Silakan coba lagi.');
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    public function agree()
    {
        $this->authCheck();

        $documentIdInput = $_POST['document_id'] ?? '';
        $documentId = is_string($documentIdInput) ? trim($documentIdInput) : '';
        $passphrase = $_POST['passphrase'] ?? '';
        $csrfToken = $_POST['csrf_token'] ?? '';
        $redirectUrl = '/Tandain/inbox';

        if (
            $_SERVER['REQUEST_METHOD'] !== 'POST'
            || $documentId === ''
            || !is_string($passphrase)
            || !$this->verifyCsrfToken($csrfToken)
        ) {
            $this->setFlash('error', 'Permintaan tidak valid. Silakan coba lagi.');
        } else {
            $redirectUrl = '/Tandain/inbox/detail?document_id=' . rawurlencode($documentId);
            $rateLimitKey = (string) $_SESSION['user']['id'];
            $remainingSeconds = $this->getRateLimitRemainingSeconds('passphrase', $rateLimitKey, 5, 900);

            if ($remainingSeconds > 0) {
                $remainingMinutes = (int) ceil($remainingSeconds / 60);

                $this->setFlash('error', 'Terlalu banyak percobaan passphrase salah. Coba lagi dalam ' . $remainingMinutes . ' menit.');
            } else {
                $documentSignerModel = $this->model('DocumentSigner');
                $result = null;

                try {
                    $result = $documentSignerModel->agreeDocument($documentId, $_SESSION['user']['id'], $passphrase);
                } catch (Throwable $exception) {
                    error_log('Inbox signature failed for document ' . $documentId . ': ' . $exception->getMessage());

                    $errorMessage = 'Terjadi kesalahan saat menyetujui dokumen. Silakan coba lagi.';

                    if ($exception instanceof \setasign\Fpdi\FpdiException) {
                        $errorMessage = PDFStamper::describePdfException($exception);
                    }

                    $this->setFlash('error', $errorMessage);
                }

                if (is_array($result)) {
                    if (!$result['ok']) {
                        if (($result['code'] ?? '') === 'WRONG_PASSPHRASE') {
                            $attempts = $this->recordRateLimitFailure('passphrase', $rateLimitKey, 900);

                            if ($attempts >= 5) {
                                $this->setFlash('error', 'Passphrase sertifikat salah 5 kali berturut-turut. Penandatanganan dikunci sementara selama 15 menit.');
                            } else {
                                $this->setFlash('error', 'Passphrase sertifikat tidak benar. Sisa percobaan: ' . (5 - $attempts) . '.');
                            }
                        } else {
                            $this->setFlash('error', $result['message']);
                        }
                    } else {
                        $this->clearRateLimit('passphrase', $rateLimitKey);

                        $this->setFlash(
                            'success',
                            $result['completed']
                                ? 'Tanda tangan digital berhasil dibubuhkan. Proses dokumen telah selesai.'
                                : 'Tanda tangan digital berhasil dibubuhkan. Dokumen diteruskan ke penandatangan berikutnya.'
                        );

                        $redirectUrl = '/Tandain/inbox/';
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    public function reject()
    {
        $this->authCheck();

        $documentIdInput = $_POST['document_id'] ?? '';
        $documentId = is_string($documentIdInput) ? trim($documentIdInput) : '';
        $reasonInput = $_POST['rejection_reason'] ?? '';
        $reason = is_string($reasonInput) ? trim($reasonInput) : '';
        $csrfToken = $_POST['csrf_token'] ?? '';
        $redirectUrl = '/Tandain/inbox';

        if (
            $_SERVER['REQUEST_METHOD'] !== 'POST'
            || $documentId === ''
            || !$this->verifyCsrfToken($csrfToken)
        ) {
            $this->setFlash('error', 'Permintaan tidak valid. Silakan coba lagi.');
        } else {
            $redirectUrl = '/Tandain/inbox/detail?document_id=' . rawurlencode($documentId);

            if ($reason === '' || strlen($reason) > 1000) {
                $this->setFlash('error', 'Alasan penolakan wajib diisi dan maksimal 1000 karakter.');
            } else {
                $documentSignerModel = $this->model('DocumentSigner');
                $result = null;

                try {
                    $result = $documentSignerModel->rejectDocument($documentId, $_SESSION['user']['id'], $reason);
                } catch (Throwable $exception) {
                    error_log('Inbox rejection failed for document ' . $documentId . ': ' . $exception->getMessage());

                    $this->setFlash('error', 'Terjadi kesalahan saat menolak dokumen. Silakan coba lagi.');
                }

                if (is_array($result)) {
                    if (!$result['ok']) {
                        $this->setFlash('error', $result['message']);
                    } else {
                        $this->setFlash('success', 'Dokumen berhasil ditolak dan alasan telah dicatat.');
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    public function file($documentId = null)
    {
        $this->authCheck();

        $documentId = trim((string) ($documentId ?? ''));
        $userId = $_SESSION['user']['id'];
        $documentSignerModel = $this->model('DocumentSigner');
        $document = ($documentId !== '') ? $documentSignerModel->getDetailDocumentById($documentId, $userId) : null;
        $version = $_GET['version'] ?? 'latest';
        $relativePath = '';

        if ($document) {
            if ($version === 'original') {
                if (($document['requester_id'] ?? null) === $userId || empty($_GET['download'])) {
                    $relativePath = ltrim((string) ($document['original_file_path'] ?? ''), '/');
                }
            } elseif (!empty($document['final_file_path'])) {
                $relativePath = ltrim((string) $document['final_file_path'], '/');
            } else {
                $relativePath = ltrim((string) ($document['original_file_path'] ?? ''), '/');
            }
        }

        if (
            !$document
            || !preg_match('/\Auploads\/(?:documents|signed)\/[A-Za-z0-9._-]+\.pdf\z/i', $relativePath)
            || !is_file($relativePath)
            || !is_readable($relativePath)
        ) {
            http_response_code(404);
        } else {
            header('Content-Type: application/pdf');
            header('Content-Length: ' . filesize($relativePath));
            header('X-Content-Type-Options: nosniff');

            if (!empty($_GET['download'])) {
                $prefix = ($version === 'original') ? 'original-' : 'signed-document-';
                header('Content-Disposition: attachment; filename="' . $prefix . rawurlencode($document['id']) . '.pdf"');
            }

            readfile($relativePath);
        }

        exit;
    }

}
