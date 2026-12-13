<?php require_once 'views/layouts/header.php'; ?>
<?php require_once 'views/layouts/sidebar.php'; ?>
<?php require_once 'views/layouts/navbar.php'; ?>

<?php
$document = $data['document'];

$hasStampedPdf = !empty($document['final_file_path']);
$documentFile = $hasStampedPdf ? $document['final_file_path'] : ($document['original_file_path'] ?? '');
$canDecide = ($document['signer_status'] ?? '') === 'CURRENT_TURN'
    && ($document['status'] ?? '') === 'IN_PROGRESS';
$currentSigner = null;

foreach ($data['signers'] as $signer) {
    if ($signer['signer_id'] === $data['user']['id']) {
        $currentSigner = $signer;
    }
}

$hasActiveCertificate = $currentSigner !== null && (int) ($currentSigner['has_active_cert'] ?? 0) === 1;
$hasActiveSignature = $currentSigner !== null && !empty($currentSigner['has_active_signature']);
$currentStampType = (string) ($currentSigner['stamp_type'] ?? $document['signer_stamp_type'] ?? 'DUAL_DISPLAY');
$mustIncludeQr = !empty($data['must_include_qr']);
$isInvalidSignatureOnly = $mustIncludeQr && $currentStampType === 'SIGNATURE_ONLY';
$requiresSignatureImage = $currentStampType !== 'QR_ONLY';
$expiryTimestamp = !empty($document['expires_at']) ? strtotime((string) $document['expires_at']) : false;
$isDocumentExpired = $expiryTimestamp !== false && date('Y-m-d', $expiryTimestamp) < date('Y-m-d');
$canSign = $canDecide && !$isDocumentExpired && !$isInvalidSignatureOnly && $hasActiveCertificate && (!$requiresSignatureImage || $hasActiveSignature);
?>

<main class="flex-1 min-w-0 w-full p-6 lg:p-8 flex flex-col gap-6">
    <div class="mx-auto w-full">
        <div class="mb-6">
            <a href="/Tandain/inbox" class="inline-flex items-center gap-1 text-secondary font-label-md text-label-md hover:underline">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                <span>Kembali ke daftar</span>
            </a>

            <h1 class="mt-2 font-headline-lg text-headline-lg text-primary tracking-tight font-bold">Persetujuan Dokumen</h1>
            <p class="mt-1 font-body-md text-body-md text-on-surface-variant">Tinjau isi berkas dan tentukan keputusan persetujuan</p>
        </div>

        <div class="space-y-3 [&:has([data-notice]:not([hidden]))]:mb-6">
            <?php require 'views/layouts/flash.php'; ?>

            <?php if (!empty($data['signing_warning'])): ?>
                <?php $notice = ['type' => 'warning', 'message' => $data['signing_warning']]; ?>
                <?php require 'views/layouts/notice.php'; ?>
            <?php endif; ?>

            <?php if ($document['status'] === 'REJECTED' && !empty($document['rejection_reason'])): ?>
                <?php $notice = ['type' => 'error', 'message' => 'Alasan penolakan: ' . $document['rejection_reason']]; ?>
                <?php require 'views/layouts/notice.php'; ?>
            <?php endif; ?>

            <?php if ($document['status'] === 'CANCELLED' && !empty($document['rejection_reason'])): ?>
                <?php $notice = ['type' => 'warning', 'message' => 'Alasan pembatalan: ' . $document['rejection_reason']]; ?>
                <?php require 'views/layouts/notice.php'; ?>
            <?php endif; ?>
        </div>

        <div class="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
            <div class="space-y-6">
                <section class="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
                    <div class="flex flex-col gap-4 border-b border-outline-variant/70 p-5 md:flex-row md:items-center md:justify-between">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">description</span>
                                <h2 class="font-headline-sm text-headline-sm font-semibold text-primary">Tinjau Dokumen</h2>
                            </div>
                            <p class="mt-1 font-body-sm text-body-sm text-on-surface-variant">Pastikan anda telah membaca dokumen secara menyeluruh.</p>
                        </div>

                        <div class="flex flex-wrap items-center gap-2">
                            <button id="pdf-zoom-out" type="button" class="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-lg border border-outline-variant" aria-label="Perkecil PDF">
                                <span class="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">zoom_out</span>
                            </button>
                            <input id="pdf-zoom-range" type="range" min="50" max="200" step="10" value="100" class="w-24 accent-brand" aria-label="Skala tampilan PDF">
                            <span id="pdf-zoom-value" class="min-w-[42px] text-center font-code-tabular text-[11px] text-on-surface-variant">100%</span>
                            <button id="pdf-zoom-in" type="button" class="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-lg border border-outline-variant" aria-label="Perbesar PDF">
                                <span class="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">zoom_in</span>
                            </button>
                            <button id="pdf-zoom-reset" type="button" class="flex items-center bg-surface-container-low px-3 py-1.5 rounded-lg border border-outline-variant font-label-sm text-[11px] font-semibold text-primary hover:bg-surface-container transition-colors disabled:opacity-50" aria-label="Reset zoom ke 100%">
                                Reset
                            </button>
                        </div>
                    </div>

                    <?php if ($documentFile !== ''): ?>
                        <div class="h-[720px] overflow-y-auto overflow-x-scroll bg-surface-container-low p-4">
                            <p id="pdf-loading" class="py-8 text-center font-body-md text-body-md text-on-surface-variant" role="status">Memuat dokumen...</p>
                            <div id="pdf-error" class="hidden py-8 text-center font-body-md text-body-md text-error" role="alert"></div>
                            <div id="pdf-container" class="min-w-full w-max space-y-4 pb-2" aria-label="Pratinjau dokumen dengan posisi tanda tangan"></div>
                        </div>
                    <?php else: ?>
                        <p class="p-6 text-center font-body-md text-body-md text-on-surface-variant">Pratinjau dokumen tidak tersedia.</p>
                    <?php endif; ?>

                </section>


                <?php if ($canDecide): ?>
                    <dialog id="agree-document-modal" aria-labelledby="agree-modal-title" style="position: fixed; top: 50%; left: 50%; margin: 0; transform: translate(-50%, -50%);" class="max-h-[calc(100%-2rem)] w-[min(100%-2rem,28rem)] overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-0 text-on-surface shadow-xl backdrop:bg-black/40">
                        <form method="POST" action="/Tandain/inbox/agree" class="p-6">
                            <input type="hidden" name="document_id" value="<?= htmlspecialchars($document['id'], ENT_QUOTES, 'UTF-8'); ?>">
                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($data['stamp_csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">

                            <div class="flex items-start gap-3">
                                <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                                    <span class="material-symbols-outlined text-[22px]" aria-hidden="true">verified</span>
                                </span>
                                <div>
                                    <h2 id="agree-modal-title" class="font-headline-sm text-headline-sm font-semibold text-primary">Setujui Dokumen</h2>
                                    <p class="mt-1 text-sm text-on-surface-variant">Tanda tangan digital akan dibubuhkan setelah passphrase sertifikat terverifikasi.</p>
                                </div>
                            </div>

                            <label class="mt-5 block" for="agree-passphrase">
                                <span class="mb-1.5 block text-sm font-semibold text-primary">Passphrase Sertifikat</span>
                            </label>
                            <div class="relative">
                                <input
                                    id="agree-passphrase"
                                    type="password"
                                    name="passphrase"
                                    required
                                    autocomplete="current-password"
                                    placeholder="Masukkan passphrase sertifikat"
                                    class="h-10 w-full rounded-lg border border-outline-variant bg-white pl-3 pr-10 text-sm text-primary placeholder:text-on-surface-variant/60 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20">
                                <button type="button" data-toggle-password="agree-passphrase" class="absolute inset-y-0 right-0 flex items-center px-3 text-on-surface-variant transition hover:text-primary" aria-label="Tampilkan passphrase">
                                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                                </button>
                            </div>

                            <div class="mt-6 flex flex-wrap justify-end gap-3">
                                <button type="button" data-modal-close class="btn-md inline-flex border border-outline-variant font-semibold text-primary hover:bg-surface-container-low">Batal</button>
                                <button type="submit" class="btn-md inline-flex items-center gap-2 bg-[#15803d] font-semibold text-white shadow-sm hover:bg-[#166534]">
                                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">check</span>
                                    Setujui &amp; Tanda Tangani
                                </button>
                            </div>
                        </form>
                    </dialog>

                    <dialog id="reject-document-modal" aria-labelledby="reject-modal-title" style="position: fixed; top: 50%; left: 50%; margin: 0; transform: translate(-50%, -50%);" class="max-h-[calc(100%-2rem)] w-[min(100%-2rem,28rem)] overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-0 text-on-surface shadow-xl backdrop:bg-black/40">
                        <form method="POST" action="/Tandain/inbox/reject" class="p-6">
                            <input type="hidden" name="document_id" value="<?= htmlspecialchars($document['id'], ENT_QUOTES, 'UTF-8'); ?>">
                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($data['stamp_csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">

                            <div class="flex items-start gap-3">
                                <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fee2e2] text-[#b91c1c]">
                                    <span class="material-symbols-outlined text-[22px]" aria-hidden="true">block</span>
                                </span>
                                <div>
                                    <h2 id="reject-modal-title" class="font-headline-sm text-headline-sm font-semibold text-primary">Tolak Dokumen</h2>
                                    <p class="mt-1 text-sm text-on-surface-variant">Dokumen akan ditolak dan giliran penandatangan lainnya dibatalkan. Sertakan alasan penolakan.</p>
                                </div>
                            </div>

                            <label class="mt-5 block">
                                <span class="mb-1.5 block text-sm font-semibold text-primary">Alasan Penolakan</span>
                                <textarea
                                    name="rejection_reason"
                                    required
                                    minlength="3"
                                    maxlength="1000"
                                    rows="4"
                                    class="w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-sm text-primary placeholder:text-on-surface-variant/60 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                                    placeholder="Jelaskan alasan dokumen ditolak..."></textarea>
                            </label>

                            <div class="mt-6 flex flex-wrap justify-end gap-3">
                                <button type="button" data-modal-close class="btn-md inline-flex border border-outline-variant font-semibold text-primary hover:bg-surface-container-low">Batal</button>
                                <button type="submit" class="btn-md inline-flex items-center gap-2 bg-[#b91c1c] font-semibold text-white shadow-sm hover:bg-[#991b1b]">
                                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">block</span>
                                    Tolak Dokumen
                                </button>
                            </div>
                        </form>
                    </dialog>
                    <script>
                        document.addEventListener('click', (event) => {
                            if (!(event.target instanceof Element)) {
                                return;
                            }

                            const trigger = event.target.closest('[data-modal-open]');
                            if (!trigger) {
                                return;
                            }

                            const modal = document.getElementById(trigger.dataset.modalOpen);
                            if (modal instanceof HTMLDialogElement) {
                                modal.showModal();
                            }
                        });

                        document.querySelectorAll('dialog').forEach((modal) => {
                            modal.addEventListener('click', (event) => {
                                if (event.target === modal) {
                                    modal.close();
                                }
                            });
                            modal.querySelectorAll('[data-modal-close]').forEach((button) => {
                                button.addEventListener('click', () => modal.close());
                            });
                        });

                        document.querySelectorAll('[data-toggle-password]').forEach((button) => {
                            button.addEventListener('click', () => {
                                const input = document.getElementById(button.dataset.togglePassword);
                                const icon = button.querySelector('.material-symbols-outlined');

                                if (input && icon) {
                                    const isPassword = input.type === 'password';
                                    input.type = isPassword ? 'text' : 'password';
                                    icon.textContent = isPassword ? 'visibility_off' : 'visibility';
                                }
                            });
                        });
                    </script>
                <?php endif; ?>
            </div>

            <?php
            $requesterRoleName = $document['requester_role_name'] ?? '';
            $identityLabel = $requesterRoleName === 'pegawai' ? 'NIP' : ($requesterRoleName === 'mahasiswa' ? 'NIM' : 'NIM/NIP');
            $requesterIdentityNumber = trim((string) ($document['requester_nim_nip'] ?? ''));
            $requesterAffiliation = formatUserAffiliation($document['requester_position'] ?? null, $document['requester_study_program'] ?? null, $document['requester_role_display_name'] ?? '');
            $requesterMeta = $identityLabel . ' ' . ($requesterIdentityNumber !== '' ? $requesterIdentityNumber : 'tidak tersedia');

            if ($requesterAffiliation !== '') {
                $requesterMeta .= ' · ' . $requesterAffiliation;
            }

            $signedCount = 0;

            foreach ($data['signers'] as $signer) {
                if (!empty($signer['signed_at']) || ($signer['status'] ?? '') === 'SIGNED') {
                    $signedCount++;
                }
            }

            $totalSigners = count($data['signers']);
            $percent = $totalSigners > 0 ? (int) round(($signedCount / $totalSigners) * 100) : 0;

            if ($document['status'] === 'REJECTED') {
                $percentClass = 'bg-[#b91c1c]';
            } elseif ($percent === 100 && $totalSigners > 0) {
                $percentClass = 'bg-[#15803d]';
            } else {
                $percentClass = 'bg-brand';
            }

            $canDownloadOriginal = !empty($document['original_file_path']) && ($document['requester_id'] ?? null) === $data['user']['id'];
            $canDownloadSigned = ($document['status'] ?? '') === 'COMPLETED' && !empty($document['final_file_path']);
            $isSequential = !empty($document['is_sequential']);
            $stampOptions = [
                'SIGNATURE_ONLY' => 'TTD Polos',
                'DUAL_DISPLAY' => 'TTD + QR',
                'QR_ONLY' => 'QR Saja',
            ];
            ?>

            <aside class="space-y-6">
                <section class="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
                    <h3 class="font-headline-sm text-headline-sm font-semibold text-primary">Pemohon</h3>

                    <div class="mt-3">
                        <p class="font-body-md text-body-md font-semibold text-primary"><?= htmlspecialchars($document['requester_name'], ENT_QUOTES, 'UTF-8'); ?></p>
                        <p class="mt-0.5 text-xs text-on-surface-variant"><?= htmlspecialchars($requesterMeta, ENT_QUOTES, 'UTF-8'); ?></p>
                        <p class="mt-0.5 truncate text-xs text-on-surface-variant" title="<?= htmlspecialchars($document['requester_email'] ?? '', ENT_QUOTES, 'UTF-8'); ?>"><?= htmlspecialchars($document['requester_email'] ?? 'Email tidak tersedia', ENT_QUOTES, 'UTF-8'); ?></p>
                    </div>

                    <dl class="mt-4 grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-2.5 border-t border-outline-variant/70 pt-4 text-sm">
                        <dt class="text-on-surface-variant">Judul</dt>
                        <dd class="font-medium text-primary"><?= htmlspecialchars($document['title'], ENT_QUOTES, 'UTF-8'); ?></dd>

                        <?php if (!empty($document['document_number'])): ?>
                            <dt class="text-on-surface-variant">Nomor</dt>
                            <dd class="break-all font-code-tabular text-primary"><?= htmlspecialchars($document['document_number'], ENT_QUOTES, 'UTF-8'); ?></dd>
                        <?php endif; ?>

                        <dt class="text-on-surface-variant">Diajukan</dt>
                        <dd class="text-on-surface"><?= formatTanggalIndo($document['submitted_at'] ?? null, 'datetime'); ?></dd>

                        <dt class="text-on-surface-variant">Status</dt>
                        <dd><?php renderStatusText($document['status']); ?></dd>
                    </dl>

                    <div class="mt-4 border-t border-outline-variant/70 pt-4">
                        <div class="flex items-center justify-between text-xs text-on-surface-variant">
                            <span>Progres tanda tangan</span>
                            <span class="font-code-tabular font-semibold text-primary"><?= $signedCount; ?> dari <?= $totalSigners; ?></span>
                        </div>

                        <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
                            <div class="<?= $percentClass; ?> h-1.5 rounded-full" style="width: <?= $percent; ?>%"></div>
                        </div>
                    </div>

                    <?php if ($canDownloadOriginal || $canDownloadSigned): ?>
                        <div class="mt-4 flex flex-wrap items-center gap-2">
                            <?php if ($canDownloadOriginal): ?>
                                <a
                                    href="/Tandain/inbox/file/<?= rawurlencode($document['id']); ?>?version=original&amp;download=1"
                                    class="btn-md inline-flex flex-1 items-center justify-center gap-2 border border-outline-variant bg-white font-semibold text-primary transition-colors hover:bg-surface-container-low">
                                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
                                    <span>Original</span>
                                </a>
                            <?php endif; ?>

                            <?php if ($canDownloadSigned): ?>
                                <a
                                    href="/Tandain/inbox/detail?document_id=<?= rawurlencode($document['id']); ?>&amp;download=signed"
                                    class="btn-md inline-flex flex-1 items-center justify-center gap-2 bg-[#15803d] font-semibold text-white shadow-sm transition-colors hover:bg-[#166534]">
                                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
                                    <span>Signed</span>
                                </a>
                            <?php endif; ?>
                        </div>
                    <?php endif; ?>
                </section>

                <section class="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
                    <div class="flex items-baseline justify-between gap-2">
                        <h3 class="font-headline-sm text-headline-sm font-semibold text-primary">Penandatangan</h3>
                        <span class="text-xs text-on-surface-variant"><?= $isSequential ? 'Berurutan' : 'Paralel'; ?></span>
                    </div>

                    <ol class="mt-3 <?= $isSequential ? '' : 'divide-y divide-outline-variant/60'; ?>">
                        <?php $signerRows = $data['signers']; ?>
                        <?php foreach ($signerRows as $index => $signer): ?>
                            <?php
                            $signedTimestamp = !empty($signer['signed_at']) ? strtotime($signer['signed_at']) : false;
                            $isMe = (string) $signer['signer_id'] === (string) $data['user']['id'];
                            $isLastSigner = $index === count($signerRows) - 1;
                            $signerAffiliation = formatUserAffiliation($signer['signer_position'] ?? null, $signer['signer_study_program'] ?? null, $signer['signer_role_display_name'] ?? '');
                            $signerMeta = $signerAffiliation !== '' ? $signerAffiliation . ' · Halaman ' . (int) $signer['page_number'] : 'Halaman ' . (int) $signer['page_number'];
                            $statusSuffix = $signer['status'] === 'SIGNED' && $signedTimestamp !== false ? ' · ' . formatTanggalIndo($signedTimestamp, 'datetime') : '';

                            if ($signer['status'] === 'SIGNED') {
                                $markerClass = 'border-[#15803d] text-[#15803d]';
                            } elseif ($signer['status'] === 'CURRENT_TURN') {
                                $markerClass = 'border-brand text-brand';
                            } elseif ($signer['status'] === 'REJECTED') {
                                $markerClass = 'border-[#b91c1c] text-[#b91c1c]';
                            } else {
                                $markerClass = 'border-outline-variant text-on-surface-variant';
                            }
                            ?>
                            <li class="flex gap-3 <?= $isSequential ? '' : 'py-3'; ?>">
                                <div class="flex flex-col items-center">
                                    <span class="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border bg-white font-code-tabular text-[11px] font-semibold <?= $markerClass; ?>">
                                        <?php if ($isSequential): ?>
                                            <?= $index + 1; ?>
                                        <?php else: ?>
                                            <span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
                                        <?php endif; ?>
                                    </span>

                                    <?php if ($isSequential && !$isLastSigner): ?>
                                        <span class="-mb-1 mt-1 w-px flex-1 <?= $signer['status'] === 'SIGNED' ? 'bg-[#15803d]/50' : 'bg-outline-variant'; ?>" aria-hidden="true"></span>
                                    <?php endif; ?>
                                </div>

                                <div class="min-w-0 flex-1 <?= $isSequential && !$isLastSigner ? 'pb-5' : ''; ?>">
                                    <p class="break-words text-sm font-semibold text-primary">
                                        <?= htmlspecialchars($signer['signer_name'], ENT_QUOTES, 'UTF-8'); ?>
                                        <?php if ($isMe): ?>
                                            <span class="font-normal text-on-surface-variant">(Anda)</span>
                                        <?php endif; ?>
                                    </p>
                                    <p class="mt-0.5 text-xs text-on-surface-variant"><?= htmlspecialchars($signerMeta, ENT_QUOTES, 'UTF-8'); ?></p>

                                    <div class="mt-1.5">
                                        <?php renderStatusText($signer['status'], $statusSuffix); ?>
                                    </div>

                                    <?php if ($signer['status'] === 'REJECTED' && !empty($signer['rejection_reason'])): ?>
                                        <p class="mt-1.5 text-xs text-[#b91c1c]">Alasan: <?= htmlspecialchars($signer['rejection_reason'], ENT_QUOTES, 'UTF-8'); ?></p>
                                    <?php endif; ?>
                                </div>
                            </li>
                        <?php endforeach; ?>
                    </ol>

                    <?php if ($canDecide && $currentSigner !== null): ?>
                        <?php
                        if ($isDocumentExpired) {
                            $disabledTitle = 'Dokumen telah melewati batas kedaluwarsa';
                        } elseif ($isInvalidSignatureOnly) {
                            $disabledTitle = 'Pilih mode TTD + QR atau QR Saja agar dokumen memiliki QR verifikasi';
                        } elseif (!$requiresSignatureImage) {
                            $disabledTitle = 'Aktifkan sertifikat sebelum menyetujui';
                        } else {
                            $disabledTitle = 'Aktifkan sertifikat dan tanda tangan sebelum menyetujui';
                        }
                        ?>

                        <div class="mt-1 border-t border-outline-variant/70 pt-4">
                            <form method="POST" action="/Tandain/inbox/updateStampType">
                                <input type="hidden" name="document_id" value="<?= htmlspecialchars($document['id'], ENT_QUOTES, 'UTF-8'); ?>">
                                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($data['stamp_csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">

                                <p class="text-xs font-medium text-on-surface-variant">Bentuk stempel</p>

                                <div class="mt-2 grid grid-cols-3 gap-2">
                                    <?php foreach ($stampOptions as $stampValue => $stampLabel): ?>
                                        <?php
                                        $isSelected = $currentStampType === $stampValue;
                                        $isLocked = $stampValue === 'SIGNATURE_ONLY' && $mustIncludeQr;

                                        if ($isLocked) {
                                            $stampClass = 'cursor-not-allowed border-outline-variant text-on-surface-variant opacity-50';
                                        } elseif ($isSelected) {
                                            $stampClass = 'border-brand bg-brand-soft text-brand';
                                        } else {
                                            $stampClass = 'border-outline-variant text-primary hover:bg-surface-container-low';
                                        }
                                        ?>
                                        <button
                                            type="submit"
                                            name="stamp_type"
                                            value="<?= $stampValue; ?>"
                                            <?= $isLocked ? 'disabled title="Dokumen wajib memuat minimal satu QR verifikasi"' : ''; ?>
                                            aria-pressed="<?= $isSelected ? 'true' : 'false'; ?>"
                                            class="h-9 whitespace-nowrap rounded-lg border text-xs font-semibold transition-colors <?= $stampClass; ?>">
                                            <?= $stampLabel; ?>
                                        </button>
                                    <?php endforeach; ?>
                                </div>

                                <?php if ($mustIncludeQr): ?>
                                    <p class="mt-2 text-xs text-on-surface-variant">Minimal satu stempel pada dokumen wajib menyertakan QR verifikasi.</p>
                                <?php endif; ?>

                                <?php if (!$hasActiveCertificate): ?>
                                    <p class="mt-2 text-xs text-[#b91c1c]">Sertifikat belum aktif.</p>
                                <?php endif; ?>

                                <?php if ($requiresSignatureImage && !$hasActiveSignature): ?>
                                    <p class="mt-2 text-xs text-[#b91c1c]">Gambar tanda tangan belum tersedia.</p>
                                <?php endif; ?>
                            </form>

                            <div class="mt-4 grid grid-cols-2 gap-2">
                                <button type="button" data-modal-open="reject-document-modal" class="btn-md inline-flex items-center justify-center gap-2 border border-outline-variant bg-white font-semibold text-[#b91c1c] transition-colors hover:border-[#f3b4b4] hover:bg-[#fff0f0]">
                                    Tolak
                                </button>

                                <?php if ($canSign): ?>
                                    <button type="button" data-modal-open="agree-document-modal" class="btn-md inline-flex items-center justify-center gap-2 bg-[#15803d] font-semibold text-white shadow-sm transition-colors hover:bg-[#166534]">
                                        Setujui
                                    </button>
                                <?php else: ?>
                                    <span class="btn-md inline-flex cursor-not-allowed items-center justify-center gap-2 bg-surface-container font-semibold text-on-surface-variant" title="<?= htmlspecialchars($disabledTitle, ENT_QUOTES, 'UTF-8'); ?>">
                                        Setujui
                                    </span>
                                <?php endif; ?>
                            </div>
                        </div>
                    <?php endif; ?>
                </section>
            </aside>
        </div>
    </div>
</main>

<?php if ($documentFile !== ''): ?>
    <script src="/Tandain/assets/js/pdf.min.js"></script>
    <script>
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/Tandain/assets/js/pdf.worker.min.js';

        const PT_PER_MM = 72 / 25.4;
        const pdfUrl = <?= json_encode('/Tandain/inbox/file/' . rawurlencode($document['id']), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
        const hasStampedPdf = <?= json_encode($hasStampedPdf) ?>;
        const signerPositions = <?= json_encode(array_map(static function ($signer) {
                                    $signaturePath = $signer['signer_signature_image_path'] ?? '';
                                    $signatureUrl = '';
                                    if (
                                        is_string($signaturePath)
                                        && preg_match('/\Auploads\/signatures\/[A-Za-z0-9._-]+\.png\z/D', $signaturePath)
                                    ) {
                                        if (is_file($signaturePath)) {
                                            $signatureUrl = '/Tandain/' . $signaturePath . '?v=' . filemtime($signaturePath);
                                        }
                                    }

                                    return [
                                        'name' => $signer['signer_name'],
                                        'status' => $signer['status'],
                                        'page' => (int) $signer['page_number'],
                                        'x' => (float) $signer['coord_x'],
                                        'y' => (float) $signer['coord_y'],
                                        'order' => (int) $signer['signing_order'],
                                        'stampType' => $signer['stamp_type'],
                                        'signatureUrl' => $signatureUrl,
                                    ];
                                }, $data['signers']), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
        const qrUrl = <?= json_encode('/Tandain/certificate/qr/' . rawurlencode($document['id']), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
        const previewSignedAtLabel = <?= json_encode(formatTanggalIndo(time(), 'datetime'), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;

        const pdfContainer = document.getElementById('pdf-container');
        const pdfLoading = document.getElementById('pdf-loading');
        const pdfError = document.getElementById('pdf-error');
        const zoomRange = document.getElementById('pdf-zoom-range');
        const zoomValue = document.getElementById('pdf-zoom-value');
        const zoomInButton = document.getElementById('pdf-zoom-in');
        const zoomOutButton = document.getElementById('pdf-zoom-out');
        const zoomResetButton = document.getElementById('pdf-zoom-reset');
        let currentZoomPercent = 100;

        const applyPdfZoom = () => {
            const factor = currentZoomPercent / 100;

            pdfContainer.querySelectorAll('.pdf-page-slot').forEach((slot) => {
                const baseWidth = Number(slot.dataset.baseWidth || 0);
                const baseHeight = Number(slot.dataset.baseHeight || 0);
                const wrapper = slot.querySelector('.pdf-page');

                if (baseWidth > 0 && baseHeight > 0 && wrapper) {
                    slot.style.width = `${baseWidth * factor}px`;
                    slot.style.height = `${baseHeight * factor}px`;
                    wrapper.style.transform = `scale(${factor})`;
                }
            });
        };

        const setPdfZoom = (value) => {
            currentZoomPercent = Math.max(50, Math.min(200, Number(value)));
            zoomRange.value = String(currentZoomPercent);
            zoomValue.textContent = `${currentZoomPercent}%`;
            applyPdfZoom();

            zoomOutButton.disabled = currentZoomPercent <= 50;
            zoomInButton.disabled = currentZoomPercent >= 200;
            zoomResetButton.disabled = currentZoomPercent === 100;
        };

        zoomRange.addEventListener('input', (event) => setPdfZoom(event.target.value));
        zoomOutButton.addEventListener('click', () => setPdfZoom(currentZoomPercent - 10));
        zoomInButton.addEventListener('click', () => setPdfZoom(currentZoomPercent + 10));
        zoomResetButton.addEventListener('click', () => setPdfZoom(100));
        setPdfZoom(100);

        pdfjsLib.getDocument(pdfUrl).promise
            .then(async (pdf) => {
                const baseContainerWidth = pdfContainer.clientWidth;

                for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
                    const page = await pdf.getPage(pageNumber);
                    const baseViewport = page.getViewport({
                        scale: 1
                    });
                    const scale = Math.min(1.3, baseContainerWidth / baseViewport.width);
                    const viewport = page.getViewport({
                        scale: Math.max(scale, 0.1)
                    });
                    const pxPerMm = viewport.scale * PT_PER_MM;
                    const scaleFactor = viewport.scale / 1.3;
                    const pageSlot = document.createElement('div');
                    pageSlot.className = 'pdf-page-slot mx-auto overflow-hidden';
                    pageSlot.dataset.baseWidth = String(viewport.width);
                    pageSlot.dataset.baseHeight = String(viewport.height);

                    const pageWrapper = document.createElement('div');
                    pageWrapper.className = 'pdf-page relative overflow-hidden border border-outline-variant bg-white shadow-sm';
                    pageWrapper.style.width = `${viewport.width}px`;
                    pageWrapper.style.height = `${viewport.height}px`;
                    pageWrapper.style.transformOrigin = 'top left';
                    pageWrapper.dataset.page = String(pageNumber);

                    const canvas = document.createElement('canvas');
                    canvas.width = Math.ceil(viewport.width);
                    canvas.height = Math.ceil(viewport.height);
                    canvas.style.width = `${viewport.width}px`;
                    canvas.style.height = `${viewport.height}px`;
                    pageWrapper.appendChild(canvas);
                    pageSlot.appendChild(pageWrapper);
                    pdfContainer.appendChild(pageSlot);
                    applyPdfZoom();

                    await page.render({
                        canvasContext: canvas.getContext('2d'),
                        viewport
                    }).promise;

                    signerPositions
                        .filter((signer) => signer.page === pageNumber && signer.status !== 'SIGNED')
                        .forEach((signer) => {
                            const marker = document.createElement('div');
                            const qrOnly = signer.stampType === 'QR_ONLY';
                            const signatureOnly = signer.stampType === 'SIGNATURE_ONLY';
                            const slotWidthPx = Math.min(58 * pxPerMm, viewport.width);
                            const slotHeightPx = Math.min(18 * pxPerMm, viewport.height);
                            const slotLeft = Math.max(0, Math.min(Math.max(0, Math.min(1, signer.x)) * viewport.width, viewport.width - slotWidthPx));
                            const slotTop = Math.max(0, Math.min(Math.max(0, Math.min(1, signer.y)) * viewport.height, viewport.height - slotHeightPx));
                            const captionFontPx = Math.max(5.5, 5.2 * (viewport.scale * 96 / 72));
                            const captionLineHeightPx = 2.3 * pxPerMm;

                            marker.className = 'absolute z-10 overflow-hidden bg-transparent';
                            marker.style.width = `${slotWidthPx}px`;
                            marker.style.height = `${slotHeightPx}px`;
                            marker.style.left = `${slotLeft}px`;
                            marker.style.top = `${slotTop}px`;
                            marker.title = `${signer.name} (Halaman ${pageNumber})`;

                            const previewWatermark = document.createElement('span');
                            previewWatermark.textContent = 'PREVIEW';
                            previewWatermark.setAttribute('aria-hidden', 'true');
                            previewWatermark.style.position = 'absolute';
                            previewWatermark.style.zIndex = '20';
                            previewWatermark.style.left = '50%';
                            previewWatermark.style.top = '50%';
                            previewWatermark.style.transform = 'translate(-50%, -50%) rotate(-24deg)';
                            previewWatermark.style.padding = `${Math.max(1, 1 * scaleFactor)}px ${Math.max(3, 3 * scaleFactor)}px`;
                            previewWatermark.style.border = `${Math.max(1, scaleFactor)}px solid rgba(185, 28, 28, 0.75)`;
                            previewWatermark.style.borderRadius = `${Math.max(2, 3 * scaleFactor)}px`;
                            previewWatermark.style.backgroundColor = 'rgba(255, 255, 255, 0.82)';
                            previewWatermark.style.color = 'rgba(185, 28, 28, 0.85)';
                            previewWatermark.style.fontFamily = 'sans-serif';
                            previewWatermark.style.fontSize = `${Math.max(7, 9 * scaleFactor)}px`;
                            previewWatermark.style.fontWeight = '800';
                            previewWatermark.style.lineHeight = '1';
                            previewWatermark.style.letterSpacing = '0.08em';
                            previewWatermark.style.whiteSpace = 'nowrap';
                            previewWatermark.style.pointerEvents = 'none';
                            marker.appendChild(previewWatermark);

                            const makeCaptionBlock = (lines, leftMm, topMm, widthMm, align) => {
                                const wrap = document.createElement('div');
                                wrap.style.position = 'absolute';
                                wrap.style.left = `${leftMm * pxPerMm}px`;
                                wrap.style.top = `${topMm * pxPerMm}px`;
                                wrap.style.width = `${widthMm * pxPerMm}px`;
                                wrap.style.fontFamily = 'Helvetica, Arial, sans-serif';
                                wrap.style.fontSize = `${captionFontPx}px`;
                                wrap.style.lineHeight = `${captionLineHeightPx}px`;
                                wrap.style.color = 'rgb(71, 85, 105)';
                                wrap.style.textAlign = align;
                                wrap.style.overflow = 'hidden';

                                lines.forEach((lineText) => {
                                    const row = document.createElement('div');
                                    row.textContent = lineText;
                                    row.style.whiteSpace = 'nowrap';
                                    row.style.overflow = 'hidden';
                                    row.style.textOverflow = 'ellipsis';
                                    wrap.appendChild(row);
                                });

                                return wrap;
                            };

                            const makeDividerBar = (leftMm) => {
                                const bar = document.createElement('span');
                                bar.style.position = 'absolute';
                                bar.style.left = `${leftMm * pxPerMm}px`;
                                bar.style.top = `${1 * pxPerMm}px`;
                                bar.style.width = `${Math.max(1.5, 0.6 * pxPerMm)}px`;
                                bar.style.height = `${16 * pxPerMm}px`;
                                bar.style.backgroundColor = 'rgb(0, 75, 135)';

                                return bar;
                            };

                            const makeSignatureArea = (leftMm, topMm, widthMm, heightMm) => {
                                const area = document.createElement('div');
                                area.style.position = 'absolute';
                                area.style.left = `${leftMm * pxPerMm}px`;
                                area.style.top = `${topMm * pxPerMm}px`;
                                area.style.width = `${widthMm * pxPerMm}px`;
                                area.style.height = `${heightMm * pxPerMm}px`;
                                area.style.display = 'flex';
                                area.style.alignItems = 'center';
                                area.style.justifyContent = 'center';
                                area.style.overflow = 'hidden';

                                if (signer.signatureUrl) {
                                    const img = document.createElement('img');
                                    img.src = signer.signatureUrl;
                                    img.alt = `Tanda tangan ${signer.name}`;
                                    img.style.maxWidth = '100%';
                                    img.style.maxHeight = '100%';
                                    img.style.objectFit = 'contain';
                                    area.appendChild(img);
                                } else {
                                    const placeholder = document.createElement('span');
                                    placeholder.textContent = signer.name;
                                    placeholder.style.fontSize = `${Math.max(7, 8.5 * scaleFactor)}px`;
                                    placeholder.style.fontWeight = '600';
                                    placeholder.style.color = '#475569';
                                    placeholder.style.whiteSpace = 'nowrap';
                                    placeholder.style.overflow = 'hidden';
                                    placeholder.style.textOverflow = 'ellipsis';
                                    area.appendChild(placeholder);
                                }

                                return area;
                            };

                            const standardLines = [
                                'Ditandatangani secara elektronik',
                                `Tandain PNJ · ${previewSignedAtLabel}`
                            ];

                            if (qrOnly) {
                                const qrImage = document.createElement('img');
                                qrImage.src = qrUrl;
                                qrImage.alt = `Kode QR dokumen untuk ${signer.name}`;
                                qrImage.style.position = 'absolute';
                                qrImage.style.left = '0px';
                                qrImage.style.top = '0px';
                                qrImage.style.width = `${18 * pxPerMm}px`;
                                qrImage.style.height = `${18 * pxPerMm}px`;
                                qrImage.style.objectFit = 'contain';

                                marker.appendChild(qrImage);
                                marker.appendChild(makeDividerBar(20));
                                marker.appendChild(makeCaptionBlock(
                                    [
                                        'Ditandatangani secara elektronik',
                                        `Tandain PNJ · ${previewSignedAtLabel}`,
                                        'Pindai QR untuk verifikasi'
                                    ],
                                    22,
                                    5.5,
                                    36,
                                    'left'
                                ));
                            } else if (signatureOnly) {
                                marker.appendChild(makeSignatureArea(6, 0, 46, 12.5));
                                marker.appendChild(makeCaptionBlock(standardLines, 6, 13, 46, 'center'));
                            } else {
                                const qrImage = document.createElement('img');
                                qrImage.src = qrUrl;
                                qrImage.alt = `Kode QR dokumen untuk ${signer.name}`;
                                qrImage.style.position = 'absolute';
                                qrImage.style.left = '0px';
                                qrImage.style.top = `${1 * pxPerMm}px`;
                                qrImage.style.width = `${16 * pxPerMm}px`;
                                qrImage.style.height = `${16 * pxPerMm}px`;
                                qrImage.style.objectFit = 'contain';

                                marker.appendChild(qrImage);
                                marker.appendChild(makeDividerBar(18));
                                marker.appendChild(makeSignatureArea(20, 0, 38, 12));
                                marker.appendChild(makeCaptionBlock(standardLines, 20, 12.6, 38, 'left'));
                            }

                            pageWrapper.appendChild(marker);
                        });
                }

                pdfLoading.classList.add('hidden');
            })
            .catch((error) => {
                console.error('Gagal memuat pratinjau PDF:', error);
                pdfLoading.classList.add('hidden');
                pdfError.textContent = 'Gagal memuat dokumen. Pastikan berkas PDF tersedia dan valid.';
                pdfError.classList.remove('hidden');
            });
    </script>
<?php endif; ?>

<?php require_once 'views/layouts/footer.php'; ?>