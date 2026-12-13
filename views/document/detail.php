<?php require_once 'views/layouts/header.php'; ?>
<?php require_once 'views/layouts/sidebar.php'; ?>
<?php require_once 'views/layouts/navbar.php'; ?>

<?php
if ($document['status'] === 'COMPLETED') {
  $progressClass = 'bg-[#15803d]';
} elseif ($document['status'] === 'IN_PROGRESS') {
  $progressClass = 'bg-brand';
} elseif ($document['status'] === 'REJECTED') {
  $progressClass = 'bg-[#b91c1c]';
} elseif ($document['status'] === 'PENDING_TRIAGE') {
  $progressClass = 'bg-brand';
} else {
  $progressClass = 'bg-outline-variant';
}

$previewUrl = '/Tandain/document/file/' . rawurlencode($document['id']);
?>

<main class="flex-1 min-w-0 w-full p-6 lg:p-8 flex flex-col gap-6">
  <div class="mx-auto w-full">

    <div class="mb-6">
      <a href="/Tandain/document" class="inline-flex items-center gap-1 text-secondary font-label-md text-label-md hover:underline">
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
        <span>Kembali ke daftar</span>
      </a>
      <h1 class="mt-2 font-headline-lg text-headline-lg font-bold tracking-tight text-primary">Dokumen Diunggah</h1>
      <p class="mt-1 flex flex-wrap items-center gap-2 font-body-md text-body-md text-on-surface-variant">
        Tinjau dokumen yang diajukan dan status penandatanganannya.
      </p>
    </div>

    <div class="space-y-3 [&:has([data-notice]:not([hidden]))]:mb-6">
      <?php require 'views/layouts/flash.php'; ?>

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
          <div class="border-b border-outline-variant/70 p-5">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">description</span>
              <h2 class="font-headline-sm text-headline-sm font-semibold text-primary">Tinjau Dokumen</h2>
            </div>
            <p class="mt-1 font-body-sm text-body-sm text-on-surface-variant">Pratinjau dokumen yang diajukan.</p>
          </div>

          <div class="bg-surface-container-low p-4">
            <iframe
              title="Pratinjau dokumen"
              src="<?= htmlspecialchars($previewUrl, ENT_QUOTES, 'UTF-8'); ?>"
              class="h-[720px] w-full rounded-lg border border-outline-variant bg-white"></iframe>
          </div>
        </section>
      </div>

      <?php
      $requesterRoleName = strtolower(trim((string) ($document['requester_role_name'] ?? '')));
      $identityLabel = $requesterRoleName === 'pegawai' ? 'NIP' : ($requesterRoleName === 'mahasiswa' ? 'NIM' : 'NIM/NIP');
      $requesterIdentityNumber = trim((string) ($document['requester_nim_nip'] ?? $document['requester_nim'] ?? ''));
      $requesterAffiliation = formatUserAffiliation($document['requester_position'] ?? null, $document['requester_study_program'] ?? null, $document['requester_role_display_name'] ?? '');
      $requesterMeta = $identityLabel . ' ' . ($requesterIdentityNumber !== '' ? $requesterIdentityNumber : 'tidak tersedia');

      if ($requesterAffiliation !== '') {
        $requesterMeta .= ' · ' . $requesterAffiliation;
      }

      $isSequential = !empty($document['is_sequential']);
      $myTurn = false;

      foreach ($signers as $signer) {
        if ((string) $signer['signer_id'] === (string) $data['user']['id'] && $signer['status'] === 'CURRENT_TURN') {
          $myTurn = true;
        }
      }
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
            <dd class="text-on-surface"><?= formatTanggalIndo($document['created_at'] ?? null, 'datetime'); ?></dd>

            <dt class="text-on-surface-variant">Status</dt>
            <dd><?php renderStatusText($document['status']); ?></dd>
          </dl>

          <div class="mt-4 border-t border-outline-variant/70 pt-4">
            <div class="flex items-center justify-between text-xs text-on-surface-variant">
              <span>Progres tanda tangan</span>
              <span class="font-code-tabular font-semibold text-primary"><?= (int) $signedCount; ?> dari <?= (int) $totalSigners; ?></span>
            </div>

            <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
              <div class="h-1.5 rounded-full <?= $progressClass; ?>" style="width: <?= (int) $percent; ?>%"></div>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-2">
            <a
              href="<?= htmlspecialchars($previewUrl . '?version=original&download=1', ENT_QUOTES, 'UTF-8'); ?>"
              class="btn-md inline-flex flex-1 items-center justify-center gap-2 border border-outline-variant bg-white font-semibold text-primary transition-colors hover:bg-surface-container-low">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
              <span>Original</span>
            </a>

            <?php if (($document['status'] ?? '') === 'COMPLETED' && !empty($document['final_file_path'])): ?>
              <a
                href="<?= htmlspecialchars($previewUrl . '?version=signed&download=1', ENT_QUOTES, 'UTF-8'); ?>"
                class="btn-md inline-flex flex-1 items-center justify-center gap-2 bg-[#15803d] font-semibold text-white shadow-sm transition-colors hover:bg-[#166534]">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
                <span>Signed</span>
              </a>
            <?php endif; ?>
          </div>

          <?php if (!empty($can_cancel)): ?>
            <button type="button" data-modal-open="cancel-document-modal" class="btn-md mt-2 inline-flex w-full items-center justify-center gap-2 border border-outline-variant bg-white font-semibold text-[#b91c1c] transition-colors hover:border-[#f3b4b4] hover:bg-[#fff0f0]">
              Batalkan Pengajuan
            </button>
          <?php endif; ?>
        </section>

        <section class="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
          <div class="flex items-baseline justify-between gap-2">
            <h3 class="font-headline-sm text-headline-sm font-semibold text-primary">Penandatangan</h3>
            <?php if (count($signers) > 0): ?>
              <span class="text-xs text-on-surface-variant"><?= $isSequential ? 'Berurutan' : 'Paralel'; ?></span>
            <?php endif; ?>
          </div>

          <?php if (count($signers) === 0): ?>
            <p class="py-6 text-center font-body-md text-body-md text-on-surface-variant">Belum ada penanda tangan untuk dokumen ini.</p>
          <?php else: ?>
            <ol class="mt-3 <?= $isSequential ? '' : 'divide-y divide-outline-variant/60'; ?>">
              <?php $signerRows = array_values($signers); ?>
              <?php foreach ($signerRows as $index => $signer): ?>
                <?php
                $signedTimestamp = !empty($signer['signed_at']) ? strtotime($signer['signed_at']) : false;
                $isMe = (string) $signer['signer_id'] === (string) $data['user']['id'];
                $isLastSigner = $index === count($signerRows) - 1;
                $signerAffiliation = formatUserAffiliation($signer['position'] ?? null, $signer['study_program'] ?? null, $signer['role_display_name'] ?? '');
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
                      <?= htmlspecialchars($signer['full_name'], ENT_QUOTES, 'UTF-8'); ?>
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

            <?php if ($myTurn): ?>
              <div class="mt-1 border-t border-outline-variant/70 pt-4">
                <a href="/Tandain/inbox/detail?document_id=<?= rawurlencode((string) $data['document']['id']); ?>" class="btn-md inline-flex w-full items-center justify-center gap-2 bg-brand font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover">
                  Review &amp; TTD
                </a>
              </div>
            <?php endif; ?>
          <?php endif; ?>
        </section>
      </aside>

    </div>
  </div>

  <?php if (!empty($can_cancel)): ?>
    <?php
    $cancelModal = [
      'id' => 'cancel-document-modal',
      'action' => '/Tandain/document/cancel/' . rawurlencode($document['id']),
      'title' => 'Batalkan Pengajuan Dokumen',
      'message' => 'Pengajuan akan dihentikan dan dipindahkan ke status Dibatalkan. Sertakan alasan pembatalan.',
      'placeholder' => 'Jelaskan alasan pembatalan pengajuan...',
      'csrf_token' => $csrf_token ?? csrfToken(),
    ];
    ?>
    <?php require 'views/layouts/cancel_modal.php'; ?>
  <?php endif; ?>
</main>

<?php require_once 'views/layouts/footer.php'; ?>