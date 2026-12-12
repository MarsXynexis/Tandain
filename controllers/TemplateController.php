<?php

class TemplateController extends Controller
{
    public function index()
    {
        $this->adminCheck();

        $templateModel = $this->model('DocumentTemplate');

        $search = trim($_GET['search'] ?? '');
        $status = trim($_GET['status'] ?? 'all');

        if (!in_array($status, ['all', 'active', 'inactive'], true)) {
            $status = 'all';
        }

        $data['title'] = 'Template Surat - Tandain';
        $data['active_menu'] = 'templates';
        $data['user'] = $_SESSION['user'];
        $data['templates'] = $templateModel->attachSignatureSlotDetails($templateModel->getAllTemplates($search, $status), $this->model('User'));
        $data['stats'] = $templateModel->getTemplateStatistics();
        $data['search'] = $search;
        $data['current_status'] = $status;
        $data['csrf_token'] = $this->getCsrfToken();

        $this->view('template/index', $data);
    }

    public function create()
    {
        $this->adminCheck();

        $old = $_SESSION['template_old'] ?? null;

        unset($_SESSION['template_old']);

        if (is_array($old) && $this->hasUnsafeHtml((string) ($old['html_content'] ?? ''))) {
            $old['html_content'] = '';
        }

        $rawSlots = is_array($old['signature_slots'] ?? null) ? $old['signature_slots'] : [];
        $signatureSlots = $this->enrichSignatureSlots($rawSlots);

        $data['title'] = 'Buat Template Surat - Tandain';
        $data['active_menu'] = 'templates';
        $data['user'] = $_SESSION['user'];
        $data['old'] = $old;
        $data['schemaFields'] = is_array($old['schema_fields'] ?? null) ? $old['schema_fields'] : [];
        $data['signatureSlots'] = $signatureSlots;
        $data['csrf_token'] = $this->getCsrfToken();

        $this->view('template/create', $data);
    }

    public function store()
    {
        $this->adminCheck();

        $redirectUrl = '/Tandain/template';

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            if (!$this->verifyCsrfToken($_POST['csrf_token'] ?? '')) {
                $this->setFlash('error', 'Sesi formulir tidak valid. Silakan muat ulang halaman dan coba lagi.');

                $redirectUrl = '/Tandain/template/create';
            } else {
                $templateModel = $this->model('DocumentTemplate');
                $parsed = $this->parseAndValidateSubmission($templateModel);

                if ($parsed['error'] !== '') {
                    $this->setFlash('error', $parsed['error']);

                    $_SESSION['template_old'] = $parsed['old'];

                    $redirectUrl = '/Tandain/template/create';
                } else {
                    $payload = $parsed['payload'];
                    $payload['created_by'] = $_SESSION['user']['id'];

                    $createdId = $templateModel->createTemplate($payload);

                    if ($createdId) {
                        $this->setFlash('success', 'Template "' . $payload['title'] . '" berhasil ditambahkan.');

                        $redirectUrl = '/Tandain/template';
                    } else {
                        $this->setFlash('error', 'Gagal menyimpan template surat.');

                        $_SESSION['template_old'] = $parsed['old'];

                        $redirectUrl = '/Tandain/template/create';
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    public function edit($id = null)
    {
        $this->adminCheck();

        $templateModel = $this->model('DocumentTemplate');
        $template = !empty($id) ? $templateModel->getTemplateById($id) : null;

        if (empty($template)) {
            $this->setFlash('error', 'Template surat tidak ditemukan.');

            $this->redirect('/Tandain/template');
        } else {
            $old = $_SESSION['template_old'] ?? null;

            unset($_SESSION['template_old']);

            $decodedSchema = json_decode($template['placeholders_schema'] ?? '[]', true);
            $schemaFields = is_array($decodedSchema) ? $decodedSchema : [];
            $decodedSlots = json_decode($template['signature_slots'] ?? '[]', true);
            $rawSlots = is_array($decodedSlots) ? $decodedSlots : [];

            if (is_array($old) && ($old['id'] ?? '') === $template['id']) {
                $template['title'] = $old['title'];
                $template['template_code'] = $old['template_code'];
                $template['description'] = $old['description'];
                $submittedHtml = (string) ($old['html_content'] ?? '');

                if (!$this->hasUnsafeHtml($submittedHtml)) {
                    $template['html_content'] = $submittedHtml;
                }

                $template['is_active'] = $old['is_active'];
                $schemaFields = $old['schema_fields'];
                $rawSlots = is_array($old['signature_slots'] ?? null) ? $old['signature_slots'] : [];
            }

            $data['title'] = 'Ubah Template Surat - Tandain';
            $data['active_menu'] = 'templates';
            $data['user'] = $_SESSION['user'];
            $data['template'] = $template;
            $data['schemaFields'] = $schemaFields;
            $data['signatureSlots'] = $this->enrichSignatureSlots($rawSlots);
            $data['csrf_token'] = $this->getCsrfToken();

            $this->view('template/edit', $data);
        }
    }

    public function update($id = null)
    {
        $this->adminCheck();

        $redirectUrl = '/Tandain/template';

        if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($id)) {
            if (!$this->verifyCsrfToken($_POST['csrf_token'] ?? '')) {
                $this->setFlash('error', 'Sesi formulir tidak valid. Silakan muat ulang halaman dan coba lagi.');

                $redirectUrl = '/Tandain/template/edit/' . rawurlencode((string) $id);
            } else {
                $templateModel = $this->model('DocumentTemplate');
                $existing = $templateModel->getTemplateById($id);

                if (empty($existing)) {
                    $this->setFlash('error', 'Template surat tidak ditemukan.');
                } else {
                    $parsed = $this->parseAndValidateSubmission($templateModel, $id, (string) ($existing['html_content'] ?? ''));

                    if ($parsed['error'] !== '') {
                        $this->setFlash('error', $parsed['error']);

                        $oldData = $parsed['old'];
                        $oldData['id'] = $id;

                        $_SESSION['template_old'] = $oldData;

                        $redirectUrl = '/Tandain/template/edit/' . rawurlencode((string) $id);
                    } else {
                        $updated = $templateModel->updateTemplate($id, $parsed['payload']);

                        if ($updated) {
                            $this->setFlash('success', 'Template "' . $parsed['payload']['title'] . '" berhasil diperbarui.');

                            $redirectUrl = '/Tandain/template';
                        } else {
                            $this->setFlash('error', 'Gagal memperbarui template surat.');

                            $oldData = $parsed['old'];
                            $oldData['id'] = $id;

                            $_SESSION['template_old'] = $oldData;

                            $redirectUrl = '/Tandain/template/edit/' . rawurlencode((string) $id);
                        }
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    public function toggle($id = null)
    {
        $this->adminCheck();

        $redirectUrl = '/Tandain/template';

        if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($id)) {
            if (!$this->verifyCsrfToken($_POST['csrf_token'] ?? '')) {
                $this->setFlash('error', 'Sesi formulir tidak valid. Silakan coba kembali.');
            } else {
                $templateModel = $this->model('DocumentTemplate');
                $template = $templateModel->getTemplateById($id);

                if (empty($template)) {
                    $this->setFlash('error', 'Template surat tidak ditemukan.');
                } else {
                    $toggled = $templateModel->toggleStatus($id);

                    if ($toggled) {
                        $isCurrentlyActive = ($template['is_active'] === true || $template['is_active'] === 't' || $template['is_active'] === '1' || $template['is_active'] === 1);
                        $statusLabel = $isCurrentlyActive ? 'dinonaktifkan' : 'diaktifkan';

                        $this->setFlash('success', 'Template "' . $template['title'] . '" berhasil ' . $statusLabel . '.');
                    } else {
                        $this->setFlash('error', 'Gagal mengubah status template surat.');
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    public function delete($id = null)
    {
        $this->adminCheck();

        $redirectUrl = '/Tandain/template';

        if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($id)) {
            if (!$this->verifyCsrfToken($_POST['csrf_token'] ?? '')) {
                $this->setFlash('error', 'Sesi formulir tidak valid. Silakan coba kembali.');
            } else {
                $templateModel = $this->model('DocumentTemplate');
                $template = $templateModel->getTemplateById($id);

                if (empty($template)) {
                    $this->setFlash('error', 'Template surat tidak ditemukan.');
                } else {
                    $deleted = $templateModel->deleteTemplate($id);

                    if ($deleted) {
                        $this->setFlash('success', 'Template "' . $template['title'] . '" berhasil dihapus.');
                    } else {
                        $this->setFlash('error', 'Gagal menghapus template surat.');
                    }
                }
            }
        }

        $this->redirect($redirectUrl);
    }

    private function parseAndValidateSubmission($templateModel, $excludeId = null, $fallbackHtml = '')
    {
        $title = trim((string) ($_POST['title'] ?? ''));
        $templateCode = strtoupper(trim((string) ($_POST['template_code'] ?? '')));
        $description = trim((string) ($_POST['description'] ?? ''));
        $rawHtmlContent = (string) ($_POST['html_content'] ?? '');
        $cleanedHtmlContent = preg_replace('/\{\{\s*kolom_ttd_[1-9][0-9]*\s*\}\}/i', '', $rawHtmlContent);
        $htmlContent = trim((string) ($cleanedHtmlContent ?? $rawHtmlContent));
        $isActive = !empty($_POST['is_active']) && $_POST['is_active'] !== '0';

        $schemaResult = $this->parseSchemaFieldsFromPost();
        $slotsResult = $this->parseSignatureSlotsFromPost();
        $hasUnsafeHtml = $this->hasUnsafeHtml($htmlContent);
        $error = '';

        if ($title === '') {
            $error = 'Judul template surat wajib diisi.';
        } elseif (mb_strlen($title) > 200) {
            $error = 'Judul template maksimal 200 karakter.';
        } elseif ($templateCode === '') {
            $error = 'Kode template wajib diisi.';
        } elseif (mb_strlen($templateCode) > 50) {
            $error = 'Kode template maksimal 50 karakter.';
        } elseif (!preg_match('/^[A-Z0-9_-]+$/', $templateCode)) {
            $error = 'Kode template hanya boleh berisi huruf kapital, angka, tanda hubung (-), atau garis bawah (_).';
        } elseif ($templateModel->isCodeExists($templateCode, $excludeId)) {
            $error = 'Kode template "' . $templateCode . '" sudah digunakan.';
        } elseif ($htmlContent === '') {
            $error = 'Konten HTML surat wajib diisi.';
        } elseif ($hasUnsafeHtml) {
            $error = 'Konten HTML surat mengandung tag atau atribut berbahaya yang tidak diizinkan.';
        } elseif ($schemaResult['error'] !== '') {
            $error = $schemaResult['error'];
        } elseif ($slotsResult['error'] !== '') {
            $error = $slotsResult['error'];
        }

        $schemaJson = json_encode($schemaResult['fields'], JSON_UNESCAPED_UNICODE);
        $slotsJson = json_encode($slotsResult['slots'], JSON_UNESCAPED_UNICODE);
        $safeOldHtml = $hasUnsafeHtml ? (string) $fallbackHtml : $htmlContent;

        $result = [
            'error' => $error,
            'payload' => [
                'template_code' => $templateCode,
                'title' => $title,
                'description' => $description,
                'html_content' => $htmlContent,
                'placeholders_schema' => $schemaJson !== false ? $schemaJson : '[]',
                'signature_slots' => $slotsJson !== false ? $slotsJson : '[]',
                'is_active' => $isActive,
            ],
            'old' => [
                'template_code' => $templateCode,
                'title' => $title,
                'description' => $description,
                'html_content' => $safeOldHtml,
                'is_active' => $isActive,
                'schema_fields' => $schemaResult['fields'],
                'signature_slots' => $slotsResult['slots'],
            ],
        ];

        return $result;
    }

    private function enrichSignatureSlots(array $slots)
    {
        $fixedIds = [];

        foreach ($slots as $slot) {
            if (($slot['mode'] ?? '') === 'FIXED' && !empty($slot['signer_id']) && isValidUuid($slot['signer_id'])) {
                $fixedIds[] = $slot['signer_id'];
            }
        }

        $profiles = [];

        if (!empty($fixedIds)) {
            $userModel = $this->model('User');
            $profiles = $userModel->getSignerProfilesByIds($fixedIds);
        }

        $enriched = [];

        foreach ($slots as $index => $slot) {
            $slotNumber = (int) ($slot['slot'] ?? ($index + 1));
            $mode = ($slot['mode'] ?? 'REQUESTER') === 'FIXED' ? 'FIXED' : 'REQUESTER';
            $signerId = ($mode === 'FIXED' && !empty($slot['signer_id'])) ? (string) $slot['signer_id'] : null;
            $signerData = null;

            if ($signerId !== null && isset($profiles[$signerId])) {
                $profile = $profiles[$signerId];
                $signerData = [
                    'id' => $profile['id'],
                    'full_name' => $profile['full_name'],
                    'email' => $profile['email'],
                    'identity_number' => $profile['identity_number'],
                    'position' => $profile['position'] ?? '',
                    'study_program' => $profile['study_program'] ?? '',
                    'role_display_name' => $profile['role_display_name'] ?? '',
                    'is_assignable' => !empty($profile['is_assignable']),
                ];
            }

            $hasPosition = isset($slot['x'], $slot['y_offset'])
                && is_numeric($slot['x'])
                && is_numeric($slot['y_offset']);
            $slotX = $hasPosition ? round((float) $slot['x'], 6) : null;
            $slotYOffset = $hasPosition ? round((float) $slot['y_offset'], 2) : null;

            $enriched[] = [
                'slot' => $slotNumber,
                'label' => trim((string) ($slot['label'] ?? '')),
                'mode' => $mode,
                'signer_id' => $signerId,
                'allow_self' => $mode === 'REQUESTER' && (($slot['allow_self'] ?? false) === true),
                'x' => $slotX,
                'y_offset' => $slotYOffset,
                'signer' => $signerData,
            ];
        }

        return $enriched;
    }

    private function parseSignatureSlotsFromPost()
    {
        $rawJson = (string) ($_POST['signature_slots_json'] ?? '[]');
        $decoded = json_decode($rawJson, true);
        $slots = [];
        $fixedSignerIds = [];
        $slotBoxes = [];
        $error = '';
        $slotDimensions = PDFStamper::getReferenceSlotDimensionsMm();
        $pageWidthMm = 210.0;
        $slotWidthMm = (float) $slotDimensions['width'];
        $slotHeightMm = (float) $slotDimensions['height'];

        if (!is_array($decoded) || count($decoded) === 0) {
            $error = 'Template wajib memiliki minimal satu slot tanda tangan.';
        } else {
            $expectedNumber = 1;

            foreach ($decoded as $item) {
                $slotNumber = is_array($item) ? (int) ($item['slot'] ?? 0) : 0;
                $label = is_array($item) ? trim((string) ($item['label'] ?? '')) : '';
                $mode = is_array($item) ? strtoupper(trim((string) ($item['mode'] ?? ''))) : '';
                $rawSignerId = is_array($item) ? trim((string) ($item['signer_id'] ?? '')) : '';
                $signerId = ($mode === 'FIXED' && $rawSignerId !== '') ? $rawSignerId : null;
                $allowSelf = $mode === 'REQUESTER' && is_array($item) && !empty($item['allow_self']);
                $rawX = is_array($item) ? ($item['x'] ?? null) : null;
                $rawYOffset = is_array($item) ? ($item['y_offset'] ?? null) : null;
                $hasNumericX = is_numeric($rawX) && is_finite((float) $rawX);
                $hasNumericY = is_numeric($rawYOffset) && is_finite((float) $rawYOffset);
                $slotX = $hasNumericX ? round((float) $rawX, 6) : null;
                $slotYOffset = $hasNumericY ? round((float) $rawYOffset, 2) : null;

                if ($error === '') {
                    if ($slotNumber !== $expectedNumber) {
                        $error = 'Nomor slot tanda tangan harus berurutan mulai dari 1 hingga ' . count($decoded) . '.';
                    } elseif ($label === '') {
                        $error = 'Label jabatan pada Slot TTD ' . $expectedNumber . ' wajib diisi.';
                    } elseif (mb_strlen($label) > 100) {
                        $error = 'Label jabatan pada Slot TTD ' . $expectedNumber . ' maksimal 100 karakter.';
                    } elseif (!in_array($mode, ['FIXED', 'REQUESTER'], true)) {
                        $error = 'Tipe penandatangan pada Slot TTD ' . $expectedNumber . ' tidak valid.';
                    } elseif ($mode === 'FIXED' && ($signerId === null || !isValidUuid($signerId))) {
                        $error = 'Penandatangan tetap pada Slot TTD ' . $expectedNumber . ' wajib dipilih.';
                    } elseif ($mode === 'FIXED' && in_array($signerId, $fixedSignerIds, true)) {
                        $error = 'Penandatangan yang sama tidak boleh ditempatkan pada lebih dari satu slot.';
                    } elseif (!$hasNumericX || !$hasNumericY) {
                        $error = 'Kotak TTD ' . $expectedNumber . ' belum ditempatkan pada lembar surat.';
                    } elseif ($slotX < 0.0 || $slotX > 1.0) {
                        $error = 'Posisi horizontal Kotak TTD ' . $expectedNumber . ' berada di luar batas halaman.';
                    } elseif ($slotYOffset < -3000.0 || $slotYOffset > 500.0) {
                        $error = 'Posisi vertikal Kotak TTD ' . $expectedNumber . ' berada di luar batas halaman.';
                    }
                }

                if ($mode === 'FIXED' && $signerId !== null) {
                    $fixedSignerIds[] = $signerId;
                }

                if ($hasNumericX && $hasNumericY) {
                    $boxLeft = max(0.0, min($slotX * $pageWidthMm, $pageWidthMm - $slotWidthMm));
                    $boxTop = $slotYOffset;

                    $slotBoxes[] = [
                        'slot' => $expectedNumber,
                        'left' => $boxLeft,
                        'top' => $boxTop,
                        'right' => $boxLeft + $slotWidthMm,
                        'bottom' => $boxTop + $slotHeightMm,
                    ];
                }

                $slots[] = [
                    'slot' => $expectedNumber,
                    'label' => $label,
                    'mode' => in_array($mode, ['FIXED', 'REQUESTER'], true) ? $mode : 'REQUESTER',
                    'signer_id' => $signerId,
                    'allow_self' => $allowSelf,
                    'x' => $slotX,
                    'y_offset' => $slotYOffset,
                ];

                $expectedNumber++;
            }

            if ($error === '' && !empty($fixedSignerIds)) {
                $userModel = $this->model('User');
                $assignable = $userModel->getAssignableSignersByIds($fixedSignerIds);

                if (count($assignable) !== count($fixedSignerIds)) {
                    $error = 'Penandatangan tetap harus civitas aktif yang memiliki sertifikat TTE aktif dan bukan Admin TU.';
                }
            }

            if ($error === '') {
                $boxCount = count($slotBoxes);

                for ($i = 0; $i < $boxCount && $error === ''; $i++) {
                    for ($j = $i + 1; $j < $boxCount && $error === ''; $j++) {
                        $overlapWidth = min($slotBoxes[$i]['right'], $slotBoxes[$j]['right']) - max($slotBoxes[$i]['left'], $slotBoxes[$j]['left']);
                        $overlapHeight = min($slotBoxes[$i]['bottom'], $slotBoxes[$j]['bottom']) - max($slotBoxes[$i]['top'], $slotBoxes[$j]['top']);

                        if ($overlapWidth > 1.0 && $overlapHeight > 1.0) {
                            $error = 'Kotak TTD ' . $slotBoxes[$i]['slot'] . ' dan TTD ' . $slotBoxes[$j]['slot'] . ' saling bertumpuk. Geser salah satunya.';
                        }
                    }
                }
            }
        }

        return [
            'error' => $error,
            'slots' => $slots,
        ];
    }

    private function parseSchemaFieldsFromPost()
    {
        $fieldNames = is_array($_POST['field_name'] ?? null) ? array_values($_POST['field_name']) : [];
        $fieldLabels = is_array($_POST['field_label'] ?? null) ? array_values($_POST['field_label']) : [];
        $fieldTypes = is_array($_POST['field_type'] ?? null) ? array_values($_POST['field_type']) : [];
        $fieldRequired = is_array($_POST['field_required'] ?? null) ? array_values($_POST['field_required']) : [];
        $fieldPlaceholders = is_array($_POST['field_placeholder'] ?? null) ? array_values($_POST['field_placeholder']) : [];
        $fieldOptions = is_array($_POST['field_options'] ?? null) ? array_values($_POST['field_options']) : [];

        $rowCount = max(count($fieldNames), count($fieldLabels));
        $allowedTypes = ['text', 'number', 'date', 'textarea', 'select'];
        // Tag bawaan sistem dan pola kolom_ttd_* dilarang dipakai ulang sebagai field dinamis agar tidak bentrok saat render surat.
        $reservedKeys = [
            'nama_lengkap',
            'nama',
            'nomor_induk',
            'nim',
            'nip',
            'nik',
            'program_studi',
            'study_program',
            'prodi',
            'jabatan',
            'position',
            'email',
            'nomor_surat',
            'document_number',
            'tanggal_surat',
        ];
        $schemaFields = [];
        $usedKeys = [];
        $error = '';

        for ($i = 0; $i < $rowCount; $i++) {
            $rawName = trim((string) ($fieldNames[$i] ?? ''));
            $label = trim((string) ($fieldLabels[$i] ?? ''));
            $type = trim((string) ($fieldTypes[$i] ?? 'text'));
            $requiredVal = (string) ($fieldRequired[$i] ?? '0');
            $placeholder = trim((string) ($fieldPlaceholders[$i] ?? ''));
            $optionsRaw = trim((string) ($fieldOptions[$i] ?? ''));

            $normalizedName = $this->normalizeSnakeCase($rawName);
            $optionsList = [];

            if ($type === 'select' && $optionsRaw !== '') {
                $rawParts = explode(',', $optionsRaw);

                foreach ($rawParts as $part) {
                    $trimmedPart = trim($part);

                    if ($trimmedPart !== '') {
                        $optionsList[] = $trimmedPart;
                    }
                }
            }

            if ($error === '') {
                if ($rawName === '' || $normalizedName === '') {
                    $error = 'Nama tag field dinamis ke-' . ($i + 1) . ' wajib diisi dengan karakter huruf atau angka.';
                } elseif ($label === '') {
                    $error = 'Label tampilan field "' . $normalizedName . '" wajib diisi.';
                } elseif (in_array($normalizedName, $reservedKeys, true) || preg_match('/\Akolom_ttd_\d+\z/', $normalizedName) === 1) {
                    $error = 'Kunci tag "' . $normalizedName . '" sudah dipakai oleh variabel sistem.';
                } elseif (in_array($normalizedName, $usedKeys, true)) {
                    $error = 'Nama tag field "' . $normalizedName . '" tidak boleh duplikat.';
                } elseif (!in_array($type, $allowedTypes, true)) {
                    $error = 'Tipe field untuk "' . $normalizedName . '" tidak valid.';
                } elseif ($type === 'select' && empty($optionsList)) {
                    $error = 'Opsi pilihan wajib diisi untuk field select "' . $label . '".';
                }
            }

            $usedKeys[] = $normalizedName;

            $schemaFields[] = [
                'name' => $normalizedName,
                'label' => $label,
                'type' => in_array($type, $allowedTypes, true) ? $type : 'text',
                'required' => ($requiredVal === '1' || $requiredVal === 'true' || $requiredVal === 'on'),
                'placeholder' => $placeholder,
                'options' => $optionsList,
            ];
        }

        return [
            'error' => $error,
            'fields' => $schemaFields,
        ];
    }

    private function normalizeSnakeCase($rawName)
    {
        $camelSplit = preg_replace('/([a-z0-9])([A-Z])/', '$1_$2', trim((string) $rawName));
        $lowered = strtolower((string) $camelSplit);
        $replaced = preg_replace('/[^a-z0-9_]+/', '_', $lowered);
        $collapsed = preg_replace('/_+/', '_', (string) $replaced);

        return trim((string) $collapsed, '_');
    }

    /**
     * Memblokir elemen, atribut event handler (on*), dan skema URI berbahaya pada HTML template untuk mencegah XSS.
     */
    private function hasUnsafeHtml($htmlContent)
    {
        $unsafe = false;

        if (preg_match('/<\s*(script|iframe|object|embed|applet|base|meta|link|form|svg|math)\b/i', $htmlContent)) {
            $unsafe = true;
        } elseif (preg_match('/<[^>]*(?:\s|\/)on[a-z]+\s*=/i', $htmlContent)) {
            $unsafe = true;
        } elseif (preg_match('/(?:href|src|action|xlink:href)\s*=\s*(?:["\']\s*)?(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i', $htmlContent)) {
            $unsafe = true;
        }

        return $unsafe;
    }
}
