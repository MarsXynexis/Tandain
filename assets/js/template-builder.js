function setupTemplateBuilder(config) {
  const options = config && typeof config === 'object' ? config : {};
  const INITIAL_SCHEMA_FIELDS = Array.isArray(options.initialSchemaFields) ? options.initialSchemaFields : [];
  const INITIAL_SIGNATURE_SLOTS = Array.isArray(options.initialSignatureSlots) ? options.initialSignatureSlots : [];
  const LOAD_DEFAULT_BODY = Boolean(options.loadDefaultBody);

  const DEFAULT_INITIAL_BODY = '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT KETERANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n<p style="text-align: justify; margin: 0 0 10px 0;">Yang bertanda tangan di bawah ini menerangkan dengan sesungguhnya bahwa:</p>\n<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n</table>\n<p style="text-align: justify; margin: 0 0 10px 0;">Adalah benar mahasiswa terdaftar aktif di Politeknik Negeri Jakarta pada semester berjalan.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan Teknik Informatika dan Komputer,</p>\n      <div style="margin: 4px 0;">{{kolom_ttd_1}}</div>\n    </td>\n  </tr>\n</table>\n<p style="margin: 16px 0 0 0;"><br></p>\n';

  const PRESETS = {
    sk_mhs: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT KETERANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n<p style="text-align: justify; margin: 0 0 10px 0;">Yang bertanda tangan di bawah ini menerangkan dengan sesungguhnya bahwa:</p>\n<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n</table>\n<p style="text-align: justify; margin: 0 0 10px 0;">Adalah benar mahasiswa terdaftar aktif pada jurusan kami untuk tahun akademik berjalan dan berkelakuan baik dalam mengikuti seluruh kegiatan akademik di Politeknik Negeri Jakarta.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan Teknik Informatika dan Komputer,</p>\n      <div style="margin: 4px 0;">{{kolom_ttd_1}}</div>\n    </td>\n  </tr>\n</table>\n<p style="margin: 16px 0 0 0;"><br></p>\n',
    pengumuman: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700; letter-spacing: 0.5px;">PENGUMUMAN</p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n  <p style="margin: 12px 0 0 0; font-size: 10.5pt;">tentang</p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt; font-weight: 700;">Perubahan Mekanisme Pengajuan Surat Keterangan Mahasiswa</p>\n</div>\n<p style="text-align: justify; margin: 0 0 12px 0;">Diberitahukan kepada seluruh mahasiswa Politeknik Negeri Jakarta bahwa terdapat perubahan mekanisme pengajuan surat keterangan mahasiswa yang semula diajukan melalui laman surat-akademik.pnj.ac.id, untuk sementara waktu diajukan melalui link sebagai berikut :</p>\n<p style="text-align: center; margin: 12px 0; font-weight: 700;"><a href="https://s.pnj.ac.id/SuratKeteranganOnline" style="color: #000000; text-decoration: underline;">https://s.pnj.ac.id/SuratKeteranganOnline</a></p>\n<p style="text-align: justify; margin: 0 0 12px 0;">Sehubungan dengan perubahan tersebut, seluruh mahasiswa yang membutuhkan surat keterangan diharapkan untuk mengajukan permohonan melalui tautan yang telah disediakan dengan mengisi data dan melengkapi persyaratan sesuai dengan ketentuan yang berlaku.</p>\n<p style="text-align: justify; margin: 0 0 12px 0;">Dengan adanya perubahan mekanisme ini, diharapkan proses pengajuan dan pelayanan surat keterangan mahasiswa dapat berjalan lebih tertib, efektif, dan mudah diakses.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian pengumuman ini disampaikan untuk menjadi perhatian seluruh mahasiswa. Atas perhatian dan kerja samanya, diucapkan terima kasih.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 20px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%;"></td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 10px;">\n      <p style="margin: 0 0 2px 0;">{{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Wakil Direktur Bidang Akademik,</p>\n      <div style="margin: 4px 0;">{{kolom_ttd_1}}</div>\n    </td>\n  </tr>\n</table>\n<div class="pnj-tembusan" style="margin-top: 18px; font-size: 10pt; line-height: 1.35; text-align: left;">\n  <p style="margin: 0 0 2px 0;">Tembusan :</p>\n  <ol style="margin: 2px 0 0 0; padding-left: 20px;">\n    <li>Direktur;</li>\n    <li>Para Wakil Direktur;</li>\n    <li>Para Ketua Jurusan;</li>\n    <li>Koordinator PSDKU Kab. Demak;</li>\n    <li>Koordinator PSDKU Kota Pekalongan;</li>\n    <li>Kabag. Akademik dan Kemahasiswaan.</li>\n  </ol>\n</div>\n<p style="margin: 16px 0 0 0;"><br></p>\n',
    rekomendasi_2ttd: '<div class="pnj-letter-heading" style="text-align: center; margin: 0 0 16px 0;">\n  <p style="margin: 0; font-size: 11pt; font-weight: 700;"><u>SURAT PENGANTAR PRAKTEK KERJA LAPANGAN</u></p>\n  <p style="margin: 2px 0 0 0; font-size: 10.5pt;">Nomor {{nomor_surat}}</p>\n</div>\n<p style="text-align: justify; margin: 0 0 10px 0;">Pimpinan Jurusan Teknik Informatika dan Komputer Politeknik Negeri Jakarta dengan ini menerangkan bahwa mahasiswa berikut:</p>\n<table style="width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;">\n  <tr>\n    <td style="width: 160px; padding: 2px 0; vertical-align: top;">Nama Lengkap</td>\n    <td style="width: 16px; padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top; font-weight: 700;">{{nama_lengkap}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">NIM / NIP</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{nomor_induk}}</td>\n  </tr>\n  <tr>\n    <td style="padding: 2px 0; vertical-align: top;">Program Studi</td>\n    <td style="padding: 2px 0; vertical-align: top; text-align: center;">:</td>\n    <td style="padding: 2px 0; vertical-align: top;">{{program_studi}}</td>\n  </tr>\n</table>\n<p style="text-align: justify; margin: 0 0 10px 0;">Diberikan rekomendasi dan pengantar resmi untuk melaksanakan kegiatan Praktek Kerja Lapangan (PKL) / Magang Industri pada instansi mitra sesuai ketentuan kurikulum pendidikan vokasi Politeknik Negeri Jakarta.</p>\n<p style="text-align: justify; margin: 0 0 20px 0;">Demikian surat pengantar ini diberikan untuk dapat dipergunakan sebagaimana mestinya.</p>\n<table style="width: 100%; border-collapse: collapse; margin-top: 24px; page-break-inside: avoid;">\n  <tr>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-right: 15px;">\n      <p style="margin: 0 0 2px 0;">Mengetahui,</p>\n      <p style="margin: 0 0 4px 0;">Koordinator Program Studi,</p>\n      <div style="margin: 4px 0;">{{kolom_ttd_1}}</div>\n    </td>\n    <td style="width: 50%; vertical-align: top; text-align: left; padding-left: 15px;">\n      <p style="margin: 0 0 2px 0;">Depok, {{tanggal_surat}}</p>\n      <p style="margin: 0 0 4px 0;">Ketua Jurusan TIK,</p>\n      <div style="margin: 4px 0;">{{kolom_ttd_2}}</div>\n    </td>\n  </tr>\n</table>\n<p style="margin: 16px 0 0 0;"><br></p>\n'
  };

  const PRESET_SLOTS = {
    sk_mhs: [
      { label: 'Ketua Jurusan Teknik Informatika dan Komputer', mode: 'REQUESTER', signer_id: null, signer: null }
    ],
    pengumuman: [
      { label: 'Wakil Direktur Bidang Akademik', mode: 'REQUESTER', signer_id: null, signer: null }
    ],
    rekomendasi_2ttd: [
      { label: 'Koordinator Program Studi', mode: 'REQUESTER', signer_id: null, signer: null },
      { label: 'Ketua Jurusan TIK', mode: 'REQUESTER', signer_id: null, signer: null }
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

  const stepButtons = Array.prototype.slice.call(document.querySelectorAll('[data-builder-step-btn]'));
  const stepOneOnlySections = Array.prototype.slice.call(document.querySelectorAll('[data-step-only="1"]'));
  const stepOneSidebar = document.getElementById('builder-step1-sidebar');
  const stepTwoSidebar = document.getElementById('builder-step2-sidebar');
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
  let draggedSlotNumber = 0;
  let dragGrabOffsetX = 110;
  let hoveredDropCell = null;

  function serializeEditorHtml() {
    let serialized = '';

    if (editableEl) {
      const clone = editableEl.cloneNode(true);

      clone.querySelectorAll('[data-editor-slot]').forEach(function (boxEl) {
        const slotNum = parseInt(boxEl.getAttribute('data-editor-slot'), 10);

        if (Number.isInteger(slotNum) && slotNum >= 1 && boxEl.parentNode) {
          boxEl.parentNode.replaceChild(document.createTextNode('{{kolom_ttd_' + slotNum + '}}'), boxEl);
        }
      });

      serialized = clone.innerHTML.trim();
    }

    return serialized;
  }

  function buildNormalizedSignatureSlots() {
    return signatureSlots.map(function (slot, index) {
      const mode = slot.mode === 'FIXED' ? 'FIXED' : 'REQUESTER';

      return {
        slot: index + 1,
        label: String(slot.label || '').trim(),
        mode: mode,
        signer_id: mode === 'FIXED' && slot.signer_id ? String(slot.signer_id) : null,
        allow_self: mode === 'REQUESTER' && Boolean(slot.allow_self)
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

  function formatSignerAffiliation(signer) {
    let text = '';

    if (signer) {
      const pos = typeof signer.position === 'string' ? signer.position.trim() : '';
      const prodi = typeof signer.study_program === 'string' ? signer.study_program.trim() : '';

      if (pos !== '' && prodi !== '') {
        text = pos.toLowerCase().indexOf(prodi.toLowerCase()) !== -1 ? pos : pos + ' • ' + prodi;
      } else if (pos !== '') {
        text = pos;
      } else if (prodi !== '') {
        text = prodi;
      } else {
        text = signer.role_display_name || '';
      }
    }

    return text;
  }

  function getSlotDisplaySubtitle(slotNumber) {
    const slot = signatureSlots[slotNumber - 1];
    let subtitle = 'Slot penandatangan';

    if (slot) {
      const label = String(slot.label || '').trim();

      if (slot.mode === 'FIXED' && slot.signer && slot.signer.full_name) {
        subtitle = slot.signer.full_name;
      } else if (label !== '') {
        subtitle = label;
      } else if (slot.mode === 'REQUESTER') {
        subtitle = 'Dipilih pemohon';
      } else {
        subtitle = 'Belum dipilih';
      }
    }

    return subtitle;
  }

  function getPlacedSlotNumbers() {
    const placed = {};

    if (editableEl) {
      editableEl.querySelectorAll('[data-editor-slot]').forEach(function (box) {
        const num = parseInt(box.getAttribute('data-editor-slot'), 10);

        if (Number.isInteger(num) && num >= 1) {
          placed[num] = (placed[num] || 0) + 1;
        }
      });
    }

    return placed;
  }

  function createEditorSlotElement(slotNumber) {
    const box = document.createElement('span');
    box.className = 'pnj-editor-slot-box';
    box.setAttribute('data-editor-slot', String(slotNumber));
    box.setAttribute('contenteditable', 'false');
    box.setAttribute('draggable', 'true');

    const titleSpan = document.createElement('span');
    titleSpan.className = 'pnj-editor-slot-title';
    titleSpan.textContent = 'TTD ' + slotNumber;

    const subSpan = document.createElement('span');
    subSpan.className = 'pnj-editor-slot-sub';
    subSpan.textContent = getSlotDisplaySubtitle(slotNumber);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'pnj-editor-slot-remove';
    removeBtn.setAttribute('data-editor-slot-remove', String(slotNumber));
    removeBtn.setAttribute('title', 'Cabut kotak TTD ' + slotNumber + ' dari surat');
    removeBtn.setAttribute('aria-label', 'Cabut kotak TTD ' + slotNumber);
    removeBtn.textContent = '×';

    box.appendChild(titleSpan);
    box.appendChild(subSpan);
    box.appendChild(removeBtn);

    return box;
  }

  function refreshEditorSlotBoxes() {
    if (editableEl) {
      editableEl.querySelectorAll('[data-editor-slot]').forEach(function (box) {
        const slotNum = parseInt(box.getAttribute('data-editor-slot'), 10);

        if (Number.isInteger(slotNum) && slotNum >= 1) {
          const titleSpan = box.querySelector('.pnj-editor-slot-title');
          const subSpan = box.querySelector('.pnj-editor-slot-sub');
          const removeBtn = box.querySelector('[data-editor-slot-remove]');

          if (titleSpan) {
            titleSpan.textContent = 'TTD ' + slotNum;
          }

          if (subSpan) {
            subSpan.textContent = getSlotDisplaySubtitle(slotNum);
          }

          if (removeBtn) {
            removeBtn.setAttribute('data-editor-slot-remove', String(slotNum));
            removeBtn.setAttribute('title', 'Cabut kotak TTD ' + slotNum + ' dari surat');
            removeBtn.setAttribute('aria-label', 'Cabut kotak TTD ' + slotNum);
          }
        }
      });
    }
  }

  function hydrateSlotBoxesInEditor() {
    if (editableEl) {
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
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let match = tagRegex.exec(value);

        while (match !== null) {
          if (match.index > lastIndex) {
            fragment.appendChild(document.createTextNode(value.slice(lastIndex, match.index)));
          }

          const slotNum = parseInt(match[1], 10);

          if (Number.isInteger(slotNum) && slotNum >= 1) {
            fragment.appendChild(createEditorSlotElement(slotNum));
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

      refreshEditorSlotBoxes();
    }
  }

  function removeSlotBoxFromEditor(slotNumber) {
    if (editableEl) {
      editableEl.querySelectorAll('[data-editor-slot="' + slotNumber + '"]').forEach(function (box) {
        const parentEl = box.parentElement;
        box.remove();

        if (
          parentEl
          && parentEl !== editableEl
          && parentEl.hasAttribute('data-ttd-anchor')
          && parentEl.textContent.trim() === ''
          && parentEl.querySelectorAll('[data-editor-slot]').length === 0
        ) {
          parentEl.remove();
        }
      });
    }
  }

  function clearDropHighlight() {
    if (editableEl) {
      editableEl.classList.remove('pnj-editor-drop-active');
      editableEl.querySelectorAll('.is-dragging').forEach(function (el) {
        el.classList.remove('is-dragging');
      });
    }

    if (hoveredDropCell) {
      hoveredDropCell.classList.remove('pnj-editor-cell-drop');
      hoveredDropCell = null;
    }
  }

  function resolveDropTableCell(clientX, clientY) {
    let cell = null;

    if (editableEl) {
      const targetEl = document.elementFromPoint(clientX, clientY);

      if (targetEl && editableEl.contains(targetEl)) {
        const directCell = targetEl.closest('td, th');

        if (directCell && editableEl.contains(directCell)) {
          cell = directCell;
        }
      }

      if (!cell) {
        const cells = editableEl.querySelectorAll('td, th');

        for (let i = 0; i < cells.length; i++) {
          const rect = cells[i].getBoundingClientRect();

          if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom + 24) {
            cell = cells[i];
            break;
          }
        }
      }
    }

    return cell;
  }

  function resolveTopLevelBlockAtY(clientY) {
    let matchedBlock = null;
    let insertBefore = false;

    if (editableEl) {
      const children = Array.prototype.slice.call(editableEl.children);

      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        const rect = child.getBoundingClientRect();

        if (clientY <= rect.bottom) {
          matchedBlock = child;
          insertBefore = clientY < (rect.top + rect.height / 2);
          break;
        }
      }
    }

    return { block: matchedBlock, before: insertBefore };
  }

  function isInsideSlotBox(node) {
    let inside = false;
    let cursor = node;

    while (cursor && cursor !== editableEl) {
      if (cursor.nodeType === 1 && cursor.hasAttribute('data-editor-slot')) {
        inside = true;
        break;
      }

      cursor = cursor.parentNode;
    }

    return inside;
  }

  function resolveDropRange(clientX, clientY) {
    let range = null;

    if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(clientX, clientY);

      if (pos && pos.offsetNode) {
        const created = document.createRange();
        created.setStart(pos.offsetNode, pos.offset);
        created.collapse(true);
        range = created;
      }
    } else if (document.caretRangeFromPoint) {
      range = document.caretRangeFromPoint(clientX, clientY);
    }

    if (range && editableEl && (!editableEl.contains(range.startContainer) || isInsideSlotBox(range.startContainer))) {
      range = null;
    }

    if (!range && editableEl) {
      const targetEl = document.elementFromPoint(clientX, clientY);

      if (targetEl && editableEl.contains(targetEl) && !isInsideSlotBox(targetEl)) {
        const containerEl = targetEl.closest('td, th, div, p') || editableEl;

        if (editableEl.contains(containerEl)) {
          const fallbackRange = document.createRange();
          fallbackRange.selectNodeContents(containerEl);
          fallbackRange.collapse(false);
          range = fallbackRange;
        }
      }
    }

    return range;
  }

  function placeSlotBoxAtDropPoint(slotNumber, clientX, clientY) {
    if (editableEl && Number.isInteger(slotNumber) && slotNumber >= 1) {
      const targetCell = resolveDropTableCell(clientX, clientY);
      const box = createEditorSlotElement(slotNumber);

      if (targetCell) {
        removeSlotBoxFromEditor(slotNumber);

        const cellWrap = document.createElement('div');
        cellWrap.setAttribute('data-ttd-anchor', '1');
        cellWrap.style.margin = '4px 0';
        cellWrap.appendChild(box);
        targetCell.appendChild(cellWrap);
      } else {
        const bodyRect = editableEl.getBoundingClientRect();
        const bodyStyle = window.getComputedStyle(editableEl);
        const padLeft = parseFloat(bodyStyle.paddingLeft) || 0;
        const padRight = parseFloat(bodyStyle.paddingRight) || 0;
        const contentWidth = Math.max(240, bodyRect.width - padLeft - padRight);
        const boxWidth = Math.min(220, contentWidth);
        const rawLeftPx = (clientX - dragGrabOffsetX) - (bodyRect.left + padLeft);
        const clampedLeftPx = Math.max(0, Math.min(rawLeftPx, Math.max(0, contentWidth - boxWidth)));
        const rawPercent = (clampedLeftPx / contentWidth) * 100;
        const leftPercent = rawPercent < 2.5 ? 0 : Number(rawPercent.toFixed(2));

        const dropTarget = resolveTopLevelBlockAtY(clientY);
        const anchorWrap = document.createElement('div');
        anchorWrap.setAttribute('data-ttd-anchor', '1');
        anchorWrap.style.margin = '4px 0';

        if (leftPercent > 0) {
          anchorWrap.style.paddingLeft = leftPercent + '%';
        }

        anchorWrap.appendChild(box);

        if (dropTarget.block && dropTarget.block.parentNode === editableEl) {
          const marker = document.createElement('span');
          marker.setAttribute('data-drop-marker', '1');

          if (dropTarget.before) {
            editableEl.insertBefore(marker, dropTarget.block);
          } else {
            editableEl.insertBefore(marker, dropTarget.block.nextSibling);
          }

          removeSlotBoxFromEditor(slotNumber);

          if (marker.parentNode) {
            marker.parentNode.replaceChild(anchorWrap, marker);
          } else {
            editableEl.appendChild(anchorWrap);
          }
        } else {
          removeSlotBoxFromEditor(slotNumber);
          editableEl.appendChild(anchorWrap);
        }
      }

      ensureTrailingParagraph();
      refreshEditorSlotBoxes();
      refreshSlotPlacementBadges();
      syncHiddenInput();
    }
  }

  function placeSlotBoxAtRange(slotNumber, range) {
    if (editableEl && Number.isInteger(slotNumber) && slotNumber >= 1) {
      const box = createEditorSlotElement(slotNumber);

      if (range && editableEl.contains(range.startContainer) && !isInsideSlotBox(range.startContainer)) {
        const marker = document.createElement('span');
        marker.setAttribute('data-drop-marker', '1');
        range.collapse(true);
        range.insertNode(marker);

        removeSlotBoxFromEditor(slotNumber);

        if (marker.parentNode) {
          marker.parentNode.replaceChild(box, marker);
        } else {
          editableEl.appendChild(box);
        }
      } else {
        removeSlotBoxFromEditor(slotNumber);

        const wrap = document.createElement('div');
        wrap.setAttribute('data-ttd-anchor', '1');
        wrap.style.margin = '4px 0';
        wrap.appendChild(box);
        editableEl.appendChild(wrap);
      }

      ensureTrailingParagraph();
      refreshEditorSlotBoxes();
      refreshSlotPlacementBadges();
      syncHiddenInput();
    }
  }

  function insertSlotBoxAtSavedCursor(slotNumber) {
    if (editableEl) {
      let targetRange = null;

      if (
        savedSelectionRange
        && editableEl.contains(savedSelectionRange.commonAncestorContainer)
        && !isInsideSlotBox(savedSelectionRange.commonAncestorContainer)
      ) {
        targetRange = savedSelectionRange.cloneRange();
      } else {
        const sel = window.getSelection();

        if (
          sel
          && sel.rangeCount > 0
          && editableEl.contains(sel.getRangeAt(0).commonAncestorContainer)
          && !isInsideSlotBox(sel.getRangeAt(0).commonAncestorContainer)
        ) {
          targetRange = sel.getRangeAt(0).cloneRange();
        }
      }

      placeSlotBoxAtRange(slotNumber, targetRange);
    }
  }

  function refreshSlotPlacementBadges() {
    if (slotsContainer) {
      const placedMap = getPlacedSlotNumbers();
      const cards = slotsContainer.querySelectorAll('[data-slot-card]');

      cards.forEach(function (card, index) {
        const slotNum = index + 1;
        const isPlaced = Boolean(placedMap[slotNum]);
        const statusEl = card.querySelector('[data-slot-status]');
        const dragBtn = card.querySelector('[data-slot-drag]');
        const dragLabel = card.querySelector('[data-slot-drag-label]');
        const insertBtn = card.querySelector('[data-slot-insert-cursor]');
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

        if (dragBtn) {
          if (isPlaced) {
            dragBtn.className = 'btn-sm flex-1 inline-flex items-center justify-center gap-1 border border-outline-variant bg-surface-container-low hover:bg-surface-container text-primary font-semibold cursor-grab active:cursor-grabbing transition-colors';
          } else {
            dragBtn.className = 'btn-sm flex-1 inline-flex items-center justify-center gap-1 bg-brand hover:bg-brand-hover text-white font-semibold cursor-grab active:cursor-grabbing transition-colors';
          }
        }

        if (dragLabel) {
          dragLabel.textContent = isPlaced ? 'Geser TTD ' + slotNum : 'Tarik TTD ' + slotNum;
        }

        if (insertBtn) {
          insertBtn.classList.toggle('hidden', isPlaced);
          insertBtn.classList.toggle('inline-flex', !isPlaced);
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
          refreshEditorSlotBoxes();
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

  function openSignerPickerForSlot(index) {
    if (slotPickerTrigger && slotPickerPanel && index >= 0 && index < signatureSlots.length) {
      activePickerSlotIndex = index;

      if (slotPickerTarget) {
        slotPickerTarget.textContent = 'Slot TTD ' + (index + 1);
      }

      slotPickerPanel.classList.remove('hidden');
      slotPickerTrigger.click();
      slotPickerPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function swapEditorSlotNumbers(slotA, slotB) {
    if (editableEl) {
      const boxesA = Array.prototype.slice.call(editableEl.querySelectorAll('[data-editor-slot="' + slotA + '"]'));
      const boxesB = Array.prototype.slice.call(editableEl.querySelectorAll('[data-editor-slot="' + slotB + '"]'));

      boxesA.forEach(function (box) {
        box.setAttribute('data-editor-slot', String(slotB));
      });

      boxesB.forEach(function (box) {
        box.setAttribute('data-editor-slot', String(slotA));
      });
    }
  }

  function moveSignatureSlot(index, delta) {
    const targetIndex = index + delta;

    if (targetIndex >= 0 && targetIndex < signatureSlots.length) {
      const temp = signatureSlots[index];
      signatureSlots[index] = signatureSlots[targetIndex];
      signatureSlots[targetIndex] = temp;

      swapEditorSlotNumbers(index + 1, targetIndex + 1);
      closeSharedSignerPicker();
      renderSignatureSlotCards();
      refreshEditorSlotBoxes();
      syncHiddenInput();
    }
  }

  function removeSignatureSlot(index) {
    if (index >= 0 && index < signatureSlots.length) {
      const removedSlotNum = index + 1;

      signatureSlots.splice(index, 1);
      removeSlotBoxFromEditor(removedSlotNum);

      if (editableEl) {
        editableEl.querySelectorAll('[data-editor-slot]').forEach(function (box) {
          const currentNum = parseInt(box.getAttribute('data-editor-slot'), 10);

          if (Number.isInteger(currentNum) && currentNum > removedSlotNum) {
            box.setAttribute('data-editor-slot', String(currentNum - 1));
          }
        });
      }

      closeSharedSignerPicker();
      renderSignatureSlotCards();
      refreshEditorSlotBoxes();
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
          const dragBtn = card.querySelector('[data-slot-drag]');
          const insertBtn = card.querySelector('[data-slot-insert-cursor]');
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
              refreshEditorSlotBoxes();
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
                refreshEditorSlotBoxes();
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
            pickBtn.addEventListener('click', function () {
              openSignerPickerForSlot(index);
            });
          }

          if (changeSignerBtn) {
            changeSignerBtn.addEventListener('click', function () {
              openSignerPickerForSlot(index);
            });
          }

          if (dragBtn) {
            dragBtn.addEventListener('dragstart', function (event) {
              draggedSlotNumber = slotNum;
              dragGrabOffsetX = 110;

              if (event.dataTransfer) {
                event.dataTransfer.setData('text/plain', 'tandain-slot-' + slotNum);
                event.dataTransfer.effectAllowed = 'move';
              }
            });

            dragBtn.addEventListener('dragend', function () {
              draggedSlotNumber = 0;
              clearDropHighlight();
            });
          }

          if (insertBtn) {
            insertBtn.addEventListener('mousedown', function (event) {
              event.preventDefault();
            });

            insertBtn.addEventListener('click', function () {
              insertSlotBoxAtSavedCursor(slotNum);
            });
          }

          if (removeBoxBtn) {
            removeBoxBtn.addEventListener('click', function () {
              removeSlotBoxFromEditor(slotNum);
              refreshSlotPlacementBadges();
              syncHiddenInput();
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

    signatureSlots.push({
      label: String(slotData.label || '').trim(),
      mode: mode,
      signer_id: mode === 'FIXED' && slotData.signer_id ? String(slotData.signer_id) : null,
      allow_self: mode === 'REQUESTER' && Boolean(slotData.allow_self),
      signer: mode === 'FIXED' && slotData.signer ? slotData.signer : null
    });

    renderSignatureSlotCards();
    syncHiddenInput();
  }

  function setActiveStep(stepNumber) {
    activeStep = stepNumber === 2 ? 2 : 1;

    stepOneOnlySections.forEach(function (section) {
      section.classList.toggle('hidden', activeStep !== 1);
    });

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

    if (editorStepHintText) {
      editorStepHintText.textContent = activeStep === 2
        ? 'Tarik tombol "Tarik TTD N" dari panel kanan ke posisi yang diinginkan di badan surat, atau klik di surat lalu tekan "Sisipkan".'
        : 'Susun badan surat dan variabel isian, lalu lanjut ke langkah Penandatangan untuk menempatkan kotak TTD.';
    }

    stepButtons.forEach(function (btn) {
      const btnStep = parseInt(btn.getAttribute('data-builder-step-btn'), 10);
      const isCurrent = btnStep === activeStep;
      const badge = btn.querySelector('span');

      if (isCurrent) {
        btn.className = 'btn-md inline-flex items-center gap-2 bg-brand text-white font-semibold transition-colors';

        if (badge) {
          badge.className = 'flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold';
        }
      } else {
        btn.className = 'btn-md inline-flex items-center gap-2 text-on-surface-variant hover:bg-surface-container-low hover:text-primary font-semibold transition-colors';

        if (badge) {
          badge.className = 'flex h-5 w-5 items-center justify-center rounded-full bg-surface-container text-[11px] font-bold text-primary';
        }
      }
    });

    if (activeStep === 1) {
      closeSharedSignerPicker();
    } else {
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

  stepButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetStep = parseInt(btn.getAttribute('data-builder-step-btn'), 10);

      clearClientError();
      setActiveStep(targetStep);
    });
  });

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
      addSignatureSlot({ label: '', mode: 'FIXED', signer_id: null, signer: null });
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

      signatureSlots.push({
        label: String(slotItem.label || '').trim(),
        mode: mode,
        signer_id: mode === 'FIXED' && slotItem.signer_id ? String(slotItem.signer_id) : null,
        allow_self: mode === 'REQUESTER' && Boolean(slotItem.allow_self),
        signer: mode === 'FIXED' && slotItem.signer ? slotItem.signer : null
      });
    });
  } else if (LOAD_DEFAULT_BODY) {
    signatureSlots.push({
      label: 'Ketua Jurusan Teknik Informatika dan Komputer',
      mode: 'REQUESTER',
      signer_id: null,
      allow_self: false,
      signer: null
    });
  }

  if (editableEl) {
    if (LOAD_DEFAULT_BODY && editableEl.innerHTML.trim() === '') {
      editableEl.innerHTML = DEFAULT_INITIAL_BODY;
    }

    if (editableEl.innerHTML.trim() !== '') {
      ensureTrailingParagraph();
    }

    hydrateSlotBoxesInEditor();
    renderSignatureSlotCards();
    syncHiddenInput();
    updateToolbarActiveStates();

    editableEl.addEventListener('input', function () {
      hydrateSlotBoxesInEditor();
      refreshSlotPlacementBadges();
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

    editableEl.addEventListener('dragstart', function (e) {
      const slotBox = e.target && e.target.closest ? e.target.closest('[data-editor-slot]') : null;

      if (slotBox) {
        const slotNum = parseInt(slotBox.getAttribute('data-editor-slot'), 10);

        if (Number.isInteger(slotNum) && slotNum >= 1) {
          const boxRect = slotBox.getBoundingClientRect();
          draggedSlotNumber = slotNum;
          dragGrabOffsetX = Math.max(0, Math.min(e.clientX - boxRect.left, boxRect.width || 220));
          slotBox.classList.add('is-dragging');

          if (e.dataTransfer) {
            e.dataTransfer.setData('text/plain', 'tandain-slot-' + slotNum);
            e.dataTransfer.effectAllowed = 'move';
          }
        }
      }
    });

    editableEl.addEventListener('dragend', function () {
      draggedSlotNumber = 0;
      clearDropHighlight();
    });

    editableEl.addEventListener('dragover', function (e) {
      if (draggedSlotNumber > 0) {
        e.preventDefault();

        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = 'move';
        }

        editableEl.classList.add('pnj-editor-drop-active');

        const cell = resolveDropTableCell(e.clientX, e.clientY);

        if (hoveredDropCell && hoveredDropCell !== cell) {
          hoveredDropCell.classList.remove('pnj-editor-cell-drop');
        }

        if (cell) {
          cell.classList.add('pnj-editor-cell-drop');
          hoveredDropCell = cell;
        } else {
          hoveredDropCell = null;
        }
      }
    });

    editableEl.addEventListener('dragleave', function (e) {
      if (e.target === editableEl) {
        clearDropHighlight();
      }
    });

    editableEl.addEventListener('drop', function (e) {
      let slotNum = draggedSlotNumber;

      if (slotNum < 1 && e.dataTransfer) {
        const payload = e.dataTransfer.getData('text/plain') || '';
        const match = payload.match(/^tandain-slot-([1-9][0-9]*)$/);

        if (match) {
          slotNum = parseInt(match[1], 10);
        }
      }

      clearDropHighlight();

      if (slotNum >= 1) {
        e.preventDefault();
        draggedSlotNumber = 0;

        placeSlotBoxAtDropPoint(slotNum, e.clientX, e.clientY);
      }
    });

    editableEl.addEventListener('click', function (e) {
      const removeBtn = e.target && e.target.closest ? e.target.closest('[data-editor-slot-remove]') : null;

      if (removeBtn) {
        e.preventDefault();
        e.stopPropagation();

        const slotNum = parseInt(removeBtn.getAttribute('data-editor-slot-remove'), 10);

        if (Number.isInteger(slotNum) && slotNum >= 1) {
          removeSlotBoxFromEditor(slotNum);
          refreshSlotPlacementBadges();
          syncHiddenInput();
        }
      } else if (e.target === editableEl) {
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
        hydrateSlotBoxesInEditor();
        refreshSlotPlacementBadges();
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
              signer: item.signer
            };
          });
        }

        editableEl.innerHTML = presetHtml;
        ensureTrailingParagraph();
        hydrateSlotBoxesInEditor();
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
        const placedMap = getPlacedSlotNumbers();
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

            if (!placedMap[slotNum]) {
              errorMsg = 'Kotak TTD ' + slotNum + ' belum ditempatkan ke dalam naskah surat.';
              break;
            }

            if (placedMap[slotNum] > 1) {
              errorMsg = 'Kotak TTD ' + slotNum + ' tidak boleh muncul lebih dari satu kali di naskah.';
              break;
            }
          }
        }
      }

      if (errorMsg !== '') {
        event.preventDefault();
        setActiveStep(errorStep);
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

        window.PnjLetterRenderer.renderIntoSheet(exportSheetEl, rawHtml, sampleValues, {
          isPreview: true,
          slotSigners: sampleSlotSigners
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

  if (INITIAL_SCHEMA_FIELDS.length > 0) {
    INITIAL_SCHEMA_FIELDS.forEach(function (field) {
      addSchemaRow(field);
    });
  } else {
    updateRowNumbersAndPreviewBadges();
    renderDynamicCheatSheet();
  }

  setActiveStep(1);
}
