(function (window, document) {
  'use strict';

  const PAGE_WIDTH_MM = 210;
  const PAGE_HEIGHT_MM = 297;
  const SLOT_WIDTH_MM = 58;
  const SLOT_HEIGHT_MM = 18;
  const TOP_MARGIN_MM = 16;
  const BOTTOM_GUARD_MM = 10;

  const INDONESIAN_MONTHS = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];

  function hasNonEmptyValue(value) {
    return value !== undefined && value !== null && String(value).trim() !== '';
  }

  function isFiniteNumber(value) {
    return value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value));
  }

  function hasPositionedSlots(signatureSlots) {
    let found = false;

    if (Array.isArray(signatureSlots) && signatureSlots.length > 0) {
      found = signatureSlots.some(function (slot) {
        return slot && isFiniteNumber(slot.x) && isFiniteNumber(slot.y_offset);
      });
    }

    return found;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatEscapedText(value) {
    return escapeHtml(value).replace(/\r\n|\r|\n/g, '<br>');
  }

  function formatDateInstance(dateObj) {
    const day = dateObj.getDate();
    const monthName = INDONESIAN_MONTHS[dateObj.getMonth()];
    const year = dateObj.getFullYear();

    return day + ' ' + monthName + ' ' + year;
  }

  function formatIndonesianDate(dateStr) {
    let result = '';

    if (!hasNonEmptyValue(dateStr)) {
      result = formatDateInstance(new Date());
    } else if (dateStr instanceof Date) {
      if (!isNaN(dateStr.getTime())) {
        result = formatDateInstance(dateStr);
      }
    } else {
      const text = String(dateStr).trim();
      const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/);

      if (isoMatch) {
        const yearNum = Number(isoMatch[1]);
        const monthNum = Number(isoMatch[2]);
        const dayNum = Number(isoMatch[3]);

        if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
          result = dayNum + ' ' + INDONESIAN_MONTHS[monthNum - 1] + ' ' + yearNum;
        } else {
          result = text;
        }
      } else {
        const parsed = new Date(text);

        if (!isNaN(parsed.getTime()) && /^\d/.test(text)) {
          result = formatDateInstance(parsed);
        } else {
          result = text;
        }
      }
    }

    return result;
  }

  function pickFirstValue(map, keys) {
    let found = null;

    if (map && typeof map === 'object') {
      for (let i = 0; i < keys.length; i += 1) {
        const candidateKey = keys[i];

        if (hasNonEmptyValue(map[candidateKey])) {
          found = map[candidateKey];
          break;
        }
      }
    }

    return found;
  }

  function resolveSlotSignerInfo(slotNumber, slotSigners, slotConfig) {
    let info = null;

    if (slotSigners && typeof slotSigners === 'object') {
      info = slotSigners[slotNumber] || slotSigners[String(slotNumber)] || null;
    }

    if (!info && slotConfig && typeof slotConfig === 'object') {
      const signerObj = slotConfig.signer && typeof slotConfig.signer === 'object' ? slotConfig.signer : null;

      info = {
        label: hasNonEmptyValue(slotConfig.label) ? String(slotConfig.label).trim() : '',
        full_name: signerObj && hasNonEmptyValue(signerObj.full_name) ? String(signerObj.full_name).trim() : '',
        identity_number: signerObj && hasNonEmptyValue(signerObj.identity_number) ? String(signerObj.identity_number).trim() : '',
        role_display_name: signerObj && hasNonEmptyValue(signerObj.role_display_name) ? String(signerObj.role_display_name).trim() : ''
      };
    }

    return info;
  }

  function buildSlotIdentityHtml(slotNumber, isPreview, slotSigners, slotConfig) {
    const signerInfo = resolveSlotSignerInfo(slotNumber, slotSigners, slotConfig);
    const fullName = signerInfo && hasNonEmptyValue(signerInfo.full_name)
      ? String(signerInfo.full_name).trim()
      : '';
    const identityNumber = signerInfo && hasNonEmptyValue(signerInfo.identity_number)
      ? String(signerInfo.identity_number).trim()
      : '';
    const roleDisplay = signerInfo && hasNonEmptyValue(signerInfo.role_display_name)
      ? String(signerInfo.role_display_name).trim().toLowerCase()
      : '';
    const slotLabel = signerInfo && hasNonEmptyValue(signerInfo.label)
      ? String(signerInfo.label).trim()
      : (slotConfig && hasNonEmptyValue(slotConfig.label) ? String(slotConfig.label).trim() : 'Penandatangan ' + slotNumber);

    let identityHtml = '';

    if (fullName !== '') {
      identityHtml += '<span class="pnj-ttd-signer-name">' + escapeHtml(fullName) + '</span>';

      if (identityNumber !== '') {
        const prefix = roleDisplay === 'mahasiswa' ? 'NIM ' : 'NIP ';
        identityHtml += '<span class="pnj-ttd-signer-id">' + prefix + escapeHtml(identityNumber) + '</span>';
      }
    } else if (isPreview) {
      identityHtml += '<span class="pnj-ttd-signer-placeholder">[Nama ' + escapeHtml(slotLabel) + ']</span>';
      identityHtml += '<span class="pnj-ttd-signer-id-placeholder">[NIP/NIM Penandatangan]</span>';
    }

    return identityHtml;
  }

  function createPositionedSlotElement(ownerDoc, slotConfig, index, options) {
    const slotNumber = parseInt(slotConfig.slot, 10) || (index + 1);
    const isPreview = Boolean(options && options.isPreview);
    const isInteractive = Boolean(options && options.interactive);
    const slotSigners = options && options.slotSigners && typeof options.slotSigners === 'object' ? options.slotSigners : null;
    const signerInfo = resolveSlotSignerInfo(slotNumber, slotSigners, slotConfig);
    const slotLabel = signerInfo && hasNonEmptyValue(signerInfo.label)
      ? String(signerInfo.label).trim()
      : (hasNonEmptyValue(slotConfig.label) ? String(slotConfig.label).trim() : 'Penandatangan ' + slotNumber);
    const signerFullName = signerInfo && hasNonEmptyValue(signerInfo.full_name)
      ? String(signerInfo.full_name).trim()
      : '';

    const wrapper = ownerDoc.createElement('div');
    wrapper.className = isInteractive ? 'pnj-positioned-slot is-interactive' : 'pnj-positioned-slot';
    wrapper.setAttribute('data-positioned-slot', String(slotNumber));
    wrapper.setAttribute('data-slot-x', String(Number(slotConfig.x)));
    wrapper.setAttribute('data-slot-y-offset', String(Number(slotConfig.y_offset)));

    const stampEl = ownerDoc.createElement('div');
    stampEl.setAttribute('data-ttd-slot', String(slotNumber));

    if (isInteractive) {
      stampEl.className = 'pnj-ttd-stamp-area is-interactive';

      const titleSpan = ownerDoc.createElement('span');
      titleSpan.className = 'pnj-ttd-stamp-title';
      titleSpan.textContent = 'TTD ' + slotNumber;

      const subSpan = ownerDoc.createElement('span');
      subSpan.className = 'pnj-ttd-stamp-sub';
      subSpan.textContent = signerFullName !== '' ? signerFullName : slotLabel;

      const removeBtn = ownerDoc.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'pnj-ttd-stamp-remove';
      removeBtn.setAttribute('data-positioned-slot-remove', String(slotNumber));
      removeBtn.setAttribute('title', 'Hapus kotak TTD ' + slotNumber);
      removeBtn.setAttribute('aria-label', 'Hapus kotak TTD ' + slotNumber);
      removeBtn.textContent = '×';

      stampEl.appendChild(titleSpan);
      stampEl.appendChild(subSpan);
      stampEl.appendChild(removeBtn);
    } else if (isPreview) {
      stampEl.className = 'pnj-ttd-stamp-area is-preview';

      const titleSpan = ownerDoc.createElement('span');
      titleSpan.className = 'pnj-ttd-stamp-title';
      titleSpan.textContent = 'TTD ' + slotNumber;

      const subSpan = ownerDoc.createElement('span');
      subSpan.className = 'pnj-ttd-stamp-sub';
      subSpan.textContent = slotLabel;

      stampEl.appendChild(titleSpan);
      stampEl.appendChild(subSpan);
    } else {
      stampEl.className = 'pnj-ttd-stamp-area is-export';
    }

    wrapper.appendChild(stampEl);

    const identityHtml = buildSlotIdentityHtml(slotNumber, isPreview || isInteractive, slotSigners, slotConfig);

    if (identityHtml !== '') {
      const identityEl = ownerDoc.createElement('div');
      identityEl.className = 'pnj-ttd-identity';
      identityEl.innerHTML = identityHtml;
      wrapper.appendChild(identityEl);
    }

    return wrapper;
  }

  function renderSignatureSlot(slotNumber, isPreview, slotSigners) {
    const signerInfo = slotSigners && typeof slotSigners === 'object'
      ? (slotSigners[slotNumber] || slotSigners[String(slotNumber)] || null)
      : null;

    const fullName = signerInfo && hasNonEmptyValue(signerInfo.full_name)
      ? String(signerInfo.full_name).trim()
      : '';
    const identityNumber = signerInfo && hasNonEmptyValue(signerInfo.identity_number)
      ? String(signerInfo.identity_number).trim()
      : '';
    const roleDisplay = signerInfo && hasNonEmptyValue(signerInfo.role_display_name)
      ? String(signerInfo.role_display_name).trim().toLowerCase()
      : '';
    const slotLabel = signerInfo && hasNonEmptyValue(signerInfo.label)
      ? String(signerInfo.label).trim()
      : 'Penandatangan ' + slotNumber;

    let boxHtml = '';

    if (isPreview) {
      const previewHeading = fullName !== ''
        ? 'TTD ' + slotNumber + ' · ' + escapeHtml(slotLabel)
        : 'Slot TTD ' + slotNumber + ' · ' + escapeHtml(slotLabel);
      boxHtml = '<span class="pnj-ttd-placeholder" data-ttd-slot="' + slotNumber + '">' + previewHeading + '</span>';
    } else {
      boxHtml = '<span class="pnj-ttd-space" data-ttd-slot="' + slotNumber + '" style="height: 75px; min-height: 75px; width: 100%; display: block;"></span>';
    }

    let identityHtml = '';

    if (fullName !== '') {
      identityHtml += '<span class="pnj-ttd-signer-name">' + escapeHtml(fullName) + '</span>';

      if (identityNumber !== '') {
        const prefix = roleDisplay === 'mahasiswa' ? 'NIM ' : 'NIP ';
        identityHtml += '<span class="pnj-ttd-signer-id">' + prefix + escapeHtml(identityNumber) + '</span>';
      }
    } else if (isPreview) {
      identityHtml += '<span class="pnj-ttd-signer-placeholder">[Nama ' + escapeHtml(slotLabel) + ']</span>';
    }

    return '<span class="pnj-ttd-block">' + boxHtml + identityHtml + '</span>';
  }

  function resolveRegularTagValue(rawKey, map) {
    const key = String(rawKey).trim().toLowerCase();
    let value = null;

    if (key === 'nama_lengkap' || key === 'nama') {
      value = pickFirstValue(map, ['nama_lengkap', 'nama', 'full_name']);
    } else if (key === 'nomor_induk' || key === 'nim' || key === 'nip' || key === 'nik') {
      value = pickFirstValue(map, ['nomor_induk', 'nim', 'nip', 'nik', 'identity_number']);
    } else if (key === 'program_studi') {
      value = pickFirstValue(map, ['program_studi', 'study_program', 'prodi']);
    } else if (key === 'study_program') {
      value = pickFirstValue(map, ['study_program', 'program_studi', 'prodi']);
    } else if (key === 'prodi') {
      value = pickFirstValue(map, ['prodi', 'program_studi', 'study_program']);
    } else if (key === 'jabatan') {
      value = pickFirstValue(map, ['jabatan', 'position']);
    } else if (key === 'position') {
      value = pickFirstValue(map, ['position', 'jabatan']);
    } else if (key === 'email') {
      value = pickFirstValue(map, ['email']);
    } else if (key === 'nomor_surat') {
      value = pickFirstValue(map, ['nomor_surat', 'document_number']);
    } else if (key === 'tanggal_surat') {
      const rawDate = pickFirstValue(map, ['tanggal_surat']);

      if (hasNonEmptyValue(rawDate)) {
        value = formatIndonesianDate(rawDate);
      } else {
        value = formatIndonesianDate();
      }
    } else {
      value = pickFirstValue(map, [rawKey, key]);
    }

    return value;
  }

  function replaceTags(bodyHtml, valuesMap, options) {
    const sourceHtml = bodyHtml === undefined || bodyHtml === null ? '' : String(bodyHtml);
    const map = valuesMap && typeof valuesMap === 'object' ? valuesMap : {};
    const isPreview = Boolean(options && options.isPreview);
    const stripSignatureTags = Boolean(options && options.stripSignatureTags);
    const slotSigners = options && options.slotSigners && typeof options.slotSigners === 'object' ? options.slotSigners : null;
    const tagPattern = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

    const outputHtml = sourceHtml.replace(tagPattern, function (fullMatch, rawKey) {
      const normalizedKey = String(rawKey).trim().toLowerCase();
      const ttdMatch = normalizedKey.match(/^kolom_ttd_([1-9][0-9]*)$/);
      let replacement = '';

      if (ttdMatch) {
        replacement = stripSignatureTags ? '' : renderSignatureSlot(ttdMatch[1], isPreview, slotSigners);
      } else {
        const resolved = resolveRegularTagValue(rawKey, map);

        if (hasNonEmptyValue(resolved)) {
          replacement = formatEscapedText(resolved);
        } else if (normalizedKey === 'nomor_surat') {
          if (isPreview) {
            replacement = '<span class="pnj-tag-placeholder">[Nomor Surat]</span>';
          } else {
            replacement = '';
          }
        } else if (isPreview) {
          replacement = '<span class="pnj-tag-placeholder">[' + escapeHtml(rawKey) + ']</span>';
        } else {
          replacement = '';
        }
      }

      return replacement;
    });

    return outputHtml;
  }

  function resolveElement(target) {
    let element = null;

    if (typeof target === 'string') {
      element = document.querySelector(target);
    } else if (target && target.nodeType === 1) {
      element = target;
    }

    return element;
  }

  function measureSheetMetrics(sheetEl) {
    let metrics = null;

    if (sheetEl) {
      const sheetWidthPx = sheetEl.offsetWidth || 0;

      if (sheetWidthPx > 0) {
        const sheetRect = sheetEl.getBoundingClientRect();
        const renderScale = sheetRect.width > 0 ? (sheetRect.width / sheetWidthPx) : 1;
        const contentEl = sheetEl.querySelector('.pnj-letter-content') || sheetEl.querySelector('.pnj-letter-body');
        let contentBottomPx = 0;

        if (contentEl) {
          const contentRect = contentEl.getBoundingClientRect();
          contentBottomPx = (contentRect.bottom - sheetRect.top) / renderScale;
        }

        metrics = {
          sheetWidthPx: sheetWidthPx,
          sheetRect: sheetRect,
          renderScale: renderScale,
          contentBottomPx: contentBottomPx,
          pxPerMm: sheetWidthPx / PAGE_WIDTH_MM,
          contentEl: contentEl
        };
      }
    }

    return metrics;
  }

  function captureOverlayAnchors(sheetEl) {
    const snapshots = {};
    const metrics = measureSheetMetrics(sheetEl);
    const overlayEl = sheetEl ? sheetEl.querySelector('.pnj-signature-overlay') : null;

    if (metrics && overlayEl && metrics.contentEl) {
      const children = Array.prototype.slice.call(metrics.contentEl.children || []);
      const childBounds = children.map(function (child) {
        const rect = child.getBoundingClientRect();

        return {
          el: child,
          top: (rect.top - metrics.sheetRect.top) / metrics.renderScale,
          bottom: (rect.bottom - metrics.sheetRect.top) / metrics.renderScale
        };
      });

      overlayEl.querySelectorAll('[data-positioned-slot]').forEach(function (slotEl) {
        const slotNum = slotEl.getAttribute('data-positioned-slot');
        const yOffsetVal = parseFloat(slotEl.getAttribute('data-slot-y-offset'));

        if (slotNum && Number.isFinite(yOffsetVal) && yOffsetVal < 0) {
          const preTopPx = metrics.contentBottomPx + (yOffsetVal * metrics.pxPerMm);
          let matchedChild = null;

          for (let i = 0; i < childBounds.length; i++) {
            if (preTopPx >= childBounds[i].top - 6 && preTopPx <= childBounds[i].bottom + 6) {
              matchedChild = childBounds[i];
              break;
            }
          }

          if (!matchedChild) {
            for (let i = childBounds.length - 1; i >= 0; i--) {
              if (childBounds[i].top <= preTopPx) {
                matchedChild = childBounds[i];
                break;
              }
            }
          }

          if (matchedChild) {
            snapshots[slotNum] = {
              el: matchedChild.el,
              deltaFromTop: preTopPx - matchedChild.top
            };
          }
        }
      });
    }

    return snapshots;
  }

  function buildOverlayEffectiveHeightMap(sheetEl, anchorSnapshots) {
    const effectiveHeights = new Map();
    const metrics = measureSheetMetrics(sheetEl);
    const overlayEl = sheetEl ? sheetEl.querySelector('.pnj-signature-overlay') : null;

    if (metrics && overlayEl && metrics.contentEl) {
      const stampHeightPx = Math.round(SLOT_HEIGHT_MM * metrics.pxPerMm);
      const children = Array.prototype.slice.call(metrics.contentEl.children || []);
      let lastContentEl = null;

      for (let i = children.length - 1; i >= 0; i--) {
        const rect = children[i].getBoundingClientRect();

        if (rect.height > 0) {
          lastContentEl = children[i];
          break;
        }
      }

      const lastContentTop = lastContentEl
        ? (lastContentEl.getBoundingClientRect().top - metrics.sheetRect.top) / metrics.renderScale
        : 0;

      overlayEl.querySelectorAll('[data-positioned-slot]').forEach(function (slotEl) {
        const slotNum = slotEl.getAttribute('data-positioned-slot') || '';
        const yOffsetVal = parseFloat(slotEl.getAttribute('data-slot-y-offset'));

        if (Number.isFinite(yOffsetVal)) {
          const slotHeightPx = slotEl.offsetHeight || stampHeightPx;

          if (yOffsetVal < 0 && anchorSnapshots && anchorSnapshots[slotNum]) {
            const snap = anchorSnapshots[slotNum];

            if (snap.el && sheetEl.contains(snap.el)) {
              const requiredHeight = snap.deltaFromTop + slotHeightPx;
              const prevHeight = effectiveHeights.get(snap.el) || 0;

              if (requiredHeight > prevHeight) {
                effectiveHeights.set(snap.el, requiredHeight);
              }
            }
          } else if (yOffsetVal >= 0 && yOffsetVal <= 60 && lastContentEl) {
            const slotTopPx = metrics.contentBottomPx + (yOffsetVal * metrics.pxPerMm);
            const requiredHeight = (slotTopPx + slotHeightPx) - lastContentTop;
            const prevHeight = effectiveHeights.get(lastContentEl) || 0;

            if (requiredHeight > prevHeight) {
              effectiveHeights.set(lastContentEl, requiredHeight);
            }
          }
        }
      });
    }

    return effectiveHeights;
  }

  function repositionOverlaySlots(sheetEl, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const pageBreakSafe = Boolean(opts.pageBreakSafe);
    const minSpacerPx = Number(opts.minSpacerPx) || 0;
    const anchorSnapshots = opts.anchorSnapshots && typeof opts.anchorSnapshots === 'object' ? opts.anchorSnapshots : null;
    const overlayEl = sheetEl ? sheetEl.querySelector('.pnj-signature-overlay') : null;
    const spacerEl = sheetEl ? sheetEl.querySelector('.pnj-signature-flow-spacer') : null;
    const metrics = measureSheetMetrics(sheetEl);
    let result = null;

    if (metrics && overlayEl) {
      const slotWidthPx = Math.round(SLOT_WIDTH_MM * metrics.pxPerMm);
      const stampHeightPx = Math.round(SLOT_HEIGHT_MM * metrics.pxPerMm);
      const pageHeightPx = (metrics.sheetWidthPx * PAGE_HEIGHT_MM) / PAGE_WIDTH_MM;
      const topMarginPx = (TOP_MARGIN_MM / PAGE_HEIGHT_MM) * pageHeightPx;
      const bottomGuardPx = (BOTTOM_GUARD_MM / PAGE_HEIGHT_MM) * pageHeightPx;
      const slotEls = Array.prototype.slice.call(overlayEl.querySelectorAll('[data-positioned-slot]'));
      const items = [];

      slotEls.forEach(function (slotEl) {
        const slotNum = slotEl.getAttribute('data-positioned-slot') || '';
        const xVal = parseFloat(slotEl.getAttribute('data-slot-x'));
        const yOffsetVal = parseFloat(slotEl.getAttribute('data-slot-y-offset'));

        if (Number.isFinite(xVal) && Number.isFinite(yOffsetVal)) {
          slotEl.style.width = slotWidthPx + 'px';

          const stampEl = slotEl.querySelector('[data-ttd-slot]');

          if (stampEl) {
            stampEl.style.height = stampHeightPx + 'px';
          }

          const leftPx = Math.max(0, Math.min(xVal * metrics.sheetWidthPx, metrics.sheetWidthPx - slotWidthPx));
          let topPx = metrics.contentBottomPx + (yOffsetVal * metrics.pxPerMm);

          if (pageBreakSafe && anchorSnapshots && yOffsetVal < 0 && anchorSnapshots[slotNum]) {
            const snap = anchorSnapshots[slotNum];

            if (snap.el && sheetEl.contains(snap.el)) {
              const postRect = snap.el.getBoundingClientRect();
              const postTop = (postRect.top - metrics.sheetRect.top) / metrics.renderScale;
              topPx = postTop + snap.deltaFromTop;
            }
          }

          topPx = Math.max(0, topPx);

          slotEl.style.left = leftPx + 'px';
          slotEl.style.top = topPx + 'px';

          const blockHeightPx = slotEl.offsetHeight || stampHeightPx;

          items.push({
            el: slotEl,
            leftPx: leftPx,
            topPx: topPx,
            heightPx: blockHeightPx
          });
        }
      });

      if (pageBreakSafe && items.length > 0) {
        items.sort(function (a, b) {
          return a.topPx - b.topPx;
        });

        for (let i = 0; i < items.length; i++) {
          const item = items[i];

          if (item.heightPx < pageHeightPx * 0.85) {
            const startPage = Math.max(0, Math.floor(item.topPx / pageHeightPx));
            const pageBottomLimit = (startPage + 1) * pageHeightPx - bottomGuardPx;

            if (item.topPx + item.heightPx > pageBottomLimit) {
              let rowStart = i;

              while (
                rowStart > 0
                && Math.abs(item.topPx - items[rowStart - 1].topPx) <= 24
                && Math.max(0, Math.floor(items[rowStart - 1].topPx / pageHeightPx)) === startPage
              ) {
                rowStart -= 1;
              }

              const rowTopPx = items[rowStart].topPx;
              const nextPageTop = (startPage + 1) * pageHeightPx + topMarginPx;
              const pushPx = Math.ceil(nextPageTop - rowTopPx);

              if (pushPx > 0) {
                for (let j = rowStart; j < items.length; j++) {
                  items[j].topPx += pushPx;
                  items[j].el.style.top = items[j].topPx + 'px';
                }
              }
            }
          }
        }
      }

      let maxSlotBottomPx = metrics.contentBottomPx;

      items.forEach(function (item) {
        const bottomPx = item.topPx + item.heightPx;

        if (bottomPx > maxSlotBottomPx) {
          maxSlotBottomPx = bottomPx;
        }
      });

      if (spacerEl) {
        const extraFromSlots = maxSlotBottomPx > metrics.contentBottomPx
          ? Math.ceil(maxSlotBottomPx - metrics.contentBottomPx) + 14
          : 0;
        const finalSpacerPx = Math.max(minSpacerPx, extraFromSlots);

        spacerEl.style.height = finalSpacerPx + 'px';
      }

      result = {
        sheetWidthPx: metrics.sheetWidthPx,
        contentBottomPx: metrics.contentBottomPx,
        pxPerMm: metrics.pxPerMm,
        maxSlotBottomPx: maxSlotBottomPx
      };
    } else if (spacerEl && minSpacerPx > 0) {
      spacerEl.style.height = minSpacerPx + 'px';
    }

    return result;
  }

  function renderIntoSheet(sheetEl, bodyHtml, valuesMap, options) {
    const sheetElement = resolveElement(sheetEl);
    const opts = options && typeof options === 'object' ? options : {};

    if (sheetElement) {
      const ownerDoc = sheetElement.ownerDocument || document;
      const bodyContainer = sheetElement.querySelector('.pnj-letter-body');
      const targetContainer = bodyContainer ? bodyContainer : sheetElement;
      const existingOverlay = sheetElement.querySelector('.pnj-signature-overlay');

      if (existingOverlay) {
        existingOverlay.remove();
      }

      const signatureSlots = Array.isArray(opts.signatureSlots) ? opts.signatureSlots : [];
      const useOverlayLayout = Boolean(opts.useOverlayLayout) || hasPositionedSlots(signatureSlots);

      if (useOverlayLayout) {
        const renderedHtml = replaceTags(bodyHtml, valuesMap, {
          isPreview: Boolean(opts.isPreview),
          slotSigners: opts.slotSigners || null,
          stripSignatureTags: true
        });

        targetContainer.innerHTML = '';

        const contentWrap = ownerDoc.createElement('div');
        contentWrap.className = 'pnj-letter-content';
        contentWrap.innerHTML = renderedHtml;

        const spacerEl = ownerDoc.createElement('div');
        spacerEl.className = 'pnj-signature-flow-spacer';

        targetContainer.appendChild(contentWrap);
        targetContainer.appendChild(spacerEl);

        const overlayEl = ownerDoc.createElement('div');
        overlayEl.className = 'pnj-signature-overlay';

        signatureSlots.forEach(function (slotItem, index) {
          if (slotItem && isFiniteNumber(slotItem.x) && isFiniteNumber(slotItem.y_offset)) {
            overlayEl.appendChild(createPositionedSlotElement(ownerDoc, slotItem, index, opts));
          }
        });

        sheetElement.appendChild(overlayEl);

        repositionOverlaySlots(sheetElement, {
          pageBreakSafe: false,
          minSpacerPx: Number(opts.minSpacerPx) || 0
        });
      } else {
        const renderedHtml = replaceTags(bodyHtml, valuesMap, opts);

        targetContainer.innerHTML = renderedHtml;
      }
    }

    return sheetElement;
  }

  function getPdfConstructor() {
    let constructorFn = null;

    if (window.jspdf && typeof window.jspdf.jsPDF === 'function') {
      constructorFn = window.jspdf.jsPDF;
    } else if (typeof window.jsPDF === 'function') {
      constructorFn = window.jsPDF;
    }

    return constructorFn;
  }

  function waitForSingleImage(img) {
    let imagePromise = null;

    if (img.complete) {
      if (img.naturalWidth > 0) {
        if (typeof img.decode === 'function') {
          imagePromise = img.decode().then(function () {
            return true;
          }, function () {
            return true;
          });
        } else {
          imagePromise = Promise.resolve(true);
        }
      } else {
        imagePromise = Promise.resolve(false);
      }
    } else {
      imagePromise = new Promise(function (resolve) {
        img.addEventListener('load', function () {
          resolve(img.naturalWidth > 0);
        }, { once: true });

        img.addEventListener('error', function () {
          resolve(false);
        }, { once: true });
      });
    }

    return imagePromise;
  }

  async function waitForAssets(container, targetDoc) {
    const images = Array.prototype.slice.call(container.querySelectorAll('img'));
    const imagePromises = images.map(waitForSingleImage);
    const results = await Promise.all(imagePromises);

    if (results.some(function (loaded) {
      return !loaded;
    })) {
      throw new Error('Gambar pada template surat (termasuk kop surat) gagal dimuat.');
    }

    if (targetDoc && targetDoc.fonts && targetDoc.fonts.ready) {
      await targetDoc.fonts.ready;
    }

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    return true;
  }

  function getDirectTableParts(tableEl) {
    let thead = null;
    const colgroups = [];
    const bodyRows = [];
    const children = Array.prototype.slice.call(tableEl.children || []);

    children.forEach(function (child) {
      if (child.tagName === 'COLGROUP') {
        colgroups.push(child);
      } else if (child.tagName === 'THEAD' && !thead) {
        thead = child;
      } else if (child.tagName === 'TR') {
        bodyRows.push(child);
      } else if (child.tagName === 'TBODY' || child.tagName === 'TFOOT') {
        Array.prototype.slice.call(child.children || []).forEach(function (row) {
          if (row.tagName === 'TR') {
            bodyRows.push(row);
          }
        });
      }
    });

    return {
      thead: thead,
      colgroups: colgroups,
      bodyRows: bodyRows
    };
  }

  function captureTableColumnWidths(tableEl) {
    const parts = getDirectTableParts(tableEl);
    let firstRow = null;
    let widths = [];

    if (parts.thead) {
      const headRows = Array.prototype.slice.call(parts.thead.children || []).filter(function (el) {
        return el.tagName === 'TR';
      });

      if (headRows.length > 0) {
        firstRow = headRows[0];
      }
    }

    if (!firstRow && parts.bodyRows.length > 0) {
      firstRow = parts.bodyRows[0];
    }

    if (firstRow && firstRow.cells && firstRow.cells.length > 0) {
      const cells = Array.prototype.slice.call(firstRow.cells);
      const hasColspan = cells.some(function (cell) {
        return (cell.colSpan || 1) > 1;
      });

      if (!hasColspan) {
        const measured = cells.map(function (cell) {
          return Math.round(cell.getBoundingClientRect().width);
        });

        if (measured.every(function (w) {
          return w > 0;
        })) {
          widths = measured;
        }
      }
    }

    return widths;
  }

  function applyRowColumnWidths(rowEl, colWidths) {
    if (rowEl && colWidths.length > 0 && rowEl.cells && rowEl.cells.length === colWidths.length) {
      for (let c = 0; c < colWidths.length; c++) {
        rowEl.cells[c].style.width = colWidths[c] + 'px';
      }
    }
  }

  // Memecah tabel yang melewati batas halaman A4 menjadi beberapa tabel berurutan,
  // sambil mempertahankan lebar kolom awal dan menduplikasi <thead> pada halaman lanjutan.
  function splitTableAcrossPages(tableEl, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin) {
    const ownerDoc = tableEl.ownerDocument || document;
    const colWidths = captureTableColumnWidths(tableEl);
    let currentTable = tableEl;
    let splitGuard = 0;

    while (currentTable && splitGuard < 50) {
      splitGuard += 1;

      const parts = getDirectTableParts(currentTable);

      if (parts.bodyRows.length <= 1) {
        break;
      }

      if (parts.thead) {
        const headRows = Array.prototype.slice.call(parts.thead.children || []).filter(function (el) {
          return el.tagName === 'TR';
        });

        if (headRows.length > 0) {
          applyRowColumnWidths(headRows[0], colWidths);
        }
      } else {
        applyRowColumnWidths(parts.bodyRows[0], colWidths);
      }

      const sheetRect = targetEl.getBoundingClientRect();
      const tableRect = currentTable.getBoundingClientRect();
      const tableTop = tableRect.top - sheetRect.top;
      const startPage = Math.max(0, Math.floor(tableTop / pageHeightPx));
      const pageBottomLimit = (startPage + 1) * pageHeightPx - bottomGuardPx;
      let splitIndex = -1;

      for (let i = 0; i < parts.bodyRows.length; i++) {
        const rowRect = parts.bodyRows[i].getBoundingClientRect();
        const rowBottom = rowRect.bottom - sheetRect.top;

        if (rowBottom > pageBottomLimit) {
          splitIndex = i;
          break;
        }
      }

      if (splitIndex === -1) {
        break;
      }

      if (splitIndex === 0) {
        if (tableTop > startPage * pageHeightPx + topMarginPx + 4) {
          const nextPageTop = (startPage + 1) * pageHeightPx + topMarginPx;
          const pushPx = Math.ceil(nextPageTop - tableTop);

          if (pushPx > 0) {
            const currentMarginTop = parseFloat(activeWin.getComputedStyle(currentTable).marginTop) || 0;
            currentTable.style.marginTop = (currentMarginTop + pushPx) + 'px';
          }
        } else {
          break;
        }
      } else {
        const nextTable = currentTable.cloneNode(false);
        nextTable.removeAttribute('id');
        nextTable.style.marginTop = '0px';

        parts.colgroups.forEach(function (colgroup) {
          nextTable.appendChild(colgroup.cloneNode(true));
        });

        if (parts.thead) {
          const clonedThead = parts.thead.cloneNode(true);
          const clonedHeadRows = Array.prototype.slice.call(clonedThead.children || []).filter(function (el) {
            return el.tagName === 'TR';
          });

          if (clonedHeadRows.length > 0) {
            applyRowColumnWidths(clonedHeadRows[0], colWidths);
          }

          nextTable.appendChild(clonedThead);
        }

        const nextTbody = ownerDoc.createElement('tbody');

        for (let r = splitIndex; r < parts.bodyRows.length; r++) {
          nextTbody.appendChild(parts.bodyRows[r]);
        }

        if (!parts.thead && parts.bodyRows[splitIndex]) {
          applyRowColumnWidths(parts.bodyRows[splitIndex], colWidths);
        }

        nextTable.appendChild(nextTbody);

        if (!currentTable.parentNode) {
          break;
        }

        currentTable.style.marginBottom = '0px';
        currentTable.parentNode.insertBefore(nextTable, currentTable.nextSibling);

        const updatedSheetRect = targetEl.getBoundingClientRect();
        const nextTableRect = nextTable.getBoundingClientRect();
        const nextTop = nextTableRect.top - updatedSheetRect.top;
        const nextPageStartTop = (startPage + 1) * pageHeightPx + topMarginPx;
        const shiftPx = Math.ceil(nextPageStartTop - nextTop);

        if (shiftPx > 0) {
          nextTable.style.marginTop = shiftPx + 'px';
        }

        currentTable = nextTable;
      }
    }
  }

  // Heuristik page-break: blok di bawah 85% tinggi halaman digeser ke halaman berikutnya jika terpotong;
  // blok lebih besar dipecah per tabel atau per elemen anak.
  function processBlockForPageBreaks(el, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin, effectiveHeightMap) {
    const sheetRect = targetEl.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const elHeight = rect.height;
    const mappedHeight = effectiveHeightMap && effectiveHeightMap.has(el) ? effectiveHeightMap.get(el) : 0;
    const effectiveHeight = mappedHeight > elHeight ? mappedHeight : elHeight;

    if (effectiveHeight > 0 && effectiveHeight < pageHeightPx * 0.85) {
      const elTop = rect.top - sheetRect.top;
      const elBottom = elTop + effectiveHeight;
      const startPage = Math.max(0, Math.floor(elTop / pageHeightPx));
      const pageBottomLimit = (startPage + 1) * pageHeightPx - bottomGuardPx;

      if (elBottom > pageBottomLimit) {
        const nextPageTop = (startPage + 1) * pageHeightPx + topMarginPx;
        const shiftPx = Math.ceil(nextPageTop - elTop);

        if (shiftPx > 0) {
          const currentMarginTop = parseFloat(activeWin.getComputedStyle(el).marginTop) || 0;
          el.style.marginTop = (currentMarginTop + shiftPx) + 'px';
        }
      }
    } else if (elHeight >= pageHeightPx * 0.85) {
      if (el.tagName === 'TABLE') {
        splitTableAcrossPages(el, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin);
      } else {
        const children = Array.prototype.slice.call(el.children || []);

        children.forEach(function (child) {
          processBlockForPageBreaks(child, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin, effectiveHeightMap);
        });
      }
    }
  }

  function applyContentPageBreakAvoidance(targetEl, pageHeightPx, targetWin, effectiveHeightMap) {
    const hasEffectiveHeights = Boolean(effectiveHeightMap && effectiveHeightMap.size > 0);

    if (targetEl.scrollHeight > pageHeightPx + 2 || hasEffectiveHeights) {
      const contentEl = targetEl.querySelector('.pnj-letter-content') || targetEl.querySelector('.pnj-letter-body') || targetEl;
      const candidates = Array.prototype.slice.call(contentEl.children);
      const topMarginPx = (TOP_MARGIN_MM / PAGE_HEIGHT_MM) * pageHeightPx;
      const bottomGuardPx = (BOTTOM_GUARD_MM / PAGE_HEIGHT_MM) * pageHeightPx;
      const activeWin = targetWin || window;

      candidates.forEach(function (el) {
        processBlockForPageBreaks(el, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin, effectiveHeightMap);
      });
    }
  }

  function applyFooterPageBreakAvoidance(targetEl, pageHeightPx, targetWin) {
    if (targetEl.scrollHeight > pageHeightPx + 2) {
      const footerEl = targetEl.querySelector('.pnj-letter-footer');

      if (footerEl) {
        const topMarginPx = (TOP_MARGIN_MM / PAGE_HEIGHT_MM) * pageHeightPx;
        const bottomGuardPx = (BOTTOM_GUARD_MM / PAGE_HEIGHT_MM) * pageHeightPx;
        const activeWin = targetWin || window;

        processBlockForPageBreaks(footerEl, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin);
      }
    }
  }

  function applyPageBreakAvoidance(targetEl, pageHeightPx, targetWin) {
    if (targetEl.scrollHeight > pageHeightPx + 2) {
      const bodyEl = targetEl.querySelector('.pnj-letter-content') || targetEl.querySelector('.pnj-letter-body') || targetEl;
      const footerEl = targetEl.querySelector('.pnj-letter-footer');
      const candidates = Array.prototype.slice.call(bodyEl.children);

      if (footerEl) {
        candidates.push(footerEl);
      }

      const topMarginPx = (TOP_MARGIN_MM / PAGE_HEIGHT_MM) * pageHeightPx;
      const bottomGuardPx = (BOTTOM_GUARD_MM / PAGE_HEIGHT_MM) * pageHeightPx;
      const activeWin = targetWin || window;

      candidates.forEach(function (el) {
        processBlockForPageBreaks(el, targetEl, pageHeightPx, topMarginPx, bottomGuardPx, activeWin);
      });
    }
  }

  // Mengonversi posisi DOM [data-ttd-slot] dari lembar 794px ke koordinat A4 (210x297 mm)
  // ternormalisasi (0..1) untuk slot 58x18 mm agar selaras dengan PDFStamper di backend.
  function extractSignatureSlots(targetEl, captureWidth, totalPages, targetWin) {
    const slots = [];
    const seen = {};
    const mmPerPx = 210 / captureWidth;
    const sheetRect = targetEl.getBoundingClientRect();
    const activeWin = targetWin || window;

    targetEl.querySelectorAll('[data-ttd-slot]').forEach(function (el) {
      const slotNum = parseInt(el.getAttribute('data-ttd-slot'), 10);

      if (Number.isInteger(slotNum) && slotNum >= 1 && !seen[slotNum]) {
        const rect = el.getBoundingClientRect();
        const relLeftPx = rect.left - sheetRect.left;
        const relTopPx = rect.top - sheetRect.top;
        const centerYMM = (relTopPx + rect.height / 2) * mmPerPx;
        const page = Math.max(1, Math.min(totalPages, Math.floor(centerYMM / 297) + 1));
        const slotTopInPageMM = (relTopPx * mmPerPx) - ((page - 1) * 297);
        const slotHeightMM = rect.height * mmPerPx;
        const slotLeftMM = relLeftPx * mmPerPx;
        const slotWidthMM = rect.width * mmPerPx;
        const parentAlign = el.parentElement ? activeWin.getComputedStyle(el.parentElement).textAlign : '';
        const rawLeftMM = parentAlign === 'center' ? slotLeftMM + (slotWidthMM - 58) / 2 : slotLeftMM;
        const rawTopMM = slotTopInPageMM + Math.max(0, (slotHeightMM - 18) / 2);
        const clampedLeftMM = Math.max(0, Math.min(rawLeftMM, 210 - 58));
        const clampedTopMM = Math.max(0, Math.min(rawTopMM, 297 - 18));

        seen[slotNum] = true;
        slots.push({
          slot: slotNum,
          page: page,
          x: Number((clampedLeftMM / 210).toFixed(6)),
          y: Number((clampedTopMM / 297).toFixed(6))
        });
      }
    });

    slots.sort(function (a, b) {
      return a.slot - b.slot;
    });

    return slots;
  }

  // Merender surat di iframe tersembunyi berukuran A4 (794x1123 px) agar layout tidak terpengaruh CSS halaman utama,
  // mengekstrak posisi slot TTE, lalu memotong hasil html2canvas ke halaman-halaman jsPDF.
  async function generatePdfWithSlots(sheetEl) {
    const sourceEl = resolveElement(sheetEl);

    if (!sourceEl) {
      throw new Error('Elemen lembar surat A4 tidak ditemukan.');
    }

    if (typeof window.html2canvas !== 'function') {
      throw new Error('Library html2canvas belum dimuat.');
    }

    const PdfConstructor = getPdfConstructor();

    if (!PdfConstructor) {
      throw new Error('Library jsPDF belum dimuat.');
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.left = '-10000px';
    iframe.style.top = '0';
    iframe.style.width = '794px';
    iframe.style.height = '1123px';
    iframe.style.border = '0';
    iframe.style.zIndex = '-99999';
    iframe.style.background = '#ffffff';

    document.body.appendChild(iframe);

    let output = null;

    try {
      const iframeWin = iframe.contentWindow;
      const iframeDoc = iframe.contentDocument || iframeWin.document;
      iframeDoc.open();
      iframeDoc.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Render</title>');

      const styleTags = document.querySelectorAll('style, link[rel="stylesheet"]');
      for (let i = 0; i < styleTags.length; i++) {
        iframeDoc.write(styleTags[i].outerHTML);
      }

      iframeDoc.write('</head><body style="margin:0;padding:0;background:#ffffff;overflow:hidden;">');
      iframeDoc.write(sourceEl.outerHTML);
      iframeDoc.write('</body></html>');
      iframeDoc.close();

      const targetEl = iframeDoc.querySelector('.pnj-a4-sheet') || iframeDoc.body.firstElementChild;
      await waitForAssets(iframeDoc.body, iframeDoc);

      const captureWidth = targetEl.offsetWidth || 794;
      const pageHeightPx = (captureWidth * PAGE_HEIGHT_MM) / PAGE_WIDTH_MM;
      const hasOverlay = Boolean(targetEl.querySelector('.pnj-signature-overlay [data-positioned-slot]'));

      if (hasOverlay) {
        repositionOverlaySlots(targetEl, {
          pageBreakSafe: false
        });

        const anchorSnapshots = captureOverlayAnchors(targetEl);
        const effectiveHeightMap = buildOverlayEffectiveHeightMap(targetEl, anchorSnapshots);

        applyContentPageBreakAvoidance(targetEl, pageHeightPx, iframeWin, effectiveHeightMap);
        repositionOverlaySlots(targetEl, {
          pageBreakSafe: true,
          anchorSnapshots: anchorSnapshots
        });
        applyFooterPageBreakAvoidance(targetEl, pageHeightPx, iframeWin);
      } else {
        applyPageBreakAvoidance(targetEl, pageHeightPx, iframeWin);
      }

      const captureHeight = Math.max(targetEl.offsetHeight, targetEl.scrollHeight, Math.ceil(pageHeightPx));

      iframe.style.height = captureHeight + 'px';

      const estimatedPages = Math.max(1, Math.ceil(((captureHeight * 210 / captureWidth) - 1) / 297));
      const extractedSlots = extractSignatureSlots(targetEl, captureWidth, estimatedPages, iframeWin);

      const canvas = await window.html2canvas(targetEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: captureWidth,
        height: captureHeight,
        windowWidth: captureWidth,
        windowHeight: captureHeight,
        scrollX: 0,
        scrollY: 0
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new PdfConstructor('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let renderedPages = 1;

      if (imgHeight <= pageHeight + 1) {
        pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, Math.min(imgHeight, pageHeight));
      } else {
        let remainingHeight = imgHeight;
        let yOffset = 0;

        pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, imgHeight);
        remainingHeight -= pageHeight;

        while (remainingHeight > 1) {
          yOffset -= pageHeight;
          pdf.addPage();
          renderedPages += 1;
          pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, imgHeight);
          remainingHeight -= pageHeight;
        }
      }

      output = {
        blob: pdf.output('blob'),
        slots: extractedSlots,
        pageCount: renderedPages
      };
    } finally {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }

    return output;
  }

  async function generatePdfBlob(sheetEl) {
    const result = await generatePdfWithSlots(sheetEl);

    return result.blob;
  }

  window.PnjLetterRenderer = {
    replaceTags: replaceTags,
    renderIntoSheet: renderIntoSheet,
    repositionOverlaySlots: repositionOverlaySlots,
    measureSheetMetrics: measureSheetMetrics,
    hasPositionedSlots: hasPositionedSlots,
    generatePdfBlob: generatePdfBlob,
    generatePdfWithSlots: generatePdfWithSlots,
    formatIndonesianDate: formatIndonesianDate
  };
}(window, document));
