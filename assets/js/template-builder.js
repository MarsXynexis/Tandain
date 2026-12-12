function setupTemplateBuilder(config) {
  const options = config && typeof config === 'object' ? config : {};
  const INITIAL_SCHEMA_FIELDS = Array.isArray(options.initialSchemaFields) ? options.initialSchemaFields : [];
  const INITIAL_SIGNATURE_SLOTS = Array.isArray(options.initialSignatureSlots) ? options.initialSignatureSlots : [];
  const LOAD_DEFAULT_BODY = Boolean(options.loadDefaultBody);

  const PAGE_WIDTH_MM = 210;
  const SLOT_WIDTH_MM = 58;
  const SLOT_HEIGHT_MM = 18;
  const STEP2_MIN_SPACER_PX = 180;
  const MIN_Y_OFFSET_MM = -3000;
  const MAX_Y_OFFSET_MM = 500;

  const DEFAULT_INITIAL_BODY = '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT KETERANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n<p style="text-align: justify; margin: 0 0 10px 0;">Yang bertanda tangan di bawah ini menerangkan dengan sesungguhnya bahwa:</p>\n<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n</table>\n<p style="text-align: justify; margin: 0 0 10px 0;">Adalah benar mahasiswa terdaftar aktif di Politeknik Negeri Jakarta pada semester berjalan.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan Teknik Informatika dan Komputer,</p>\n      <div data-slot-anchor="1" style="height: 1px;"></div>\n    </td>\n  </tr>\n</table>\n';

  const PRESETS = {
    sk_mhs: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT KETERANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n<p style="text-align: justify; margin: 0 0 10px 0;">Yang bertanda tangan di bawah ini menerangkan dengan sesungguhnya bahwa:</p>\n<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n</table>\n<p style="text-align: justify; margin: 0 0 10px 0;">Adalah benar mahasiswa terdaftar aktif pada jurusan kami untuk tahun akademik berjalan dan berkelakuan baik dalam mengikuti seluruh kegiatan akademik di Politeknik Negeri Jakarta.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan Teknik Informatika dan Komputer,</p>\n      <div data-slot-anchor="1" style="height: 1px;"></div>\n    </td>\n  </tr>\n</table>\n',
    pengumuman: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700; letter-spacing: 0.5px;">PENGUMUMAN</p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n  <p style="margin: 12px 0 0 0; font-size: 10.5pt;">tentang</p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt; font-weight: 700;">Perubahan Mekanisme Pengajuan Surat Keterangan Mahasiswa</p>\n</div>\n<p style="text-align: justify; margin: 0 0 12px 0;">Diberitahukan kepada seluruh mahasiswa Politeknik Negeri Jakarta bahwa terdapat perubahan mekanisme pengajuan surat keterangan mahasiswa yang semula diajukan melalui laman surat-akademik.pnj.ac.id, untuk sementara waktu diajukan melalui link sebagai berikut :</p>\n<p style="text-align: center; margin: 12px 0; font-weight: 700;"><a href="https://s.pnj.ac.id/SuratKeteranganOnline" style="color: #000000; text-decoration: underline;">https://s.pnj.ac.id/SuratKeteranganOnline</a></p>\n<p style="text-align: justify; margin: 0 0 12px 0;">Sehubungan dengan perubahan tersebut, seluruh mahasiswa yang membutuhkan surat keterangan diharapkan untuk mengajukan permohonan melalui tautan yang telah disediakan dengan mengisi data dan melengkapi persyaratan sesuai dengan ketentuan yang berlaku.</p>\n<p style="text-align: justify; margin: 0 0 12px 0;">Dengan adanya perubahan mekanisme ini, diharapkan proses pengajuan dan pelayanan surat keterangan mahasiswa dapat berjalan lebih tertib, efektif, dan mudah diakses.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian pengumuman ini disampaikan untuk menjadi perhatian seluruh mahasiswa. Atas perhatian dan kerja samanya, diucapkan terima kasih.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 20px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">{{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Wakil Direktur Bidang Akademik,</p>\n      <div data-slot-anchor="1" data-keep-spacer="1" style="height: 118px;"><br></div>\n    </td>\n  </tr>\n</table>\n<div class="pnj-tembusan" style="margin-top: 18px; font-size: 10pt; line-height: 1.35; text-align: left;">\n  <p style="margin: 0 0 2px 0;">Tembusan :</p>\n  <ol style="margin: 2px 0 0 0; padding-left: 20px;">\n    <li>Direktur;</li>\n    <li>Para Wakil Direktur;</li>\n    <li>Para Ketua Jurusan;</li>\n    <li>Koordinator PSDKU Kab. Demak;</li>\n    <li>Koordinator PSDKU Kota Pekalongan;</li>\n    <li>Kabag. Akademik dan Kemahasiswaan.</li>\n  </ol>\n</div>\n',
    rekomendasi_2ttd: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT PENGANTAR PRAKTEK KERJA LAPANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n<p style="text-align: justify; margin: 0 0 10px 0;">Pimpinan Jurusan Teknik Informatika dan Komputer Politeknik Negeri Jakarta dengan ini menerangkan bahwa mahasiswa berikut:</p>\n<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n</table>\n<p style="text-align: justify; margin: 0 0 10px 0;">Diberikan rekomendasi dan pengantar resmi untuk melaksanakan kegiatan Praktek Kerja Lapangan (PKL) / Magang Industri pada instansi mitra sesuai ketentuan kurikulum pendidikan vokasi Politeknik Negeri Jakarta.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian surat pengantar ini diberikan untuk dapat dipergunakan sebagaimana mestinya.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-right: 15px;">\n      <p style="margin: 0 0 2px 0;">Mengetahui,</p>\n      <p style="margin: 0 0 4px 0;">Koordinator Program Studi,</p>\n      <div data-slot-anchor="1" style="height: 1px;"></div>\n    </td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 15px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan TIK,</p>\n      <div data-slot-anchor="2" style="height: 1px;"></div>\n    </td>\n  </tr>\n</table>\n'
  };

  const PRESET_SLOTS = {
    sk_mhs: [
      { label: 'Ketua Jurusan Teknik Informatika dan Komputer', mode: 'REQUESTER', signer_id: null, allow_self: false, x: null, y_offset: null, signer: null }
    ],
    pengumuman: [
      { label: 'Wakil Direktur Bidang Akademik', mode: 'REQUESTER', signer_id: null, allow_self: false, x: null, y_offset: null, signer: null }
    ],
    rekomendasi_2ttd: [
      { label: 'Koordinator Program Studi', mode: 'REQUESTER', signer_id: null, allow_self: false, x: null, y_offset: null, signer: null },
      { label: 'Ketua Jurusan TIK', mode: 'REQUESTER', signer_id: null, allow_self: false, x: null, y_offset: null, signer: null }
    ]
  };

  const SNIPPETS = {
    title: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT KETERANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n',
    applicant_table: '<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Email</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{email}}</td>\n  </tr>\n</table>\n',
    ttd_single: '<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan Teknik Informatika dan Komputer,</p>\n      <div style="margin: 4px 0;"><br></div>\n    </td>\n  </tr>\n</table>\n<p style="margin: 16px 0 0 0;"><br></p>\n',
    ttd_double: '<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-right: 15px;">\n      <p style="margin: 0 0 2px 0;">Mengetahui,</p>\n      <p style="margin: 0 0 4px 0;">Koordinator Program Studi,</p>\n      <div style="margin: 4px 0;"><br></div>\n    </td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 15px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan TIK,</p>\n      <div style="margin: 4px 0;"><br></div>\n    </td>\n  </tr>\n</table>\n<p style="margin: 16px 0 0 0;"><br></p>\n',
    tembusan: '<div class="pnj-tembusan" style="margin-top: 18px; font-size: 10pt; line-height: 1.35; text-align: left;">\n  <p style="margin: 0 0 2px 0;">Tembusan :</p>\n  <ol style="margin: 2px 0 0 0; padding-left: 20px;">\n    <li>Wakil Direktur Bidang Akademik;</li>\n    <li>Ketua Jurusan terkait;</li>\n    <li>Arsip.</li>\n  </ol>\n</div>\n<p style="margin: 16px 0 0 0;"><br></p>\n'
  };

  const RESERVED_TAG_KEYS = new Set([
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
    'tanggal_surat'
  ]);

  const BLOCK_TAGS = new Set(['TABLE', 'DIV', 'P', 'OL', 'UL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);

  const builderForm = document.getElementById('template-builder-form');
  const clientErrorBox = document.getElementById('builder-client-error');
  const titleInput = document.getElementById('template-title');
  const codeInput = document.getElementById('template-code');
  const editableEl = document.getElementById('pnj-letter-body-editable');
  const hiddenHtmlInput = document.getElementById('html-content-hidden');
  const signatureSlotsHidden = document.getElementById('signature-slots-hidden');
  const schemaContainer = document.getElementById('schema-fields-container');
  const schemaEmptyState = document.getElementById('schema-empty-state');
  const schemaTemplate = document.getElementById('schema-row-template');
  const addFieldBtn = document.getElementById('btn-add-field');
  const dynamicCheatSheet = document.getElementById('cheat-sheet-dynamic');
  const exportSheetEl = document.getElementById('pnj-a4-export-sheet');
  const testPdfBtn = document.getElementById('btn-test-pdf');
  const testPdfLabel = document.getElementById('btn-test-pdf-label');
  const pdfModal = document.getElementById('pdf-test-modal');
  const pdfIframe = document.getElementById('pdf-test-iframe');
  const pdfMeta = document.getElementById('pdf-test-meta');
  const pdfDownloadLink = document.getElementById('btn-download-test-pdf');
  const closePdfModalBtn = document.getElementById('btn-close-pdf-modal');
  const cancelPdfModalBtn = document.getElementById('btn-cancel-pdf-modal');

  const stepOneOnlySections = Array.prototype.slice.call(document.querySelectorAll('[data-step-only="1"]'));
  const stepTwoStageWrap = document.getElementById('builder-step2-stage-wrap');
  const positionSheetEl = document.getElementById('pnj-a4-position-sheet');
  const stepOneSidebar = document.getElementById('builder-step1-sidebar');
  const stepTwoSidebar = document.getElementById('builder-step2-sidebar');
  const editorSectionTitle = document.getElementById('editor-section-title');
  const editorSectionSubtitle = document.getElementById('editor-section-subtitle');
  const editorStepHintText = document.getElementById('editor-step-hint-text');
  const prevStepBtn = document.getElementById('btn-prev-step');
  const nextStepBtn = document.getElementById('btn-next-step');
  const submitTemplateBtn = document.getElementById('btn-submit-template');

  const addSignatureSlotBtn = document.getElementById('btn-add-signature-slot');
  const slotsContainer = document.getElementById('signature-slots-container');
  const slotsEmptyState = document.getElementById('signature-slots-empty');
  const slotRowTemplate = document.getElementById('signature-slot-row-template');
  const slotPickerTrigger = document.getElementById('slot-picker-trigger');
  const slotPickerPanel = document.getElementById('slot-picker-panel');
  const slotPickerTarget = document.getElementById('slot-picker-target');

  let activePdfBlobUrl = null;
  let savedSelectionRange = null;
  let activeStep = 1;
  let signatureSlots = [];
  let activePickerSlotIndex = -1;

  function isSlotPlaced(slot) {
    return Boolean(
      slot
      && slot.x !== null
      && slot.x !== undefined
      && slot.x !== ''
      && slot.y_offset !== null
      && slot.y_offset !== undefined
      && slot.y_offset !== ''
      && Number.isFinite(Number(slot.x))
      && Number.isFinite(Number(slot.y_offset))
    );
  }

  function cleanTrailingEmptyParagraphs(rawHtml) {
    const tempWrap = document.createElement('div');
    tempWrap.innerHTML = String(rawHtml || '');

    let lastChild = tempWrap.lastElementChild;

    while (
      lastChild
      && lastChild.tagName === 'P'
      && lastChild.textContent.trim() === ''
      && !lastChild.querySelector('img, table, hr, input, [data-slot-anchor]')
    ) {
      lastChild.remove();
      lastChild = tempWrap.lastElementChild;
    }

    return tempWrap.innerHTML.trim();
  }

  function serializeEditorHtml() {
    let serialized = '';

    if (editableEl) {
      const stripped = editableEl.innerHTML.replace(/\{\{\s*kolom_ttd_[1-9][0-9]*\s*\}\}/gi, '');
      serialized = cleanTrailingEmptyParagraphs(stripped);
    }

    return serialized;
  }

  function buildNormalizedSignatureSlots() {
    return signatureSlots.map(function (slot, index) {
      const mode = slot.mode === 'FIXED' ? 'FIXED' : 'REQUESTER';
      const placed = isSlotPlaced(slot);

      return {
        slot: index + 1,
        label: String(slot.label || '').trim(),
        mode: mode,
        signer_id: mode === 'FIXED' && slot.signer_id ? String(slot.signer_id) : null,
        allow_self: mode === 'REQUESTER' && Boolean(slot.allow_self),
        x: placed ? Number(Number(slot.x).toFixed(6)) : null,
        y_offset: placed ? Number(Number(slot.y_offset).toFixed(2)) : null
      };
    });
  }

  function buildSlotsForRenderer() {
    return signatureSlots.map(function (slot, index) {
      const mode = slot.mode === 'FIXED' ? 'FIXED' : 'REQUESTER';
      const placed = isSlotPlaced(slot);

      return {
        slot: index + 1,
        label: String(slot.label || '').trim(),
        mode: mode,
        signer_id: mode === 'FIXED' && slot.signer_id ? String(slot.signer_id) : null,
        allow_self: mode === 'REQUESTER' && Boolean(slot.allow_self),
        x: placed ? Number(slot.x) : null,
        y_offset: placed ? Number(slot.y_offset) : null,
        signer: mode === 'FIXED' && slot.signer ? slot.signer : null
      };
    });
  }

  function syncHiddenInput() {
    if (editableEl && hiddenHtmlInput) {
      hiddenHtmlInput.value = serializeEditorHtml();
    }

    if (signatureSlotsHidden) {
      signatureSlotsHidden.value = JSON.stringify(buildNormalizedSignatureSlots());
    }
  }

  function ensureTrailingParagraph() {
    if (editableEl) {
      const lastChild = editableEl.lastElementChild;

      if (!lastChild || lastChild.tagName !== 'P') {
        const p = document.createElement('p');
        p.style.margin = '16px 0 0 0';
        p.innerHTML = '<br>';
        editableEl.appendChild(p);
      }
    }
  }

  function getActiveAlignment() {
    let alignment = 'justifyLeft';

    if (document.queryCommandState) {
      if (document.queryCommandState('justifyCenter')) {
        alignment = 'justifyCenter';
      } else if (document.queryCommandState('justifyRight')) {
        alignment = 'justifyRight';
      } else if (document.queryCommandState('justifyFull')) {
        alignment = 'justifyFull';
      } else if (document.queryCommandState('justifyLeft')) {
        alignment = 'justifyLeft';
      }
    } else {
      const sel = window.getSelection();

      if (sel && sel.rangeCount > 0 && sel.anchorNode) {
        let node = sel.anchorNode;

        if (node.nodeType === 3) {
          node = node.parentNode;
        }

        if (!editableEl || !editableEl.contains(node)) {
          alignment = null;
        } else {
          let current = node;
          let resolved = null;

          while (current && current !== editableEl && resolved === null) {
            if (current.nodeType === 1) {
              const inlineAlign = current.style ? current.style.textAlign : '';
              const computedAlign = window.getComputedStyle(current).textAlign;
              const activeValue = inlineAlign || computedAlign;

              if (activeValue === 'center') {
                resolved = 'justifyCenter';
              } else if (activeValue === 'right' || activeValue === 'end') {
                resolved = 'justifyRight';
              } else if (activeValue === 'justify') {
                resolved = 'justifyFull';
              } else if (activeValue === 'left' || activeValue === 'start') {
                resolved = 'justifyLeft';
              }
            }

            current = current.parentNode;
          }

          if (resolved !== null) {
            alignment = resolved;
          }
        }
      }
    }

    return alignment;
  }

  function updateToolbarActiveStates() {
    if (editableEl) {
      const sel = window.getSelection();
      let isInsideEditor = false;

      if (sel && sel.rangeCount > 0 && sel.anchorNode) {
        let checkNode = sel.anchorNode;

        if (checkNode.nodeType === 3) {
          checkNode = checkNode.parentNode;
        }

        if (checkNode && (checkNode === editableEl || editableEl.contains(checkNode))) {
          isInsideEditor = true;
        }
      }

      const activeAlign = isInsideEditor ? getActiveAlignment() : null;

      document.querySelectorAll('[data-cmd]').forEach(function (button) {
        const cmd = button.getAttribute('data-cmd');
        let isActive = false;

        if (isInsideEditor && cmd) {
          if (cmd === 'justifyLeft' || cmd === 'justifyCenter' || cmd === 'justifyRight' || cmd === 'justifyFull') {
            if (cmd === activeAlign) {
              isActive = true;
            }
          } else {
            try {
              if (document.queryCommandState && document.queryCommandState(cmd)) {
                isActive = true;
              }
            } catch (e) {
              isActive = false;
            }
          }
        }

        if (isActive) {
          button.classList.add('is-active');
          button.setAttribute('aria-pressed', 'true');
        } else {
          button.classList.remove('is-active');
          button.setAttribute('aria-pressed', 'false');
        }
      });
    }
  }

  function showClientError(message) {
    if (clientErrorBox) {
      showNotice(clientErrorBox, message);
      clientErrorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function clearClientError() {
    if (clientErrorBox) {
      hideNotice(clientErrorBox);
    }
  }

  const STOP_WORDS = new Set([
    'dan', 'atau', 'yang', 'di', 'ke', 'dari', 'untuk', 'pada',
    'saat', 'dengan', 'ini', 'oleh', 'bagi', 'tentang', 'sebagai'
  ]);

  const PHRASE_MAP = {
    'nama lengkap': 'nama',
    'keperluan pengajuan': 'keperluan',
    'keperluan surat': 'keperluan',
    'perihal pengajuan': 'perihal',
    'perihal surat': 'perihal',
    'tujuan pengajuan': 'tujuan',
    'tujuan magang': 'tujuan_magang',
    'tujuan surat': 'tujuan',
    'alamat lengkap': 'alamat',
    'alamat domisili': 'alamat',
    'alasan permohonan': 'alasan',
    'alasan pengajuan': 'alasan',
    'nomor telepon': 'telepon',
    'no telepon': 'telepon',
    'nomor hp': 'no_hp',
    'no hp': 'no_hp',
    'nomor whatsapp': 'no_wa',
    'no wa': 'no_wa',
    'nama instansi': 'instansi',
    'nama perusahaan': 'perusahaan'
  };

  function simplifyLabelToSnakeCase(rawLabel, trimEdges) {
    let text = String(rawLabel || '').toLowerCase().trim();
    let result = '';

    if (text !== '') {
      const phrases = Object.keys(PHRASE_MAP);
      let exactMatch = '';

      for (let i = 0; i < phrases.length; i++) {
        if (text === phrases[i]) {
          exactMatch = PHRASE_MAP[phrases[i]];
          break;
        }
      }

      if (exactMatch !== '') {
        result = exactMatch;
      } else {
        for (let i = 0; i < phrases.length; i++) {
          const phrase = phrases[i];
          const pattern = new RegExp('\\b' + phrase + '\\b', 'g');
          text = text.replace(pattern, PHRASE_MAP[phrase]);
        }

        const rawWords = text.replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/);
        const filtered = rawWords.filter(function (word) {
          return word && !STOP_WORDS.has(word);
        });

        const activeWords = filtered.length > 0 ? filtered : rawWords;
        result = activeWords.slice(0, 3).join('_');

        if (trimEdges) {
          result = result.replace(/_+/g, '_').replace(/^_+|_+$/g, '');
        }
      }
    }

    return result;
  }

  function slugifySnakeCase(rawText, trimEdges) {
    const text = String(rawText || '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
    let normalized = text.replace(/[^a-z0-9_]+/g, '_');

    if (trimEdges) {
      normalized = normalized.replace(/_+/g, '_').replace(/^_+|_+$/g, '');
    }

    return normalized;
  }

  function normalizeTemplateCode(rawCode) {
    return String(rawCode || '').toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9_-]/g, '');
  }

  function isReservedTagKey(tagKey) {
    return RESERVED_TAG_KEYS.has(tagKey) || /^kolom_ttd_\d+$/.test(tagKey);
  }

  function readSchemaRows() {
    const rows = Array.prototype.slice.call(schemaContainer.querySelectorAll('[data-schema-row]'));
    const items = [];

    rows.forEach(function (row) {
      const labelInput = row.querySelector('[data-input="label"]');
      const nameInput = row.querySelector('[data-input="name"]');
      const typeInput = row.querySelector('[data-input="type"]');
      const requiredInput = row.querySelector('[data-input="required"]');
      const placeholderInput = row.querySelector('[data-input="placeholder"]');
      const optionsInput = row.querySelector('[data-input="options"]');
      const rawOptions = optionsInput ? optionsInput.value : '';
      const parsedOptions = rawOptions.split(',').map(function (opt) {
        return opt.trim();
      }).filter(function (opt) {
        return opt !== '';
      });

      items.push({
        rowEl: row,
        labelEl: labelInput,
        nameEl: nameInput,
        optionsEl: optionsInput,
        label: labelInput ? labelInput.value.trim() : '',
        name: slugifySnakeCase(nameInput ? nameInput.value : '', true),
        type: typeInput ? typeInput.value : 'text',
        required: requiredInput ? requiredInput.value === '1' : true,
        placeholder: placeholderInput ? placeholderInput.value.trim() : '',
        options: parsedOptions
      });
    });

    return items;
  }

  function updateRowNumbersAndPreviewBadges() {
    const rows = Array.prototype.slice.call(schemaContainer.querySelectorAll('[data-schema-row]'));

    rows.forEach(function (row, index) {
      const badgeEl = row.querySelector('[data-row-badge]');
      const nameInput = row.querySelector('[data-input="name"]');
      const tagPreviewEl = row.querySelector('[data-row-tag-preview]');
      const cleanName = slugifySnakeCase(nameInput ? nameInput.value : '', true);

      if (badgeEl) {
        badgeEl.textContent = 'Field #' + (index + 1);
      }

      if (tagPreviewEl) {
        if (cleanName !== '') {
          tagPreviewEl.textContent = '{{' + cleanName + '}}';
          tagPreviewEl.classList.remove('hidden');
          tagPreviewEl.classList.add('inline-flex');
        } else {
          tagPreviewEl.textContent = '';
          tagPreviewEl.classList.add('hidden');
          tagPreviewEl.classList.remove('inline-flex');
        }
      }
    });

    if (schemaEmptyState) {
      schemaEmptyState.classList.toggle('hidden', rows.length > 0);
    }
  }

  function renderDynamicCheatSheet() {
    const items = readSchemaRows().filter(function (item) {
      return item.name !== '';
    });

    dynamicCheatSheet.innerHTML = '';

    if (items.length === 0) {
      const emptyHint = document.createElement('span');
      emptyHint.className = 'text-xs text-on-surface-variant/80 italic';
      emptyHint.textContent = 'Belum ada kolom isian formulir.';
      dynamicCheatSheet.appendChild(emptyHint);
    } else {
      items.forEach(function (item) {
        const tagText = '{{' + item.name + '}}';
        const chipBtn = document.createElement('button');

        chipBtn.type = 'button';
        chipBtn.dataset.insertTag = tagText;
        chipBtn.title = item.label !== '' ? item.label : item.name;
        chipBtn.className = 'px-2.5 py-1 rounded-md border border-[#bfdbfe] bg-[#eff6ff] hover:bg-[#dbeafe] text-[#004B87] font-code-tabular text-xs font-semibold transition-colors shadow-sm';
        chipBtn.textContent = tagText;

        chipBtn.addEventListener('mousedown', function (e) {
          e.preventDefault();
        });

        chipBtn.addEventListener('click', function () {
          insertAtCursor(tagText);
        });

        dynamicCheatSheet.appendChild(chipBtn);
      });
    }
  }

  function setNameManualMode(nameInput, toggleLabel, labelInput, isManual, regenerate) {
    if (nameInput) {
      if (isManual) {
        nameInput.dataset.manual = 'true';
        nameInput.readOnly = false;
        nameInput.classList.remove('bg-surface-container/60', 'cursor-default');
        nameInput.classList.add('bg-surface-container-lowest', 'cursor-text');

        if (toggleLabel) {
          toggleLabel.textContent = 'Otomatis';
        }
      } else {
        nameInput.dataset.manual = 'false';
        nameInput.readOnly = true;
        nameInput.classList.add('bg-surface-container/60', 'cursor-default');
        nameInput.classList.remove('bg-surface-container-lowest', 'cursor-text');

        if (toggleLabel) {
          toggleLabel.textContent = 'Ubah';
        }

        if (regenerate) {
          nameInput.value = simplifyLabelToSnakeCase(labelInput ? labelInput.value : '', true);
        }
      }
    }
  }

  function saveCurrentSelection() {
    const sel = window.getSelection();

    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);

      if (editableEl && editableEl.contains(range.commonAncestorContainer)) {
        savedSelectionRange = range.cloneRange();
      }
    }
  }

  function findEnclosingParagraph(node) {
    let current = node;
    let found = null;

    if (current && current.nodeType === 3) {
      current = current.parentNode;
    }

    while (current && current !== editableEl && current.nodeName !== 'TD' && current.nodeName !== 'TH' && found === null) {
      if (current.nodeName === 'P') {
        found = current;
      }

      current = current.parentNode;
    }

    return found;
  }

  function insertAtCursor(text) {
    if (editableEl) {
      let range = null;
      const sel = window.getSelection();

      if (savedSelectionRange && editableEl.contains(savedSelectionRange.commonAncestorContainer)) {
        range = savedSelectionRange.cloneRange();
      } else if (sel && sel.rangeCount > 0) {
        const candidateRange = sel.getRangeAt(0);

        if (editableEl.contains(candidateRange.commonAncestorContainer)) {
          range = candidateRange.cloneRange();
        }
      }

      if (!range) {
        ensureTrailingParagraph();
        const lastChild = editableEl.lastElementChild;
        range = document.createRange();

        if (lastChild) {
          range.selectNodeContents(lastChild);
          range.collapse(false);
        } else {
          range.selectNodeContents(editableEl);
          range.collapse(false);
        }
      }

      editableEl.focus();

      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }

      range.deleteContents();

      if (text.indexOf('<') !== -1) {
        const temp = document.createElement('div');
        temp.innerHTML = text;
        const hasBlockContent = Array.from(temp.children).some(function (child) {
          return BLOCK_TAGS.has(child.tagName);
        });
        const enclosingP = hasBlockContent ? findEnclosingParagraph(range.commonAncestorContainer) : null;
        const frag = document.createDocumentFragment();
        let node;
        let lastNode;

        while ((node = temp.firstChild)) {
          lastNode = frag.appendChild(node);
        }

        if (enclosingP && enclosingP.parentNode) {
          if (enclosingP.textContent.trim() === '') {
            enclosingP.parentNode.insertBefore(frag, enclosingP);
            enclosingP.parentNode.removeChild(enclosingP);
          } else {
            enclosingP.parentNode.insertBefore(frag, enclosingP.nextSibling);
          }
        } else {
          range.insertNode(frag);
        }

        if (lastNode && sel) {
          range = range.cloneRange();
          range.setStartAfter(lastNode);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } else {
        const textNode = document.createTextNode(text);
        range.insertNode(textNode);
        range.setStartAfter(textNode);
        range.collapse(true);

        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }

      savedSelectionRange = range.cloneRange();

      ensureTrailingParagraph();
      syncHiddenInput();
    }
  }

  function attachRowEvents(row) {
    const labelInput = row.querySelector('[data-input="label"]');
    const nameInput = row.querySelector('[data-input="name"]');
    const toggleBtn = row.querySelector('[data-toggle-custom-name]');
    const toggleLabel = row.querySelector('[data-toggle-label]');
    const tagPreviewBtn = row.querySelector('[data-row-tag-preview]');
    const typeInput = row.querySelector('[data-input="type"]');
    const optionsWrap = row.querySelector('[data-options-wrap]');
    const removeBtn = row.querySelector('[data-remove-field]');

    if (tagPreviewBtn) {
      tagPreviewBtn.addEventListener('click', function () {
        const currentTag = tagPreviewBtn.textContent.trim();

        if (currentTag !== '') {
          insertAtCursor(currentTag);
        }
      });
    }

    if (toggleBtn && nameInput) {
      toggleBtn.addEventListener('click', function () {
        const nextManual = nameInput.dataset.manual !== 'true';

        setNameManualMode(nameInput, toggleLabel, labelInput, nextManual, !nextManual);

        if (nextManual) {
          nameInput.focus();
          nameInput.select();
        }

        updateRowNumbersAndPreviewBadges();
        renderDynamicCheatSheet();
      });
    }

    if (labelInput && nameInput) {
      labelInput.addEventListener('input', function () {
        if (nameInput.dataset.manual !== 'true') {
          nameInput.value = simplifyLabelToSnakeCase(labelInput.value, false);
          updateRowNumbersAndPreviewBadges();
          renderDynamicCheatSheet();
        }
      });

      labelInput.addEventListener('blur', function () {
        if (nameInput.dataset.manual !== 'true') {
          nameInput.value = simplifyLabelToSnakeCase(labelInput.value, true);
          updateRowNumbersAndPreviewBadges();
          renderDynamicCheatSheet();
        }
      });
    }

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        setNameManualMode(nameInput, toggleLabel, labelInput, true, false);
        updateRowNumbersAndPreviewBadges();
        renderDynamicCheatSheet();
      });

      nameInput.addEventListener('blur', function () {
        nameInput.value = slugifySnakeCase(nameInput.value, true);
        updateRowNumbersAndPreviewBadges();
        renderDynamicCheatSheet();
      });
    }

    if (typeInput && optionsWrap) {
      const checkType = function () {
        const isSelect = typeInput.value === 'select';
        optionsWrap.classList.toggle('hidden', !isSelect);
        optionsWrap.classList.toggle('flex', isSelect);
      };

      typeInput.addEventListener('change', checkType);
      checkType();
    }

    if (removeBtn) {
      removeBtn.addEventListener('click', function () {
        row.remove();
        updateRowNumbersAndPreviewBadges();
        renderDynamicCheatSheet();
      });
    }
  }

  function addSchemaRow(initialData) {
    if (schemaTemplate && schemaContainer) {
      const fragment = schemaTemplate.content.cloneNode(true);
      const row = fragment.querySelector('[data-schema-row]');

      if (row) {
        const labelInput = row.querySelector('[data-input="label"]');
        const nameInput = row.querySelector('[data-input="name"]');
        const toggleLabel = row.querySelector('[data-toggle-label]');
        const typeInput = row.querySelector('[data-input="type"]');
        const requiredInput = row.querySelector('[data-input="required"]');
        const placeholderInput = row.querySelector('[data-input="placeholder"]');
        const optionsInput = row.querySelector('[data-input="options"]');

        if (initialData) {
          if (labelInput) {
            labelInput.value = initialData.label || '';
          }

          if (nameInput) {
            nameInput.value = initialData.name || '';
          }

          const hasName = Boolean(initialData.name);
          const autoName = simplifyLabelToSnakeCase(initialData.label || '', true);
          const shouldEnableManual = hasName && initialData.name !== autoName;

          setNameManualMode(nameInput, toggleLabel, labelInput, shouldEnableManual, false);

          if (typeInput && initialData.type) {
            typeInput.value = initialData.type;
          }

          if (requiredInput) {
            requiredInput.value = initialData.required === false ? '0' : '1';
          }

          if (placeholderInput) {
            placeholderInput.value = initialData.placeholder || '';
          }

          if (optionsInput) {
            if (Array.isArray(initialData.options)) {
              optionsInput.value = initialData.options.join(', ');
            } else if (typeof initialData.options === 'string') {
              optionsInput.value = initialData.options;
            }
          }
        } else {
          setNameManualMode(nameInput, toggleLabel, labelInput, false, false);
        }

        attachRowEvents(row);
        schemaContainer.appendChild(row);

        updateRowNumbersAndPreviewBadges();
        renderDynamicCheatSheet();
      }
    }
  }

  function setSelectionToElementEnd(sel, targetEl) {
    const newRange = document.createRange();
    newRange.selectNodeContents(targetEl);
    newRange.collapse(false);
    sel.removeAllRanges();
    sel.addRange(newRange);
  }

  function handleTableEditorKeydown(e, sel, cell, block) {
    const table = cell.closest('table');
    const row = cell.parentElement;
    const isLastRow = row && table && row === table.rows[table.rows.length - 1];
    const isLastCell = row && cell === row.cells[row.cells.length - 1];
    const range = sel.getRangeAt(0);

    if (e.key === 'Enter') {
      const isBlockEmpty = !block || block.textContent.trim() === '' || block.innerHTML === '<br>';

      if (isBlockEmpty && isLastRow && isLastCell) {
        e.preventDefault();

        if (block && cell.children.length > 1) {
          block.remove();
        }

        ensureTrailingParagraph();
        let targetP = table.nextElementSibling;

        if (!targetP || targetP.tagName !== 'P') {
          targetP = document.createElement('p');
          targetP.style.margin = '16px 0 0 0';
          targetP.innerHTML = '<br>';
          table.parentNode.insertBefore(targetP, table.nextSibling);
        }

        setSelectionToElementEnd(sel, targetP);
        syncHiddenInput();
      }
    } else if (e.key === 'ArrowDown' && isLastRow && isLastCell && block === cell.lastElementChild) {
      ensureTrailingParagraph();
      const targetP = table.nextElementSibling;

      if (targetP) {
        e.preventDefault();
        setSelectionToElementEnd(sel, targetP);
      }
    } else if (e.key === 'Backspace') {
      const isBlockEmpty = block && (block.textContent.trim() === '' || block.innerHTML === '<br>');

      if (isBlockEmpty && block.previousElementSibling) {
        e.preventDefault();
        const prev = block.previousElementSibling;
        block.remove();
        setSelectionToElementEnd(sel, prev);
        syncHiddenInput();
      } else if (range.collapsed && range.startOffset === 0) {
        if (cell.cellIndex > 0) {
          e.preventDefault();
          setSelectionToElementEnd(sel, row.cells[cell.cellIndex - 1]);
        } else if (cell.cellIndex === 0) {
          const isRowEmpty = row.textContent.trim() === '';

          if (isRowEmpty) {
            e.preventDefault();
            const prevRow = row.previousElementSibling;
            row.remove();

            if (table.rows.length === 0) {
              const fallbackP = document.createElement('p');
              fallbackP.innerHTML = '<br>';
              fallbackP.style.margin = '0 0 12px 0';
              table.parentNode.insertBefore(fallbackP, table.nextSibling);
              table.remove();
              setSelectionToElementEnd(sel, fallbackP);
            } else if (prevRow) {
              setSelectionToElementEnd(sel, prevRow.cells[prevRow.cells.length - 1]);
            }

            syncHiddenInput();
          } else if (row.previousElementSibling) {
            e.preventDefault();
            const prevRow = row.previousElementSibling;
            setSelectionToElementEnd(sel, prevRow.cells[prevRow.cells.length - 1]);
          } else if (table.previousElementSibling) {
            e.preventDefault();
            setSelectionToElementEnd(sel, table.previousElementSibling);
          }
        }
      }
    }
  }

  function buildSampleValues() {
    const values = {
      nama_lengkap: 'Farhan Hariri',
      nomor_induk: '2507411050',
      program_studi: 'D4 Teknik Informatika',
      email: 'farhan.hariri.tik25@stu.pnj.ac.id',
      jabatan: 'Mahasiswa',
      nomor_surat: '042/PL3/TIK/PNJ/2026',
      tanggal_surat: window.PnjLetterRenderer ? window.PnjLetterRenderer.formatIndonesianDate() : '15 November 2026'
    };

    const schemaItems = readSchemaRows();

    schemaItems.forEach(function (field) {
      if (field.name !== '') {
        let sample = '';

        if (field.placeholder !== '') {
          sample = field.placeholder.replace(new RegExp('^contoh\\s*:\\s*', 'i'), '').trim();
        } else if (field.type === 'select' && field.options.length > 0) {
          sample = field.options[0];
        } else if (field.type === 'date') {
          sample = window.PnjLetterRenderer ? window.PnjLetterRenderer.formatIndonesianDate() : '15 November 2026';
        } else if (field.type === 'number') {
          sample = '4';
        } else {
          sample = '[' + (field.label || field.name) + ']';
        }

        values[field.name] = sample;
      }
    });

    return values;
  }

  function closePdfModal() {
    if (pdfModal) {
      pdfModal.classList.add('hidden');
      pdfModal.classList.remove('flex');
    }

    if (pdfIframe) {
      pdfIframe.src = 'about:blank';
    }

    if (activePdfBlobUrl) {
      URL.revokeObjectURL(activePdfBlobUrl);
      activePdfBlobUrl = null;
    }
  }

  function hasFollowingVisibleContent(containerEl, node) {
    let hasContent = false;
    let topBlock = node;

    while (topBlock && topBlock.parentNode && topBlock.parentNode !== containerEl) {
      topBlock = topBlock.parentNode;
    }

    if (topBlock && topBlock.parentNode === containerEl) {
      let sibling = topBlock.nextElementSibling;

      while (sibling && !hasContent) {
        if (sibling.textContent && sibling.textContent.trim() !== '') {
          hasContent = true;
        }

        sibling = sibling.nextElementSibling;
      }
    }

    return hasContent;
  }

  function convertLegacyTagsToAnchors() {
    if (editableEl && /\{\{\s*kolom_ttd_[1-9][0-9]*\s*\}\}/i.test(editableEl.innerHTML)) {
      const walker = document.createTreeWalker(editableEl, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let current = walker.nextNode();

      while (current) {
        if (/\{\{\s*kolom_ttd_[1-9][0-9]*\s*\}\}/i.test(current.nodeValue || '')) {
          textNodes.push(current);
        }

        current = walker.nextNode();
      }

      const tagRegex = /\{\{\s*kolom_ttd_([1-9][0-9]*)\s*\}\}/gi;

      textNodes.forEach(function (textNode) {
        const value = textNode.nodeValue || '';
        const keepSpacer = hasFollowingVisibleContent(editableEl, textNode);
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let match = tagRegex.exec(value);

        while (match !== null) {
          if (match.index > lastIndex) {
            fragment.appendChild(document.createTextNode(value.slice(lastIndex, match.index)));
          }

          const slotNum = parseInt(match[1], 10);

          if (Number.isInteger(slotNum) && slotNum >= 1) {
            const anchorDiv = document.createElement('div');
            anchorDiv.setAttribute('data-slot-anchor', String(slotNum));

            if (keepSpacer) {
              anchorDiv.setAttribute('data-keep-spacer', '1');
              anchorDiv.style.height = '118px';
              anchorDiv.innerHTML = '<br>';
            } else {
              anchorDiv.style.height = '1px';
            }

            fragment.appendChild(anchorDiv);
          }

          lastIndex = match.index + match[0].length;
          match = tagRegex.exec(value);
        }

        if (lastIndex < value.length) {
          fragment.appendChild(document.createTextNode(value.slice(lastIndex)));
        }

        if (textNode.parentNode) {
          textNode.parentNode.replaceChild(fragment, textNode);
        }

        tagRegex.lastIndex = 0;
      });
    }
  }

  function measureAndCleanAnchors(forceOverwrite) {
    if (editableEl) {
      convertLegacyTagsToAnchors();

      const anchors = Array.prototype.slice.call(editableEl.querySelectorAll('[data-slot-anchor]'));

      if (anchors.length > 0 && exportSheetEl && window.PnjLetterRenderer) {
        const rawWithAnchors = cleanTrailingEmptyParagraphs(editableEl.innerHTML);

        window.PnjLetterRenderer.renderIntoSheet(exportSheetEl, rawWithAnchors, buildSampleValues(), {
          isPreview: true,
          useOverlayLayout: true,
          signatureSlots: []
        });

        const metrics = window.PnjLetterRenderer.measureSheetMetrics(exportSheetEl);
        const measuredAnchors = [];

        if (metrics) {
          const slotWidthPx = SLOT_WIDTH_MM * metrics.pxPerMm;

          exportSheetEl.querySelectorAll('[data-slot-anchor]').forEach(function (anchorEl) {
            const slotNum = parseInt(anchorEl.getAttribute('data-slot-anchor'), 10);
            const slotIndex = slotNum - 1;

            if (
              Number.isInteger(slotNum)
              && slotIndex >= 0
              && slotIndex < signatureSlots.length
              && (forceOverwrite || !isSlotPlaced(signatureSlots[slotIndex]))
            ) {
              const rect = anchorEl.getBoundingClientRect();
              const relLeftPx = (rect.left - metrics.sheetRect.left) / metrics.renderScale;
              const relTopPx = (rect.top - metrics.sheetRect.top) / metrics.renderScale;
              const clampedLeftPx = Math.max(0, Math.min(relLeftPx, metrics.sheetWidthPx - slotWidthPx));

              measuredAnchors.push({
                slotIndex: slotIndex,
                x: Number((clampedLeftPx / metrics.sheetWidthPx).toFixed(6)),
                relTopPx: relTopPx
              });
            }
          });
        }

        anchors.forEach(function (anchorEl) {
          if (anchorEl.getAttribute('data-keep-spacer') === '1') {
            anchorEl.removeAttribute('data-slot-anchor');
            anchorEl.removeAttribute('data-keep-spacer');
          } else {
            let parentEl = anchorEl.parentElement;
            anchorEl.remove();

            while (
              parentEl
              && parentEl !== editableEl
              && parentEl.tagName === 'DIV'
              && parentEl.textContent.trim() === ''
              && parentEl.children.length === 0
            ) {
              const nextParent = parentEl.parentElement;
              parentEl.remove();
              parentEl = nextParent;
            }
          }
        });

        if (measuredAnchors.length > 0) {
          window.PnjLetterRenderer.renderIntoSheet(exportSheetEl, serializeEditorHtml(), buildSampleValues(), {
            isPreview: true,
            useOverlayLayout: true,
            signatureSlots: []
          });

          const cleanedMetrics = window.PnjLetterRenderer.measureSheetMetrics(exportSheetEl);
          const refMetrics = cleanedMetrics || metrics;

          if (refMetrics) {
            measuredAnchors.forEach(function (item) {
              const rawYOffset = (item.relTopPx - refMetrics.contentBottomPx) / refMetrics.pxPerMm;
              const clampedYOffset = Math.max(MIN_Y_OFFSET_MM, Math.min(rawYOffset, MAX_Y_OFFSET_MM));

              signatureSlots[item.slotIndex].x = item.x;
              signatureSlots[item.slotIndex].y_offset = Number(clampedYOffset.toFixed(2));
            });
          }
        }
      }
    }
  }

  function boxesOverlapMm(ax, ay, bx, by) {
    const aLeft = Math.max(0, Math.min(ax * PAGE_WIDTH_MM, PAGE_WIDTH_MM - SLOT_WIDTH_MM));
    const bLeft = Math.max(0, Math.min(bx * PAGE_WIDTH_MM, PAGE_WIDTH_MM - SLOT_WIDTH_MM));
    const overlapW = Math.min(aLeft + SLOT_WIDTH_MM, bLeft + SLOT_WIDTH_MM) - Math.max(aLeft, bLeft);
    const overlapH = Math.min(ay + SLOT_HEIGHT_MM, by + SLOT_HEIGHT_MM) - Math.max(ay, by);

    return overlapW > 1.0 && overlapH > 1.0;
  }

  function findOverlappingSlotIndices() {
    const overlapping = new Set();

    for (let i = 0; i < signatureSlots.length; i++) {
      if (isSlotPlaced(signatureSlots[i])) {
        for (let j = i + 1; j < signatureSlots.length; j++) {
          if (
            isSlotPlaced(signatureSlots[j])
            && boxesOverlapMm(
              Number(signatureSlots[i].x),
              Number(signatureSlots[i].y_offset),
              Number(signatureSlots[j].x),
              Number(signatureSlots[j].y_offset)
            )
          ) {
            overlapping.add(i);
            overlapping.add(j);
          }
        }
      }
    }

    return overlapping;
  }

  function refreshPositionOverlapState() {
    if (positionSheetEl) {
      const overlapping = findOverlappingSlotIndices();

      positionSheetEl.querySelectorAll('[data-positioned-slot]').forEach(function (slotEl) {
        const slotNum = parseInt(slotEl.getAttribute('data-positioned-slot'), 10);
        const stampEl = slotEl.querySelector('[data-ttd-slot]');

        if (stampEl && Number.isInteger(slotNum) && slotNum >= 1) {
          stampEl.classList.toggle('is-overlapping', overlapping.has(slotNum - 1));
        }
      });
    }
  }

  function refreshStep2BoxContent(slotIndex) {
    if (positionSheetEl && slotIndex >= 0 && slotIndex < signatureSlots.length) {
      const slotNum = slotIndex + 1;
      const boxEl = positionSheetEl.querySelector('[data-positioned-slot="' + slotNum + '"]');

      if (boxEl) {
        const slot = signatureSlots[slotIndex];
        const label = String(slot.label || '').trim() || ('Penandatangan ' + slotNum);
        const subEl = boxEl.querySelector('.pnj-ttd-stamp-sub');
        const identityEl = boxEl.querySelector('.pnj-ttd-identity');
        const hasFixedSigner = Boolean(slot.mode === 'FIXED' && slot.signer && slot.signer.full_name);

        if (subEl) {
          subEl.textContent = hasFixedSigner ? slot.signer.full_name : label;
        }

        if (identityEl) {
          identityEl.innerHTML = '';

          if (hasFixedSigner) {
            const nameSpan = document.createElement('span');
            nameSpan.className = 'pnj-ttd-signer-name';
            nameSpan.textContent = slot.signer.full_name;
            identityEl.appendChild(nameSpan);

            if (slot.signer.identity_number) {
              const roleLower = String(slot.signer.role_display_name || '').trim().toLowerCase();
              const idSpan = document.createElement('span');
              idSpan.className = 'pnj-ttd-signer-id';
              idSpan.textContent = (roleLower === 'mahasiswa' ? 'NIM ' : 'NIP ') + slot.signer.identity_number;
              identityEl.appendChild(idSpan);
            }
          } else {
            const placeholderName = document.createElement('span');
            placeholderName.className = 'pnj-ttd-signer-placeholder';
            placeholderName.textContent = '[Nama ' + label + ']';

            const placeholderId = document.createElement('span');
            placeholderId.className = 'pnj-ttd-signer-id-placeholder';
            placeholderId.textContent = '[NIP/NIM Penandatangan]';

            identityEl.appendChild(placeholderName);
            identityEl.appendChild(placeholderId);
          }
        }
      }
    }
  }

  function attachPointerDragToBox(boxEl, slotIndex) {
    const removeBtn = boxEl.querySelector('[data-positioned-slot-remove]');

    if (removeBtn) {
      removeBtn.addEventListener('pointerdown', function (event) {
        event.stopPropagation();
      });

      removeBtn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        removeSlotBoxFromSheet(slotIndex);
      });
    }

    boxEl.addEventListener('pointerdown', function (e) {
      const clickedRemove = e.target && e.target.closest ? e.target.closest('[data-positioned-slot-remove]') : null;

      if (!clickedRemove && positionSheetEl && window.PnjLetterRenderer) {
        e.preventDefault();
        boxEl.setPointerCapture(e.pointerId);
        boxEl.style.zIndex = '25';

        const startRect = boxEl.getBoundingClientRect();
        const grabOffsetX = e.clientX - startRect.left;
        const grabOffsetY = e.clientY - startRect.top;

        const onPointerMove = function (ev) {
          const metrics = window.PnjLetterRenderer.measureSheetMetrics(positionSheetEl);

          if (metrics) {
            const maxX = Math.max(0, metrics.sheetWidthPx - boxEl.offsetWidth);
            const minYPx = Math.max(0, metrics.contentBottomPx + (MIN_Y_OFFSET_MM * metrics.pxPerMm));
            const maxYPx = Math.max(minYPx, metrics.contentBottomPx + (MAX_Y_OFFSET_MM * metrics.pxPerMm));
            let xPx = (ev.clientX - metrics.sheetRect.left - grabOffsetX) / metrics.renderScale;
            let yPx = (ev.clientY - metrics.sheetRect.top - grabOffsetY) / metrics.renderScale;

            xPx = Math.max(0, Math.min(xPx, maxX));
            yPx = Math.max(minYPx, Math.min(yPx, maxYPx));

            boxEl.style.left = xPx + 'px';
            boxEl.style.top = yPx + 'px';

            const spacerEl = positionSheetEl.querySelector('.pnj-signature-flow-spacer');

            if (spacerEl) {
              let maxSlotBottomPx = metrics.contentBottomPx;

              positionSheetEl.querySelectorAll('[data-positioned-slot]').forEach(function (otherEl) {
                const otherTop = parseFloat(otherEl.style.top) || 0;
                const otherBottom = otherTop + (otherEl.offsetHeight || 0);

                if (otherBottom > maxSlotBottomPx) {
                  maxSlotBottomPx = otherBottom;
                }
              });

              const neededSpacerPx = maxSlotBottomPx > metrics.contentBottomPx
                ? Math.ceil(maxSlotBottomPx - metrics.contentBottomPx) + 14
                : 0;

              spacerEl.style.height = Math.max(STEP2_MIN_SPACER_PX, neededSpacerPx) + 'px';
            }

            const newX = Number((xPx / metrics.sheetWidthPx).toFixed(6));
            const rawYOffset = (yPx - metrics.contentBottomPx) / metrics.pxPerMm;
            const newYOffset = Number(Math.max(MIN_Y_OFFSET_MM, Math.min(rawYOffset, MAX_Y_OFFSET_MM)).toFixed(2));

            if (signatureSlots[slotIndex]) {
              signatureSlots[slotIndex].x = newX;
              signatureSlots[slotIndex].y_offset = newYOffset;
            }

            boxEl.setAttribute('data-slot-x', String(newX));
            boxEl.setAttribute('data-slot-y-offset', String(newYOffset));
            refreshPositionOverlapState();
          }
        };

        const onPointerUp = function () {
          boxEl.style.zIndex = '';
          boxEl.removeEventListener('pointermove', onPointerMove);
          boxEl.removeEventListener('pointerup', onPointerUp);
          boxEl.removeEventListener('pointercancel', onPointerUp);

          window.PnjLetterRenderer.repositionOverlaySlots(positionSheetEl, {
            pageBreakSafe: false,
            minSpacerPx: STEP2_MIN_SPACER_PX
          });

          refreshPositionOverlapState();
          syncHiddenInput();
        };

        boxEl.addEventListener('pointermove', onPointerMove);
        boxEl.addEventListener('pointerup', onPointerUp);
        boxEl.addEventListener('pointercancel', onPointerUp);
      }
    });
  }

  function renderStep2PositionStage() {
    if (positionSheetEl && window.PnjLetterRenderer) {
      positionSheetEl.classList.add('shadow-2xl', 'select-none');

      window.PnjLetterRenderer.renderIntoSheet(positionSheetEl, serializeEditorHtml(), buildSampleValues(), {
        isPreview: true,
        interactive: true,
        useOverlayLayout: true,
        slotSigners: buildSampleSlotSigners(),
        signatureSlots: buildSlotsForRenderer(),
        minSpacerPx: STEP2_MIN_SPACER_PX
      });

      positionSheetEl.querySelectorAll('[data-positioned-slot]').forEach(function (boxEl) {
        const slotNum = parseInt(boxEl.getAttribute('data-positioned-slot'), 10);

        if (Number.isInteger(slotNum) && slotNum >= 1) {
          attachPointerDragToBox(boxEl, slotNum - 1);
        }
      });

      refreshPositionOverlapState();
    }
  }

  function placeSlotOnSheet(slotIndex) {
    if (slotIndex >= 0 && slotIndex < signatureSlots.length) {
      const candidateXs = [0.514286, 0.104762, 0.361905];
      let chosenX = candidateXs[0];
      let chosenYOffset = 4;
      let foundFree = false;

      for (let row = 0; row < 12 && !foundFree; row++) {
        const testY = 4 + (row * 34);

        for (let col = 0; col < candidateXs.length && !foundFree; col++) {
          const testX = candidateXs[col];
          const hitsExisting = signatureSlots.some(function (other, otherIdx) {
            return otherIdx !== slotIndex
              && isSlotPlaced(other)
              && boxesOverlapMm(testX, testY, Number(other.x), Number(other.y_offset));
          });

          if (!hitsExisting) {
            chosenX = testX;
            chosenYOffset = testY;
            foundFree = true;
          }
        }
      }

      signatureSlots[slotIndex].x = chosenX;
      signatureSlots[slotIndex].y_offset = chosenYOffset;

      renderStep2PositionStage();
      refreshSlotPlacementBadges();
      syncHiddenInput();

      if (positionSheetEl) {
        const placedBox = positionSheetEl.querySelector('[data-positioned-slot="' + (slotIndex + 1) + '"]');

        if (placedBox) {
          placedBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }

  function removeSlotBoxFromSheet(slotIndex) {
    if (slotIndex >= 0 && slotIndex < signatureSlots.length) {
      signatureSlots[slotIndex].x = null;
      signatureSlots[slotIndex].y_offset = null;

      renderStep2PositionStage();
      refreshSlotPlacementBadges();
      syncHiddenInput();
    }
  }

  function refreshSlotPlacementBadges() {
    if (slotsContainer) {
      const cards = slotsContainer.querySelectorAll('[data-slot-card]');

      cards.forEach(function (card, index) {
        const slot = signatureSlots[index];
        const isPlaced = isSlotPlaced(slot);
        const statusEl = card.querySelector('[data-slot-status]');
        const placeBtn = card.querySelector('[data-slot-place-box]');
        const removeBoxBtn = card.querySelector('[data-slot-remove-box]');

        if (statusEl) {
          if (isPlaced) {
            statusEl.textContent = 'Sudah ditempatkan';
            statusEl.className = 'text-xs font-medium text-[#15803d]';
          } else {
            statusEl.textContent = 'Belum ditempatkan';
            statusEl.className = 'text-xs text-on-surface-variant';
          }
        }

        if (placeBtn) {
          placeBtn.classList.toggle('hidden', isPlaced);
          placeBtn.classList.toggle('inline-flex', !isPlaced);
        }

        if (removeBoxBtn) {
          removeBoxBtn.classList.toggle('hidden', !isPlaced);
          removeBoxBtn.classList.toggle('inline-flex', isPlaced);
        }
      });
    }
  }

  function closeSlotPickerPanel() {
    activePickerSlotIndex = -1;

    if (slotPickerPanel) {
      slotPickerPanel.classList.add('hidden');
    }
  }

  let closeSharedSignerPicker = function () {};

  if (slotPickerTrigger && typeof setupSignerPicker === 'function') {
    closeSharedSignerPicker = setupSignerPicker(slotPickerTrigger, {
      signerIds: function () {
        const taken = [];

        signatureSlots.forEach(function (slot, idx) {
          if (idx !== activePickerSlotIndex && slot.mode === 'FIXED' && slot.signer_id) {
            taken.push(String(slot.signer_id));
          }
        });

        return taken;
      },
      onSelect: function (person) {
        if (activePickerSlotIndex >= 0 && activePickerSlotIndex < signatureSlots.length && person && person.id) {
          signatureSlots[activePickerSlotIndex].signer_id = String(person.id);
          signatureSlots[activePickerSlotIndex].signer = {
            id: String(person.id),
            full_name: person.full_name || '',
            email: person.email || '',
            identity_number: person.identity_number || '',
            position: person.position || '',
            study_program: person.study_program || '',
            role_display_name: person.role_display_name || '',
            is_assignable: Number(person.has_active_cert) === 1
          };

          closeSlotPickerPanel();
          renderSignatureSlotCards();

          if (activeStep === 2) {
            renderStep2PositionStage();
          }

          syncHiddenInput();
        }
      },
      onVisibilityChange: function () {
        const searchRow = document.getElementById('signer-search-row');

        if (searchRow && searchRow.hidden) {
          closeSlotPickerPanel();
        }
      }
    });
  }

  if (slotPickerPanel) {
    slotPickerPanel.addEventListener('click', function (event) {
      event.stopPropagation();
    });
  }

  function openSignerPickerForSlot(index) {
    if (slotPickerTrigger && slotPickerPanel && index >= 0 && index < signatureSlots.length) {
      closeSharedSignerPicker();
      activePickerSlotIndex = index;

      if (slotPickerTarget) {
        slotPickerTarget.textContent = 'Slot TTD ' + (index + 1);
      }

      slotPickerPanel.classList.remove('hidden');
      slotPickerTrigger.click();
      slotPickerPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function moveSignatureSlot(index, delta) {
    const targetIndex = index + delta;

    if (targetIndex >= 0 && targetIndex < signatureSlots.length) {
      const temp = signatureSlots[index];
      signatureSlots[index] = signatureSlots[targetIndex];
      signatureSlots[targetIndex] = temp;

      closeSharedSignerPicker();
      renderSignatureSlotCards();

      if (activeStep === 2) {
        renderStep2PositionStage();
      }

      syncHiddenInput();
    }
  }

  function removeSignatureSlot(index) {
    if (index >= 0 && index < signatureSlots.length) {
      signatureSlots.splice(index, 1);

      closeSharedSignerPicker();
      renderSignatureSlotCards();

      if (activeStep === 2) {
        renderStep2PositionStage();
      }

      syncHiddenInput();
    }
  }

  function renderSignatureSlotCards() {
    if (slotsContainer && slotRowTemplate) {
      slotsContainer.innerHTML = '';

      if (slotsEmptyState) {
        slotsEmptyState.classList.toggle('hidden', signatureSlots.length > 0);
      }

      signatureSlots.forEach(function (slot, index) {
        const slotNum = index + 1;
        const fragment = slotRowTemplate.content.cloneNode(true);
        const card = fragment.querySelector('[data-slot-card]');

        if (card) {
          const badge = card.querySelector('[data-slot-badge]');
          const upBtn = card.querySelector('[data-slot-up]');
          const downBtn = card.querySelector('[data-slot-down]');
          const removeBtn = card.querySelector('[data-slot-remove]');
          const labelInput = card.querySelector('[data-slot-input="label"]');
          const modeButtons = Array.prototype.slice.call(card.querySelectorAll('[data-slot-mode-btn]'));
          const fixedWrap = card.querySelector('[data-slot-fixed-wrap]');
          const requesterWrap = card.querySelector('[data-slot-requester-wrap]');
          const allowSelfInput = card.querySelector('[data-slot-input="allow_self"]');
          const signerBox = card.querySelector('[data-slot-signer-box]');
          const signerName = card.querySelector('[data-slot-signer-name]');
          const signerMeta = card.querySelector('[data-slot-signer-meta]');
          const signerWarning = card.querySelector('[data-slot-signer-warning]');
          const changeSignerBtn = card.querySelector('[data-slot-change-signer]');
          const pickBtn = card.querySelector('[data-slot-pick-signer]');
          const placeBtn = card.querySelector('[data-slot-place-box]');
          const removeBoxBtn = card.querySelector('[data-slot-remove-box]');

          if (badge) {
            badge.textContent = String(slotNum);
          }

          if (upBtn) {
            upBtn.disabled = index === 0;
            upBtn.addEventListener('click', function () {
              moveSignatureSlot(index, -1);
            });
          }

          if (downBtn) {
            downBtn.disabled = index === signatureSlots.length - 1;
            downBtn.addEventListener('click', function () {
              moveSignatureSlot(index, 1);
            });
          }

          if (removeBtn) {
            removeBtn.addEventListener('click', function () {
              removeSignatureSlot(index);
            });
          }

          if (labelInput) {
            labelInput.value = slot.label || '';
            labelInput.addEventListener('input', function () {
              signatureSlots[index].label = labelInput.value;
              refreshStep2BoxContent(index);
              syncHiddenInput();
            });
          }

          const isFixed = slot.mode === 'FIXED';

          modeButtons.forEach(function (btn) {
            const btnMode = btn.getAttribute('data-slot-mode-btn');
            const isSelected = (btnMode === 'FIXED') === isFixed;

            if (isSelected) {
              btn.className = 'py-1.5 px-2 rounded-md text-xs font-semibold bg-white text-primary shadow-sm transition-colors';
            } else {
              btn.className = 'py-1.5 px-2 rounded-md text-xs font-medium text-on-surface-variant hover:text-primary transition-colors';
            }

            btn.addEventListener('click', function () {
              const nextMode = btnMode === 'FIXED' ? 'FIXED' : 'REQUESTER';

              if (signatureSlots[index].mode !== nextMode) {
                signatureSlots[index].mode = nextMode;

                if (nextMode !== 'FIXED') {
                  signatureSlots[index].signer_id = null;
                  signatureSlots[index].signer = null;
                } else {
                  signatureSlots[index].allow_self = false;
                }

                closeSharedSignerPicker();
                renderSignatureSlotCards();

                if (activeStep === 2) {
                  renderStep2PositionStage();
                }

                syncHiddenInput();
              }
            });
          });

          if (fixedWrap) {
            fixedWrap.classList.toggle('hidden', !isFixed);
          }

          if (requesterWrap) {
            requesterWrap.classList.toggle('hidden', isFixed);
            requesterWrap.classList.toggle('flex', !isFixed);
          }

          if (allowSelfInput) {
            allowSelfInput.checked = !isFixed && Boolean(slot.allow_self);
            allowSelfInput.addEventListener('change', function () {
              signatureSlots[index].allow_self = signatureSlots[index].mode === 'REQUESTER' && allowSelfInput.checked;
              syncHiddenInput();
            });
          }

          const hasSelectedSigner = Boolean(isFixed && slot.signer && slot.signer.full_name);

          if (isFixed && signerBox) {
            signerBox.classList.toggle('hidden', !hasSelectedSigner);
            signerBox.classList.toggle('flex', hasSelectedSigner);

            if (hasSelectedSigner) {
              if (signerName) {
                signerName.textContent = slot.signer.full_name;
              }

              if (signerMeta) {
                signerMeta.textContent = [slot.signer.identity_number, slot.signer.email].filter(Boolean).join(' • ');
              }

              if (signerWarning) {
                signerWarning.classList.toggle('hidden', slot.signer.is_assignable !== false);
              }
            }
          }

          if (pickBtn) {
            pickBtn.classList.toggle('hidden', hasSelectedSigner);
            pickBtn.classList.toggle('inline-flex', !hasSelectedSigner);
            pickBtn.addEventListener('click', function (event) {
              event.stopPropagation();
              openSignerPickerForSlot(index);
            });
          }

          if (changeSignerBtn) {
            changeSignerBtn.addEventListener('click', function (event) {
              event.stopPropagation();
              openSignerPickerForSlot(index);
            });
          }

          if (placeBtn) {
            placeBtn.addEventListener('click', function () {
              placeSlotOnSheet(index);
            });
          }

          if (removeBoxBtn) {
            removeBoxBtn.addEventListener('click', function () {
              removeSlotBoxFromSheet(index);
            });
          }

          slotsContainer.appendChild(card);
        }
      });

      refreshSlotPlacementBadges();
    }
  }

  function addSignatureSlot(initialSlot) {
    const slotData = initialSlot && typeof initialSlot === 'object' ? initialSlot : {};
    const mode = slotData.mode === 'FIXED' ? 'FIXED' : 'REQUESTER';
    const hasPos = isSlotPlaced(slotData);

    signatureSlots.push({
      label: String(slotData.label || '').trim(),
      mode: mode,
      signer_id: mode === 'FIXED' && slotData.signer_id ? String(slotData.signer_id) : null,
      allow_self: mode === 'REQUESTER' && Boolean(slotData.allow_self),
      x: hasPos ? Number(slotData.x) : null,
      y_offset: hasPos ? Number(slotData.y_offset) : null,
      signer: mode === 'FIXED' && slotData.signer ? slotData.signer : null
    });

    renderSignatureSlotCards();

    if (activeStep === 2) {
      renderStep2PositionStage();
    }

    syncHiddenInput();
  }

  function setActiveStep(stepNumber) {
    activeStep = stepNumber === 2 ? 2 : 1;

    stepOneOnlySections.forEach(function (section) {
      section.classList.toggle('hidden', activeStep !== 1);
    });

    if (stepTwoStageWrap) {
      stepTwoStageWrap.classList.toggle('hidden', activeStep !== 2);
    }

    if (stepOneSidebar) {
      stepOneSidebar.classList.toggle('hidden', activeStep !== 1);
    }

    if (stepTwoSidebar) {
      stepTwoSidebar.classList.toggle('hidden', activeStep !== 2);
      stepTwoSidebar.classList.toggle('flex', activeStep === 2);
    }

    if (prevStepBtn) {
      prevStepBtn.classList.toggle('hidden', activeStep !== 2);
      prevStepBtn.classList.toggle('inline-flex', activeStep === 2);
    }

    if (nextStepBtn) {
      nextStepBtn.classList.toggle('hidden', activeStep !== 1);
      nextStepBtn.classList.toggle('inline-flex', activeStep === 1);
    }

    if (submitTemplateBtn) {
      submitTemplateBtn.classList.toggle('hidden', activeStep !== 2);
      submitTemplateBtn.classList.toggle('inline-flex', activeStep === 2);
    }

    if (editorSectionTitle) {
      editorSectionTitle.textContent = activeStep === 2
        ? 'Atur Penandatangan & Posisi TTD'
        : 'Editor Naskah Surat';
    }

    if (editorSectionSubtitle) {
      editorSectionSubtitle.textContent = activeStep === 2
        ? 'Tentukan penandatangan template dan geser kotak TTD secara bebas pada lembar A4.'
        : 'Susun isi surat pada lembar kerja A4. Kop dan footer resmi diterapkan otomatis oleh sistem.';
    }

    if (editorStepHintText) {
      editorStepHintText.textContent = activeStep === 2
        ? 'Geser kotak TTD langsung pada lembar surat. Posisi vertikal otomatis mengikuti panjang isi surat agar tidak menumpuk teks.'
        : 'Susun badan surat dan variabel isian, lalu klik Lanjut ke Penandatangan untuk menempatkan kotak TTD.';
    }

    if (activeStep === 1) {
      closeSharedSignerPicker();
    } else {
      renderStep2PositionStage();
      refreshSlotPlacementBadges();
    }
  }

  function buildSampleSlotSigners() {
    const slotSigners = {};

    signatureSlots.forEach(function (slot, index) {
      const slotNum = index + 1;

      if (slot.mode === 'FIXED' && slot.signer && slot.signer.full_name) {
        slotSigners[slotNum] = {
          label: slot.label || ('Penandatangan ' + slotNum),
          full_name: slot.signer.full_name,
          identity_number: slot.signer.identity_number || '',
          role_display_name: slot.signer.role_display_name || ''
        };
      } else {
        slotSigners[slotNum] = {
          label: slot.label || ('Penandatangan ' + slotNum),
          full_name: '',
          identity_number: '',
          role_display_name: ''
        };
      }
    });

    return slotSigners;
  }

  if (nextStepBtn) {
    nextStepBtn.addEventListener('click', function () {
      clearClientError();
      setActiveStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (prevStepBtn) {
    prevStepBtn.addEventListener('click', function () {
      clearClientError();
      setActiveStep(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (addSignatureSlotBtn) {
    addSignatureSlotBtn.addEventListener('click', function () {
      addSignatureSlot({ label: '', mode: 'FIXED', signer_id: null, x: null, y_offset: null, signer: null });
    });
  }

  if (addFieldBtn) {
    addFieldBtn.addEventListener('click', function () {
      addSchemaRow();
    });
  }

  if (codeInput) {
    codeInput.addEventListener('input', function () {
      codeInput.value = normalizeTemplateCode(codeInput.value);
    });

    codeInput.addEventListener('blur', function () {
      codeInput.value = normalizeTemplateCode(codeInput.value);
    });
  }

  if (INITIAL_SIGNATURE_SLOTS.length > 0) {
    INITIAL_SIGNATURE_SLOTS.forEach(function (slotItem) {
      const mode = slotItem.mode === 'FIXED' ? 'FIXED' : 'REQUESTER';
      const hasPos = isSlotPlaced(slotItem);

      signatureSlots.push({
        label: String(slotItem.label || '').trim(),
        mode: mode,
        signer_id: mode === 'FIXED' && slotItem.signer_id ? String(slotItem.signer_id) : null,
        allow_self: mode === 'REQUESTER' && Boolean(slotItem.allow_self),
        x: hasPos ? Number(slotItem.x) : null,
        y_offset: hasPos ? Number(slotItem.y_offset) : null,
        signer: mode === 'FIXED' && slotItem.signer ? slotItem.signer : null
      });
    });
  } else if (LOAD_DEFAULT_BODY) {
    signatureSlots.push({
      label: 'Ketua Jurusan Teknik Informatika dan Komputer',
      mode: 'REQUESTER',
      signer_id: null,
      allow_self: false,
      x: null,
      y_offset: null,
      signer: null
    });
  }

  if (INITIAL_SCHEMA_FIELDS.length > 0) {
    INITIAL_SCHEMA_FIELDS.forEach(function (field) {
      addSchemaRow(field);
    });
  } else {
    updateRowNumbersAndPreviewBadges();
    renderDynamicCheatSheet();
  }

  if (editableEl) {
    if (LOAD_DEFAULT_BODY && editableEl.innerHTML.trim() === '') {
      editableEl.innerHTML = DEFAULT_INITIAL_BODY;
    }

    measureAndCleanAnchors(false);

    if (editableEl.innerHTML.trim() !== '') {
      ensureTrailingParagraph();
    }

    renderSignatureSlotCards();
    syncHiddenInput();
    updateToolbarActiveStates();

    editableEl.addEventListener('input', function () {
      syncHiddenInput();
      updateToolbarActiveStates();
    });

    editableEl.addEventListener('blur', function () {
      syncHiddenInput();
    });

    editableEl.addEventListener('keyup', function () {
      saveCurrentSelection();
      updateToolbarActiveStates();
    });

    editableEl.addEventListener('mouseup', function () {
      saveCurrentSelection();
      updateToolbarActiveStates();
    });

    editableEl.addEventListener('focus', function () {
      saveCurrentSelection();
      updateToolbarActiveStates();
    });

    document.addEventListener('selectionchange', function () {
      saveCurrentSelection();
      updateToolbarActiveStates();
    });

    editableEl.addEventListener('click', function (e) {
      if (e.target === editableEl) {
        ensureTrailingParagraph();
        const lastP = editableEl.lastElementChild;
        const sel = window.getSelection();

        if (lastP && sel) {
          setSelectionToElementEnd(sel, lastP);
        }
      }
    });

    editableEl.addEventListener('keydown', function (e) {
      const sel = window.getSelection();

      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        let cell = range.commonAncestorContainer;

        while (cell && cell !== editableEl && cell.nodeName !== 'TD' && cell.nodeName !== 'TH') {
          cell = cell.parentNode;
        }

        if (cell && (cell.nodeName === 'TD' || cell.nodeName === 'TH')) {
          let block = range.commonAncestorContainer;

          while (block && block.parentNode !== cell) {
            block = block.parentNode;
          }

          handleTableEditorKeydown(e, sel, cell, block);
        } else if (e.key === 'Backspace') {
          let block = range.commonAncestorContainer;

          while (block && block.parentNode !== editableEl) {
            block = block.parentNode;
          }

          if (block && block.tagName === 'P' && block.previousElementSibling && block.previousElementSibling.tagName === 'TABLE') {
            const isBlockEmpty = block.textContent.trim() === '' || block.innerHTML === '<br>';

            if (isBlockEmpty && range.startOffset === 0 && range.collapsed) {
              const table = block.previousElementSibling;
              const lastCell = table.querySelector('tr:last-child td:last-child');

              if (lastCell) {
                e.preventDefault();
                setSelectionToElementEnd(sel, lastCell.lastElementChild || lastCell);
              }
            }
          }
        }
      }
    });
  }

  document.querySelectorAll('[data-cmd]').forEach(function (button) {
    button.addEventListener('mousedown', function (e) {
      e.preventDefault();
    });

    button.addEventListener('click', function (e) {
      e.preventDefault();
      const cmd = button.getAttribute('data-cmd');

      if (cmd && editableEl) {
        editableEl.focus();
        document.execCommand(cmd, false, null);
        syncHiddenInput();
        updateToolbarActiveStates();
        setTimeout(updateToolbarActiveStates, 10);
      }
    });
  });

  document.querySelectorAll('[data-snippet-key]').forEach(function (button) {
    button.addEventListener('mousedown', function (e) {
      e.preventDefault();
    });

    button.addEventListener('click', function (e) {
      e.preventDefault();
      const key = button.getAttribute('data-snippet-key');
      const snippet = SNIPPETS[key];

      if (snippet) {
        insertAtCursor(snippet);
        syncHiddenInput();
        updateToolbarActiveStates();
      }
    });
  });

  document.querySelectorAll('[data-insert-tag]').forEach(function (button) {
    button.addEventListener('mousedown', function (e) {
      e.preventDefault();
    });

    button.addEventListener('click', function (e) {
      e.preventDefault();
      const tag = button.getAttribute('data-insert-tag');

      if (tag) {
        insertAtCursor(tag);
        updateToolbarActiveStates();
      }
    });
  });

  document.querySelectorAll('[data-load-preset]').forEach(function (button) {
    button.addEventListener('click', function (e) {
      e.preventDefault();
      const presetKey = button.getAttribute('data-load-preset');
      const presetHtml = PRESETS[presetKey];
      const presetSlotDefaults = PRESET_SLOTS[presetKey];

      if (presetHtml && editableEl) {
        if (Array.isArray(presetSlotDefaults)) {
          signatureSlots = presetSlotDefaults.map(function (item) {
            return {
              label: item.label,
              mode: item.mode,
              signer_id: item.signer_id,
              allow_self: Boolean(item.allow_self),
              x: null,
              y_offset: null,
              signer: item.signer
            };
          });
        }

        editableEl.innerHTML = presetHtml;
        measureAndCleanAnchors(true);
        ensureTrailingParagraph();
        renderSignatureSlotCards();
        syncHiddenInput();
        updateToolbarActiveStates();
        editableEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  if (builderForm) {
    builderForm.addEventListener('submit', function (event) {
      clearClientError();
      syncHiddenInput();

      const title = titleInput ? titleInput.value.trim() : '';
      const code = codeInput ? codeInput.value.trim() : '';
      const html = hiddenHtmlInput ? hiddenHtmlInput.value.trim() : '';
      let errorMsg = '';
      let errorStep = 1;
      let focusTarget = null;

      if (title === '') {
        errorMsg = 'Judul template surat wajib diisi.';
        focusTarget = titleInput;
      } else if (title.length > 200) {
        errorMsg = 'Judul template maksimal 200 karakter.';
        focusTarget = titleInput;
      } else if (code === '') {
        errorMsg = 'Kode template surat wajib diisi.';
        focusTarget = codeInput;
      } else if (code.length > 50) {
        errorMsg = 'Kode template maksimal 50 karakter.';
        focusTarget = codeInput;
      } else if (!/^[A-Z0-9_-]+$/.test(code)) {
        errorMsg = 'Kode template hanya boleh memuat huruf kapital, angka, tanda hubung (-), dan garis bawah (_).';
        focusTarget = codeInput;
      } else if (html === '') {
        errorMsg = 'Konten naskah badan surat tidak boleh kosong.';
      } else {
        const schemaItems = readSchemaRows();
        const seenNames = {};

        for (let i = 0; i < schemaItems.length; i++) {
          const item = schemaItems[i];

          if (item.label === '') {
            errorMsg = 'Label tampilan pada Field #' + (i + 1) + ' wajib diisi.';
            focusTarget = item.labelEl;
            break;
          }

          if (item.name === '') {
            errorMsg = 'Kunci tag pada Field #' + (i + 1) + ' wajib diisi.';
            focusTarget = item.nameEl;
            break;
          }

          if (!/^[a-z0-9_]+$/.test(item.name)) {
            errorMsg = 'Kunci tag pada Field #' + (i + 1) + ' hanya boleh memuat huruf kecil, angka, dan garis bawah.';
            focusTarget = item.nameEl;
            break;
          }

          if (isReservedTagKey(item.name)) {
            errorMsg = 'Kunci tag "{{' + item.name + '}}" sudah dipakai oleh variabel sistem.';
            focusTarget = item.nameEl;
            break;
          }

          if (seenNames[item.name]) {
            errorMsg = 'Kunci tag "{{' + item.name + '}}" ganda pada Field #' + (i + 1) + '. Setiap kunci tag harus unik.';
            focusTarget = item.nameEl;
            break;
          }

          seenNames[item.name] = true;

          if (item.type === 'select' && item.options.length === 0) {
            errorMsg = 'Field #' + (i + 1) + ' bertipe Pilihan Dropdown wajib memiliki opsi (pisahkan dengan koma).';
            focusTarget = item.optionsEl;
            break;
          }
        }
      }

      if (errorMsg === '') {
        errorStep = 2;
        const normalizedSlots = buildNormalizedSignatureSlots();
        const seenFixedSigners = {};

        if (normalizedSlots.length === 0) {
          errorMsg = 'Template wajib memiliki minimal satu slot tanda tangan pada langkah Penandatangan.';
        } else {
          for (let i = 0; i < normalizedSlots.length; i++) {
            const slot = normalizedSlots[i];
            const slotNum = i + 1;

            if (slot.label === '') {
              errorMsg = 'Label jabatan pada Slot TTD ' + slotNum + ' wajib diisi.';
              break;
            }

            if (slot.label.length > 100) {
              errorMsg = 'Label jabatan pada Slot TTD ' + slotNum + ' maksimal 100 karakter.';
              break;
            }

            if (slot.mode === 'FIXED') {
              if (!slot.signer_id) {
                errorMsg = 'Penandatangan tetap pada Slot TTD ' + slotNum + ' wajib dipilih.';
                break;
              }

              if (seenFixedSigners[slot.signer_id]) {
                errorMsg = 'Penandatangan yang sama tidak boleh ditempatkan pada lebih dari satu slot.';
                break;
              }

              seenFixedSigners[slot.signer_id] = true;
            }

            if (!isSlotPlaced(slot)) {
              errorMsg = 'Kotak TTD ' + slotNum + ' belum ditempatkan pada lembar surat.';
              break;
            }
          }

          if (errorMsg === '' && findOverlappingSlotIndices().size > 0) {
            errorMsg = 'Kotak TTD saling bertumpuk. Geser salah satunya agar tidak tumpang tindih.';
          }
        }
      }

      if (errorMsg !== '') {
        event.preventDefault();
        setActiveStep(errorStep);
        refreshPositionOverlapState();
        showClientError(errorMsg);

        if (focusTarget) {
          focusTarget.focus();
        }
      }
    });
  }

  if (closePdfModalBtn) {
    closePdfModalBtn.addEventListener('click', closePdfModal);
  }

  if (cancelPdfModalBtn) {
    cancelPdfModalBtn.addEventListener('click', closePdfModal);
  }

  if (testPdfBtn) {
    testPdfBtn.addEventListener('click', function () {
      if (window.PnjLetterRenderer && exportSheetEl && editableEl) {
        syncHiddenInput();
        const rawHtml = serializeEditorHtml();
        const sampleValues = buildSampleValues();
        const sampleSlotSigners = buildSampleSlotSigners();
        const positionedSlots = buildSlotsForRenderer();

        window.PnjLetterRenderer.renderIntoSheet(exportSheetEl, rawHtml, sampleValues, {
          isPreview: true,
          useOverlayLayout: true,
          slotSigners: sampleSlotSigners,
          signatureSlots: positionedSlots,
          minSpacerPx: 0
        });

        const prevLabel = testPdfLabel ? testPdfLabel.textContent : '';
        testPdfBtn.disabled = true;

        if (testPdfLabel) {
          testPdfLabel.textContent = 'Membuat PDF...';
        }

        setTimeout(function () {
          window.PnjLetterRenderer.generatePdfBlob(exportSheetEl).then(function (pdfBlob) {
            testPdfBtn.disabled = false;

            if (testPdfLabel) {
              testPdfLabel.textContent = prevLabel;
            }

            if (activePdfBlobUrl) {
              URL.revokeObjectURL(activePdfBlobUrl);
              activePdfBlobUrl = null;
            }

            activePdfBlobUrl = URL.createObjectURL(pdfBlob);

            if (pdfIframe) {
              pdfIframe.src = activePdfBlobUrl;
            }

            if (pdfDownloadLink) {
              pdfDownloadLink.href = activePdfBlobUrl;
            }

            if (pdfMeta) {
              const kbSize = (pdfBlob.size / 1024).toFixed(1);
              pdfMeta.textContent = 'Ukuran berkas PDF: ' + kbSize + ' KB • Standar ISO 32000-1 (A4)';
            }

            if (pdfModal) {
              pdfModal.classList.remove('hidden');
              pdfModal.classList.add('flex');
            }
          }).catch(function (error) {
            testPdfBtn.disabled = false;

            if (testPdfLabel) {
              testPdfLabel.textContent = prevLabel;
            }

            showClientError('Gagal merender berkas PDF: ' + (error && error.message ? error.message : error));
          });
        }, 120);
      }
    });
  }

  setActiveStep(1);
}
