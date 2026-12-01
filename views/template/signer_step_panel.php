<div id="builder-step2-sidebar" class="hidden flex-col gap-3">

  <div class="flex items-center justify-between gap-2">
    <h3 class="font-headline-sm text-headline-sm font-semibold text-primary">Penandatangan</h3>

    <button id="btn-add-signature-slot" type="button" class="btn-sm inline-flex shrink-0 items-center gap-1 bg-brand hover:bg-brand-hover text-white font-semibold transition-colors">
      <span class="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
      <span>Tambah</span>
    </button>
  </div>

  <p class="sr-only" role="status" id="signer-announcement"></p>

  <button id="slot-picker-trigger" type="button" class="hidden" aria-hidden="true"></button>

  <div id="slot-picker-panel" class="hidden rounded-lg border border-brand/40 bg-surface-container-lowest p-3 space-y-2 shadow-sm">
    <span class="block text-xs font-semibold text-primary">Pilih penandatangan untuk <span id="slot-picker-target">Slot 1</span></span>

    <?php require 'views/layouts/signer_picker.php'; ?>
  </div>

  <div id="signature-slots-empty" class="rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest px-3 py-5 text-center text-xs text-on-surface-variant">
    Belum ada penandatangan. Klik "Tambah" untuk membuat slot TTD.
  </div>

  <div id="signature-slots-container" class="space-y-2.5"></div>

  <p class="text-xs text-on-surface-variant pt-1">Urutan tanda tangan mengikuti nomor slot. Tarik kotak TTD ke posisi yang diinginkan pada surat.</p>

</div>

<?php require 'views/layouts/signer_badges.php'; ?>

<template id="signature-slot-row-template">
  <div data-slot-card class="p-3 rounded-lg border border-outline-variant bg-surface-container-lowest space-y-2.5">

    <div class="flex items-start gap-2.5">
      <span data-slot-badge class="w-7 h-7 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</span>

      <div class="min-w-0 flex-1 space-y-0.5">
        <input type="text" data-slot-input="label" maxlength="100" placeholder="Label jabatan (mis. Ketua Jurusan)" class="w-full h-8 px-2.5 rounded-md border border-outline-variant bg-white text-sm font-semibold text-primary placeholder:font-normal placeholder:text-on-surface-variant/60 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition">
        <p class="text-xs text-on-surface-variant" data-slot-status>Belum ditempatkan</p>
      </div>

      <div class="flex items-center gap-0.5 shrink-0">
        <button type="button" data-slot-up title="Naikkan urutan" class="p-1 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_upward</span>
        </button>

        <button type="button" data-slot-down title="Turunkan urutan" class="p-1 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_downward</span>
        </button>

        <button type="button" data-slot-remove title="Hapus slot" class="p-1 rounded text-on-surface-variant hover:text-[#b91c1c] hover:bg-red-50 transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-surface-container" role="group" aria-label="Tipe penandatangan">
      <button type="button" data-slot-mode-btn="FIXED" class="py-1.5 px-2 rounded-md text-xs font-semibold transition-colors">Tetap</button>
      <button type="button" data-slot-mode-btn="REQUESTER" class="py-1.5 px-2 rounded-md text-xs font-semibold transition-colors">Dipilih Pemohon</button>
    </div>

    <div data-slot-fixed-wrap class="space-y-1.5">
      <div data-slot-signer-box class="hidden flex items-center justify-between gap-2 rounded-md bg-surface-container-low px-2.5 py-1.5">
        <div class="min-w-0">
          <p data-slot-signer-name class="text-xs font-semibold text-primary truncate"></p>
          <p data-slot-signer-meta class="text-[11px] text-on-surface-variant truncate"></p>
          <p data-slot-signer-warning class="hidden text-[11px] font-semibold text-[#b91c1c]">Tidak aktif / tanpa sertifikat aktif</p>
        </div>

        <button type="button" data-slot-change-signer class="shrink-0 text-xs font-semibold text-secondary hover:underline">Ganti</button>
      </div>

      <button type="button" data-slot-pick-signer class="btn-sm w-full inline-flex items-center justify-center gap-1.5 border border-outline-variant bg-white hover:bg-surface-container-low text-primary font-semibold transition-colors">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">person_search</span>
        <span data-slot-pick-label>Pilih Penandatangan</span>
      </button>
    </div>

    <label data-slot-requester-wrap class="hidden items-center gap-2 text-xs text-on-surface-variant cursor-pointer select-none">
      <input type="checkbox" data-slot-input="allow_self" class="h-3.5 w-3.5 rounded border-outline-variant text-brand focus:ring-brand cursor-pointer">
      <span>Pemohon boleh mengisi slot ini dengan dirinya sendiri</span>
    </label>

    <div class="flex items-center gap-1.5 pt-1">
      <button type="button" data-slot-drag draggable="true" class="btn-sm flex-1 inline-flex items-center justify-center gap-1 font-semibold cursor-grab active:cursor-grabbing transition-colors">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">drag_indicator</span>
        <span data-slot-drag-label>Tarik TTD 1</span>
      </button>

      <button type="button" data-slot-insert-cursor class="btn-sm inline-flex items-center justify-center border border-outline-variant bg-white hover:bg-surface-container-low text-primary font-semibold transition-colors" title="Sisipkan di posisi kursor pada surat">
        Sisipkan
      </button>

      <button type="button" data-slot-remove-box class="btn-sm hidden items-center justify-center border border-outline-variant text-error hover:bg-error-container/40 font-semibold transition-colors" title="Cabut kotak dari surat">
        Hapus
      </button>
    </div>

  </div>
</template>
