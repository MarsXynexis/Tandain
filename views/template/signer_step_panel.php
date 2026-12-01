<div id="builder-step2-sidebar" class="hidden flex-col gap-4">

  <div class="bg-surface-container-low/70 border border-outline-variant rounded-xl p-4 flex flex-col gap-3 shadow-sm">
    <div class="flex items-start justify-between gap-2">
      <div>
        <h3 class="font-label-md text-sm font-bold text-primary">Slot Penandatangan</h3>
        <p class="font-body-sm text-xs text-on-surface-variant">Urutan tanda tangan selalu berurutan mulai dari Slot 1 hingga terakhir.</p>
      </div>

      <button id="btn-add-signature-slot" type="button" class="btn-sm inline-flex shrink-0 items-center gap-1 bg-brand hover:bg-brand-hover text-white font-semibold transition-colors shadow-sm">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
        <span>Tambah</span>
      </button>
    </div>

    <p class="sr-only" role="status" id="signer-announcement"></p>

    <button id="slot-picker-trigger" type="button" class="hidden" aria-hidden="true"></button>

    <div id="slot-picker-panel" class="hidden rounded-xl border border-brand/30 bg-white p-3 space-y-2 shadow-sm">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-primary">Pilih penandatangan untuk <span id="slot-picker-target">Slot 1</span></span>
      </div>

      <?php require 'views/layouts/signer_picker.php'; ?>
    </div>

    <div id="signature-slots-empty" class="rounded-lg border border-dashed border-outline-variant bg-white px-3 py-5 text-center text-xs text-on-surface-variant">
      Belum ada slot tanda tangan. Klik "Tambah" untuk membuat slot TTD.
    </div>

    <div id="signature-slots-container" class="flex flex-col gap-3"></div>
  </div>

  <div class="rounded-xl border border-outline-variant bg-surface-container-low/60 p-4 text-xs text-on-surface-variant space-y-1.5">
    <p class="font-semibold text-primary">Cara menempatkan kotak TTD:</p>
    <p>Tarik tombol <span class="font-semibold text-primary">Tarik TTD N</span> ke posisi yang diinginkan di lembar surat, atau klik di badan surat lalu tekan <span class="font-semibold text-primary">Sisipkan di Kursor</span>.</p>
    <p>Nama lengkap dan NIP/NIM penandatangan akan tercetak otomatis di bawah kotak TTD saat surat diajukan.</p>
  </div>

</div>

<?php require 'views/layouts/signer_badges.php'; ?>

<template id="signature-slot-row-template">
  <div data-slot-card class="rounded-xl border border-outline-variant bg-white p-3.5 shadow-sm flex flex-col gap-3">

    <div class="flex items-center justify-between gap-2 pb-2 border-b border-surface-container">
      <div class="flex items-center gap-2 min-w-0">
        <span data-slot-badge class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-white">1</span>
        <span data-slot-heading class="font-label-md text-xs font-bold text-primary truncate">Slot TTD 1</span>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button type="button" data-slot-up title="Naikkan urutan" class="p-1 rounded-md border border-outline-variant text-on-surface-variant hover:text-primary hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_upward</span>
        </button>

        <button type="button" data-slot-down title="Turunkan urutan" class="p-1 rounded-md border border-outline-variant text-on-surface-variant hover:text-primary hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_downward</span>
        </button>

        <button type="button" data-slot-remove title="Hapus slot" class="p-1 rounded-md border border-outline-variant text-[#b91c1c] hover:bg-red-50 transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
        </button>
      </div>
    </div>

    <div class="flex flex-col gap-2.5">
      <div class="flex flex-col gap-1">
        <label class="font-label-sm text-xs font-semibold text-primary">Label Jabatan <span class="text-[#b91c1c]">*</span></label>
        <input type="text" data-slot-input="label" maxlength="100" placeholder="Contoh: Ketua Jurusan" class="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-primary font-body-sm text-xs focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all">
      </div>

      <div class="flex flex-col gap-1">
        <label class="font-label-sm text-xs font-semibold text-primary">Tipe Penandatangan</label>
        <select data-slot-input="mode" class="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-primary font-body-sm text-xs focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all">
          <option value="FIXED">Tetap (Ditentukan Admin)</option>
          <option value="REQUESTER">Dipilih Pemohon</option>
        </select>
      </div>

      <div data-slot-fixed-wrap class="flex flex-col gap-2">
        <div data-slot-signer-box class="hidden rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2">
          <p data-slot-signer-name class="text-xs font-bold text-primary truncate"></p>
          <p data-slot-signer-meta class="text-[11px] text-on-surface-variant truncate"></p>
          <p data-slot-signer-warning class="hidden mt-1 text-[11px] font-semibold text-[#b91c1c]">Penandatangan tidak aktif atau belum memiliki sertifikat TTE aktif.</p>
        </div>

        <button type="button" data-slot-pick-signer class="btn-sm inline-flex items-center justify-center gap-1.5 border border-outline-variant bg-surface-container-low hover:bg-surface-container text-primary font-semibold transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">person_search</span>
          <span data-slot-pick-label>Pilih Penandatangan</span>
        </button>
      </div>

      <label data-slot-requester-wrap class="hidden items-start gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 cursor-pointer select-none">
        <input type="checkbox" data-slot-input="allow_self" class="mt-0.5 h-4 w-4 rounded border-outline-variant text-brand focus:ring-brand cursor-pointer">
        <span class="font-body-sm text-xs text-primary leading-snug">Pemohon boleh mengisi slot ini dengan dirinya sendiri</span>
      </label>
    </div>

    <div class="flex flex-col gap-2 pt-2 border-t border-surface-container">
      <div class="flex items-center justify-between gap-2">
        <span data-slot-status class="inline-flex items-center gap-1 rounded-full bg-surface-container px-2 py-0.5 text-[11px] font-semibold text-on-surface-variant">Belum ditempatkan</span>
        <button type="button" data-slot-remove-box class="hidden text-[11px] font-semibold text-[#b91c1c] hover:underline">Cabut dari surat</button>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-slot-drag draggable="true" class="btn-sm inline-flex flex-1 items-center justify-center gap-1 border border-[#bfdbfe] bg-[#eff6ff] hover:bg-[#dbeafe] text-[#004B87] font-semibold cursor-grab active:cursor-grabbing transition-colors">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">drag_indicator</span>
          <span data-slot-drag-label>Tarik TTD 1</span>
        </button>

        <button type="button" data-slot-insert-cursor class="btn-sm inline-flex items-center justify-center gap-1 border border-outline-variant bg-white hover:bg-surface-container-low text-primary font-semibold transition-colors" title="Sisipkan kotak TTD di posisi kursor pada surat">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">add_box</span>
          <span>Sisipkan</span>
        </button>
      </div>
    </div>

  </div>
</template>
