// Chrona In-Page Studio Overlay (v1.4.1)
// Shadow DOM & Trusted Types safe (zero innerHTML), Dark Mode adaptive, accessible.
window.ChronaStudioUI = (function () {
  let host = null;
  let shadow = null;
  let contentRoot = null;
  let state = {};
  let onUpdate = null;
  let onResetAll = null;
  let onJumpNow = null;
  let activeTab = 'look';
  let openSection = 'cards';
  let carouselOffset = 0;
  let lastBodyScrollTop = 0;
  let shareMessage = '';
  let shareIsError = false;
  let photoMessage = '';
  let storageError = '';
  let importDraft = '';
  let toolbarBtnRef = null;
  let resizeBound = false;

  const SHAREABLE_KEYS = [
    'activePresetId','appearanceMode','accentColor','canvasTab','tintId','tintRichness',
    'gradientId','gradientAngle','customBgColor','customGridOpacity','cardCornerPreset',
    'cornerRadius','cardOpacity','frostedGlass','accentBar','crispRim','softShadow','outlined',
    'fontFamily','eventTitleSize','weekHourHeight','showWeekends','weekendTintOpacity',
    'gridLineOpacity','pastEventDimming','pastEventOpacity','currentTimeColor',
    'currentTimeThickness','currentTimeGlow','cleanView',
  ];

  const PANEL_CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .panel {
      --bg: #FFFFFF; --surface: #F8FAFC; --surface-alt: #F1F5F9;
      --border: #E2E8F0; --text: #0F172A; --muted: #64748B;
      position: fixed; top: 64px; bottom: 16px; width: 344px; max-width: calc(100vw - 24px);
      background: var(--bg); color: var(--text);
      border: 1px solid var(--border); border-radius: 18px;
      box-shadow: 0 22px 55px rgba(15, 23, 42, 0.22), 0 4px 14px rgba(15, 23, 42, 0.08);
      display: flex; flex-direction: column; overflow: hidden;
      z-index: 2147483646; transition: opacity 150ms ease, transform 150ms ease;
    }
    .panel.dark {
      --bg: #0F172A; --surface: #1E293B; --surface-alt: #1E293B;
      --border: #334155; --text: #F1F5F9; --muted: #94A3B8;
      box-shadow: 0 22px 55px rgba(0, 0, 0, 0.48), 0 4px 14px rgba(0, 0, 0, 0.32);
    }
    .panel.right { right: 16px; }
    .panel.left { left: 16px; }
    .panel.hidden { opacity: 0; pointer-events: none; transform: translateY(8px) scale(0.985); }

    .header { padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); flex-shrink: 0; }
    .brand { display: flex; align-items: center; gap: 9px; }
    .logo { width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-weight: 700; font-size: 13px; background: #0F766E; }
    .brand-name { font-size: 15px; font-weight: 700; letter-spacing: -0.02em; color: var(--text); }
    .icon-actions { display: flex; align-items: center; gap: 4px; }
    .icon-btn { width: 28px; height: 28px; border-radius: 8px; border: 0; background: transparent; color: var(--muted); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; }
    .icon-btn:hover { background: var(--surface-alt); color: var(--text); }

    .top-tabs { margin: 12px 16px 8px; padding: 3px; border-radius: 12px; background: var(--surface-alt); display: grid; grid-template-columns: 1fr 1fr; gap: 3px; flex-shrink: 0; }
    .top-tab { border: 0; background: transparent; padding: 8px 10px; border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .top-tab.active { background: var(--bg); color: var(--text); box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12); }

    .body { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 16px 14px; }
    .carousel-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 8px; }
    .kicker { font-size: 11.5px; font-weight: 600; color: var(--muted); }
    .carousel-nav { display: flex; align-items: center; gap: 6px; }
    .arrow-btn { width: 22px; height: 22px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg); color: var(--muted); cursor: pointer; font-size: 13px; line-height: 1; display: flex; align-items: center; justify-content: center; }
    .arrow-btn:hover { background: var(--surface); color: var(--text); }
    .preset-strip { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 10px; scrollbar-width: none; }
    .preset-strip::-webkit-scrollbar { display: none; }
    .preset-chip { display: inline-flex; align-items: center; gap: 7px; padding: 6px 11px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; flex-shrink: 0; }
    .preset-dot { width: 13px; height: 13px; border-radius: 999px; border: 2px solid #93C5FD; flex-shrink: 0; }

    .accordion { border: 1px solid var(--border); border-radius: 14px; margin-bottom: 10px; overflow: hidden; background: var(--bg); }
    .acc-head { width: 100%; padding: 12px 13px; border: 0; background: transparent; display: flex; align-items: center; justify-content: space-between; cursor: pointer; text-align: left; }
    .acc-title { font-size: 13.5px; font-weight: 700; color: var(--text); }
    .acc-meta { display: flex; align-items: center; gap: 7px; }
    .acc-badge { font-size: 11.5px; font-weight: 500; color: var(--muted); }
    .acc-caret { font-size: 10px; color: var(--muted); }
    .acc-body { padding: 4px 13px 13px; border-top: 1px solid var(--border); }

    .sub-tabs { margin: 8px 0 12px; padding: 3px; border-radius: 10px; background: var(--surface-alt); display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; }
    .sub-tab { border: 0; background: transparent; padding: 6px 4px; border-radius: 7px; font-size: 11.5px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .sub-tab.active { background: var(--bg); color: var(--text); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12); }

    .swatch-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
    .swatch { height: 52px; border-radius: 10px; border: 1.5px solid var(--border); padding: 6px 7px; display: flex; align-items: flex-end; cursor: pointer; text-align: left; font-size: 10.5px; font-weight: 700; color: #0F172A; }
    .swatch.dark-swatch { color: #FFFFFF; }

    .field { margin-top: 10px; }
    .field-row { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--text); margin-bottom: 6px; }
    .mono { font-variant-numeric: tabular-nums; color: var(--muted); font-size: 11.5px; font-weight: 600; }
    input[type="range"] { width: 100%; cursor: pointer; }
    .divider-row { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--muted); }
    .small-btn { padding: 5px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 11.5px; font-weight: 600; cursor: pointer; }
    .small-btn:hover { background: var(--surface); }
    .primary-btn { width: 100%; margin-top: 8px; padding: 9px 12px; border-radius: 9px; border: 0; background: #0F766E; color: #FFFFFF; font-size: 12px; font-weight: 600; cursor: pointer; }
    .primary-btn:hover { opacity: 0.92; }

    .toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; font-size: 12.5px; color: var(--text); }
    .switch { position: relative; width: 34px; height: 19px; border-radius: 999px; background: #CBD5E1; border: 0; cursor: pointer; flex-shrink: 0; transition: background 140ms; }
    .panel.dark .switch { background: #334155; }
    .switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 15px; height: 15px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(0,0,0,0.2); transition: transform 140ms; }
    .switch.on::after { transform: translateX(15px); }

    .seg-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 3px; border-radius: 9px; background: var(--surface-alt); margin: 8px 0; }
    .seg-btn { border: 0; background: transparent; padding: 6px 4px; border-radius: 6px; font-size: 11.5px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .seg-btn.active { background: var(--bg); color: var(--text); box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
    .ctrl-label { display: block; font-size: 11.5px; font-weight: 500; color: var(--muted); margin: 10px 0 6px; }
    .seg-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .choice-btn, .surface-btn { padding: 8px 4px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--bg); color: var(--text); font-size: 11.5px; font-weight: 600; cursor: pointer; text-align: center; white-space: nowrap; }
    .surface-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .font-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .font-tile { padding: 8px 4px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--bg); cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .font-aa { font-size: 15px; font-weight: 700; color: var(--text); line-height: 1.15; }
    .font-lbl { font-size: 10.5px; font-weight: 500; color: var(--muted); }
    .accent-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 8px 0; }
    .accent-swatch { width: 24px; height: 24px; border-radius: 999px; border: 2px solid var(--bg); box-shadow: 0 0 0 1px var(--border); cursor: pointer; }
    .accent-swatch.active { box-shadow: 0 0 0 2px var(--text); }
    textarea { width: 100%; padding: 7px 9px; border-radius: 8px; border: 1px solid var(--border); font-size: 10.5px; font-family: ui-monospace, monospace; color: var(--text); background: var(--surface); outline: none; resize: vertical; }
    .note { font-size: 11px; color: var(--muted); margin: 6px 0 0; line-height: 1.4; }
    .note.err { color: #DC2626; font-weight: 600; }
    .footer { padding: 10px 16px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--muted); background: var(--surface); flex-shrink: 0; }
    .kbd { display: inline-block; padding: 2px 7px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); font-family: ui-monospace, monospace; font-size: 11px; color: var(--text); }
    .link-btn { border: 0; background: transparent; color: #0F766E; font-size: 12px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
    .color-row { display: flex; align-items: center; justify-content: space-between; margin: 8px 0; font-size: 12px; color: var(--text); }
    .color-row input[type="color"] { width: 34px; height: 24px; border: 0; background: transparent; cursor: pointer; }
  `;

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (k === 'className') node.className = v;
        else if (k === 'style') Object.assign(node.style, v);
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, String(v));
      });
    }
    if (children != null) {
      (Array.isArray(children) ? children : [children]).forEach((ch) => {
        if (ch == null || ch === false) return;
        node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      });
    }
    return node;
  }

  function encodeLook(cfg) {
    const settings = {};
    SHAREABLE_KEYS.forEach((k) => { settings[k] = cfg[k]; });
    const bytes = new TextEncoder().encode(JSON.stringify({ format: 'chrona-look', schemaVersion: 2, settings }));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'CHRONA1:' + btoa(bin);
  }

  function decodeLook(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) throw new Error('Paste a Look Code starting with CHRONA1: first.');
    const json = trimmed.startsWith('CHRONA1:')
      ? new TextDecoder().decode(Uint8Array.from(atob(trimmed.slice(8).trim()), (c) => c.charCodeAt(0)))
      : trimmed;
    const parsed = JSON.parse(json);
    if (!parsed || parsed.format !== 'chrona-look' || !parsed.settings || typeof parsed.settings !== 'object') {
      throw new Error('That code is not a valid Chrona Look Code.');
    }
    const clean = {};
    SHAREABLE_KEYS.forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(parsed.settings, k)) clean[k] = parsed.settings[k];
    });
    if (Object.keys(clean).length === 0) throw new Error('That Look Code has no styling settings.');
    return clean;
  }

  function compressImageFile(file, callback) {
    if (!file.type || !file.type.startsWith('image/')) {
      photoMessage = 'Please choose a PNG, JPG, or WebP image file.';
      render();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) { photoMessage = 'Could not process this image.'; render(); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        photoMessage = '';
        callback(compressed);
      };
      img.onerror = () => { photoMessage = 'That image could not be loaded.'; render(); };
      img.src = String(reader.result || '');
    };
    reader.onerror = () => { photoMessage = 'Failed to read that file.'; render(); };
    reader.readAsDataURL(file);
  }

  function toggleRow(label, checked, onToggle) {
    return el('div', { className: 'toggle-row' }, [
      el('span', {}, label),
      el('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': String(checked),
        'aria-label': label,
        className: 'switch' + (checked ? ' on' : ''),
        style: checked ? { background: state.accentColor || '#0F766E' } : {},
        onClick: () => onToggle(!checked),
      }),
    ]);
  }

  function sliderField(label, value, min, max, step, formatFn, onChange) {
    const valSpan = el('span', { className: 'mono' }, formatFn(value));
    const input = el('input', {
      type: 'range',
      'aria-label': label,
      min: String(min), max: String(max), step: String(step), value: String(value),
      style: { accentColor: state.accentColor || '#0F766E' },
    });
    input.addEventListener('input', (e) => {
      const next = parseFloat(e.target.value);
      valSpan.textContent = formatFn(next);
      onChange(next, true);
    });
    input.addEventListener('change', (e) => {
      const next = parseFloat(e.target.value);
      valSpan.textContent = formatFn(next);
      onChange(next, false);
    });
    return el('div', { className: 'field' }, [
      el('div', { className: 'field-row' }, [el('span', {}, label), valSpan]),
      input,
    ]);
  }

  function accordion(id, title, badgeText, bodyNodes) {
    const isOpen = openSection === id;
    return el('div', { className: 'accordion' }, [
      el('button', {
        type: 'button',
        className: 'acc-head',
        'aria-expanded': String(isOpen),
        onClick: () => { openSection = isOpen ? '' : id; render(); },
      }, [
        el('span', { className: 'acc-title' }, title),
        el('span', { className: 'acc-meta' }, [
          badgeText ? el('span', { className: 'acc-badge' }, badgeText) : null,
          el('span', { className: 'acc-caret' }, isOpen ? '▲' : '▼'),
        ]),
      ]),
      isOpen ? el('div', { className: 'acc-body' }, bodyNodes) : null,
    ]);
  }

  function buildLookContent() {
    const nodes = [];
    const accent = state.accentColor || '#0F766E';
    const strip = el('div', { className: 'preset-strip' });
    window.ChronaPresets.forEach((p) => {
      const active = state.activePresetId === p.id;
      strip.appendChild(el('button', {
        type: 'button',
        className: 'preset-chip',
        'aria-pressed': String(active),
        style: active ? { borderColor: accent, boxShadow: '0 0 0 1px ' + accent } : {},
        onClick: () => onUpdate({ ...p.patch, activePresetId: p.id }),
      }, [
        el('span', { className: 'preset-dot', style: { background: p.dot, borderColor: p.ring } }),
        p.name,
      ]));
    });
    strip.scrollLeft = carouselOffset;

    nodes.push(el('div', { className: 'carousel-head' }, [
      el('span', { className: 'kicker' }, 'Starter looks'),
      el('div', { className: 'carousel-nav' }, [
        el('button', { type: 'button', className: 'arrow-btn', 'aria-label': 'Scroll presets left', onClick: () => { carouselOffset = Math.max(0, strip.scrollLeft - 140); strip.scrollLeft = carouselOffset; } }, '‹'),
        el('button', { type: 'button', className: 'arrow-btn', 'aria-label': 'Scroll presets right', onClick: () => { carouselOffset = strip.scrollLeft + 140; strip.scrollLeft = carouselOffset; } }, '›'),
      ]),
    ]));
    nodes.push(strip);

    const canvasTab = state.canvasTab || 'tints';
    const canvasBody = [
      el('div', { className: 'sub-tabs', role: 'tablist', 'aria-label': 'Canvas mode' }, [
        ['tints', 'Tints'], ['gradients', 'Gradients'], ['photos', 'Photo'], ['custom', 'Custom'],
      ].map(([id, lbl]) => el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(canvasTab === id),
        className: 'sub-tab' + (canvasTab === id ? ' active' : ''),
        onClick: () => onUpdate({ canvasTab: id }),
      }, lbl))),
    ];

    if (canvasTab === 'tints') {
      const grid = el('div', { className: 'swatch-grid' });
      window.ChronaTints.forEach((t) => {
        const active = (state.tintId || 'default') === t.id;
        grid.appendChild(el('button', {
          type: 'button', className: 'swatch',
          style: { background: t.bg, borderColor: active ? accent : '#CBD5E1', boxShadow: active ? '0 0 0 1px ' + accent : 'none' },
          onClick: () => onUpdate({ tintId: t.id, canvasTab: 'tints', appearanceMode: 'light' }),
        }, t.name));
      });
      canvasBody.push(grid);
      canvasBody.push(sliderField('Tint richness', state.tintRichness ?? 100, 15, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ tintRichness: v }, skip)));
    } else if (canvasTab === 'gradients') {
      const grid = el('div', { className: 'swatch-grid' });
      window.ChronaGradients.forEach((g) => {
        const active = (state.gradientId || 'coastal-dawn') === g.id;
        grid.appendChild(el('button', {
          type: 'button', className: 'swatch' + (g.dark ? ' dark-swatch' : ''),
          style: { background: 'linear-gradient(135deg, ' + g.stops.join(', ') + ')', borderColor: active ? accent : '#CBD5E1', boxShadow: active ? '0 0 0 1px ' + accent : 'none' },
          onClick: () => onUpdate({ gradientId: g.id, canvasTab: 'gradients', appearanceMode: g.dark ? 'dark' : 'light' }),
        }, g.name));
      });
      canvasBody.push(grid);
      canvasBody.push(sliderField('Angle', state.gradientAngle ?? 135, 0, 360, 5, (v) => v + '°', (v, skip) => onUpdate({ gradientAngle: v }, skip)));
    } else if (canvasTab === 'photos') {
      const fileInput = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', style: { display: 'none' } });
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImageFile(file, (url) => onUpdate({ canvasTab: 'photos', photoDataUrl: url }));
      });
      canvasBody.push(fileInput);
      canvasBody.push(el('button', {
        type: 'button', className: 'primary-btn', style: { background: accent },
        onClick: () => fileInput.click(),
      }, state.photoDataUrl ? 'Replace background photo' : 'Choose background photo'));
      if (photoMessage) canvasBody.push(el('p', { className: 'note err' }, photoMessage));
      if (state.photoDataUrl) {
        canvasBody.push(sliderField('Brightness', state.photoBrightness ?? 100, 50, 140, 2, (v) => v + '%', (v, skip) => onUpdate({ photoBrightness: v }, skip)));
        canvasBody.push(sliderField('Blur', state.photoBlur ?? 0, 0, 16, 1, (v) => v + 'px', (v, skip) => onUpdate({ photoBlur: v }, skip)));
        canvasBody.push(sliderField('Readability overlay', Math.round((state.photoOverlayOpacity ?? 0.25) * 100), 0, 80, 5, (v) => v + '%', (v, skip) => onUpdate({ photoOverlayOpacity: v / 100 }, skip)));
        canvasBody.push(el('button', {
          type: 'button', className: 'small-btn', style: { width: '100%', marginTop: '8px' },
          onClick: () => onUpdate({ photoDataUrl: '', canvasTab: 'tints' }),
        }, 'Remove photo'));
      }
      canvasBody.push(el('p', { className: 'note' }, 'Photos are resized locally and never leave your browser.'));
    } else {
      const colorPick = el('input', { type: 'color', value: state.customBgColor || '#EEF4F5', 'aria-label': 'Solid canvas color' });
      colorPick.addEventListener('input', (e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value }, true));
      colorPick.addEventListener('change', (e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value }, false));
      canvasBody.push(el('div', { className: 'color-row' }, [el('span', {}, 'Solid canvas color'), colorPick]));
      canvasBody.push(sliderField('Grid opacity', Math.round((state.customGridOpacity ?? 0.72) * 100), 25, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ customGridOpacity: v / 100 }, skip)));
    }

    canvasBody.push(el('div', { className: 'divider-row' }, [
      el('span', {}, 'Background & readability'),
      el('button', {
        type: 'button', className: 'small-btn',
        onClick: () => onUpdate({ canvasTab: 'tints', tintId: 'default', tintRichness: 100, photoDataUrl: '', photoBlur: 0, photoBrightness: 100, photoOverlayOpacity: 0.25 }),
      }, 'Reset'),
    ]));

    const activeTintName = (window.ChronaTints.find((t) => t.id === state.tintId) || {}).name || 'Clean White';
    nodes.push(accordion('canvas', 'Calendar canvas', canvasTab === 'tints' ? activeTintName : canvasTab === 'photos' ? 'Photo' : canvasTab.charAt(0).toUpperCase() + canvasTab.slice(1), canvasBody));

    const curRadius = typeof state.cornerRadius === 'number' ? state.cornerRadius : 8;
    const activeCorner = curRadius <= 3 ? 'sharp' : curRadius <= 5 ? 'default' : curRadius >= 13 ? 'pill' : 'soft';
    const cornerLabel = activeCorner.charAt(0).toUpperCase() + activeCorner.slice(1);
    const activeChoiceStyle = (act) => (act ? { borderColor: accent, background: chronaRgba(accent, 0.14), color: accent } : {});

    const activeSurface = state.frostedGlass ? 'glass' : state.accentBar ? 'accent' : state.crispRim ? 'rim' : 'solid';
    const fontKey = state.fontFamily || 'default';

    nodes.push(accordion('cards', 'Cards & fonts', cornerLabel, [
      el('span', { className: 'ctrl-label' }, 'Event corners'),
      el('div', { className: 'seg-4' }, [['sharp','Sharp',2],['default','Default',5],['soft','Soft',8],['pill','Pill',16]].map(([id,lbl,rad]) =>
        el('button', { type: 'button', className: 'choice-btn', style: activeChoiceStyle(activeCorner === id), onClick: () => onUpdate({ cardCornerPreset: id, cornerRadius: rad }) }, lbl)
      )),
      el('span', { className: 'ctrl-label' }, 'Card surface'),
      el('div', { className: 'surface-grid' }, [
        ['solid', 'Solid', { frostedGlass: false, accentBar: false, crispRim: false, softShadow: false, outlined: false, cardOpacity: 0.96 }],
        ['accent', 'Accent bar', { accentBar: true, frostedGlass: false, crispRim: false, cardOpacity: 0.96 }],
        ['rim', 'Crisp rim', { crispRim: true, frostedGlass: false, accentBar: false, cardOpacity: 0.96 }],
        ['glass', 'Frosted glass', { frostedGlass: true, crispRim: false, accentBar: false, cardOpacity: 0.88 }],
      ].map(([id, lbl, patch]) => el('button', { type: 'button', className: 'surface-btn', style: activeChoiceStyle(activeSurface === id), onClick: () => onUpdate(patch) }, lbl))),
      el('span', { className: 'ctrl-label' }, 'Calendar font'),
      el('div', { className: 'font-grid' }, [['default','Default'],['sans','Sans'],['rounded','Rounded'],['editorial','Editorial'],['mono','Mono']].map(([key,lbl]) =>
        el('button', { type: 'button', className: 'font-tile', style: fontKey === key ? { borderColor: accent, background: chronaRgba(accent, 0.14) } : {}, onClick: () => onUpdate({ fontFamily: key }) }, [
          el('span', { className: 'font-aa', style: { fontFamily: window.ChronaFonts[key] || window.ChronaFonts.default } }, 'Aa'),
          el('span', { className: 'font-lbl', style: fontKey === key ? { color: accent } : {} }, lbl),
        ])
      )),
      sliderField('Corner radius', curRadius, 0, 20, 1, (v) => v + 'px', (v, skip) => onUpdate({ cornerRadius: v }, skip)),
      sliderField('Card opacity', Math.round((state.cardOpacity ?? 0.92) * 100), 45, 100, 1, (v) => v + '%', (v, skip) => onUpdate({ cardOpacity: v / 100 }, skip)),
      toggleRow('Soft shadow', Boolean(state.softShadow), (v) => onUpdate({ softShadow: v })),
      toggleRow('Outlined style', Boolean(state.outlined), (v) => onUpdate({ outlined: v })),
      sliderField('Event title size', state.eventTitleSize ?? 12, 10, 16, 0.5, (v) => v + 'px', (v, skip) => onUpdate({ eventTitleSize: v }, skip)),
    ]));

    const accentRow = el('div', { className: 'accent-row' });
    ['#0F766E', '#2563EB', '#6D4AFF', '#8C6239', '#3F6E51', '#B84A69', '#D97706', '#18181B'].forEach((hex) => {
      accentRow.appendChild(el('button', {
        type: 'button', 'aria-label': 'Accent ' + hex,
        className: 'accent-swatch' + ((state.accentColor || '').toUpperCase() === hex ? ' active' : ''),
        style: { background: hex },
        onClick: () => onUpdate({ accentColor: hex }),
      }));
    });
    const customAccent = el('input', { type: 'color', value: state.accentColor || '#0F766E', 'aria-label': 'Custom accent color' });
    customAccent.addEventListener('input', (e) => onUpdate({ accentColor: e.target.value }, true));
    customAccent.addEventListener('change', (e) => onUpdate({ accentColor: e.target.value }, false));

    nodes.push(accordion('theme', 'Theme & accents', state.appearanceMode === 'dark' ? 'Dark' : state.appearanceMode === 'system' ? 'System' : 'Light', [
      el('p', { className: 'note' }, 'Styles Studio, toolbar button & Google Calendar together.'),
      el('div', { className: 'seg-3' }, [['light','Light'],['dark','Dark'],['system','System']].map(([mode, lbl]) =>
        el('button', { type: 'button', className: 'seg-btn' + ((state.appearanceMode || 'light') === mode ? ' active' : ''), onClick: () => onUpdate({ appearanceMode: mode }) }, lbl)
      )),
      accentRow,
      el('div', { className: 'color-row' }, [el('span', {}, 'Custom accent'), customAccent]),
    ]));

    const code = encodeLook(state);
    const codeBox = el('textarea', { rows: '3', readonly: 'true', 'aria-label': 'Current Look Code' });
    codeBox.value = code;
    const importBox = el('textarea', { rows: '2', placeholder: 'Paste CHRONA1:... code here', 'aria-label': 'Import Look Code' });
    importBox.value = importDraft;
    importBox.addEventListener('input', (e) => { importDraft = e.target.value; });

    nodes.push(accordion('share', 'Share or import Look', 'Code', [
      codeBox,
      el('button', {
        type: 'button', className: 'primary-btn', style: { background: accent },
        onClick: async () => {
          try { await navigator.clipboard.writeText(code); shareMessage = 'Look Code copied to clipboard.'; shareIsError = false; }
          catch { shareMessage = 'Select and copy the code above.'; shareIsError = true; }
          render();
        },
      }, 'Copy Look Code'),
      el('div', { className: 'field' }, [importBox]),
      el('button', {
        type: 'button', className: 'small-btn', style: { width: '100%', marginTop: '6px' },
        onClick: () => {
          try {
            const imported = decodeLook(importDraft);
            shareMessage = 'Applied full imported Look.';
            shareIsError = false;
            importDraft = '';
            onUpdate(imported);
          } catch (err) {
            shareMessage = err && err.message ? err.message : 'Invalid Look Code.';
            shareIsError = true;
            render();
          }
        },
      }, 'Apply Look Code'),
      shareMessage ? el('p', { className: 'note' + (shareIsError ? ' err' : '') }, shareMessage) : null,
    ]));

    return nodes;
  }

  function buildLayoutContent() {
    const accent = state.accentColor || '#0F766E';
    const lineColorPick = el('input', { type: 'color', value: state.currentTimeColor || '#DC2626', 'aria-label': 'Current-time line color' });
    lineColorPick.addEventListener('input', (e) => onUpdate({ currentTimeColor: e.target.value }, true));
    lineColorPick.addEventListener('change', (e) => onUpdate({ currentTimeColor: e.target.value }, false));

    return [
      accordion('hours', 'Hour spacing', (state.weekHourHeight || 56) + 'px', [
        el('div', { className: 'seg-3' }, [['Compact', 42], ['Normal', 56], ['Tall', 78]].map(([lbl, px]) =>
          el('button', { type: 'button', className: 'seg-btn' + (state.weekHourHeight === px ? ' active' : ''), onClick: () => onUpdate({ weekHourHeight: px }) }, lbl)
        )),
        sliderField('Hour height', state.weekHourHeight || 56, 36, 120, 2, (v) => v + 'px', (v, skip) => onUpdate({ weekHourHeight: v }, skip)),
        toggleRow('Alt + wheel zoom', state.mouseWheelZoom !== false, (v) => onUpdate({ mouseWheelZoom: v })),
      ]),
      accordion('grid', 'Weekends & time line', state.showWeekends === false ? 'Hidden' : 'Visible', [
        toggleRow('Show weekends', state.showWeekends !== false, (v) => onUpdate({ showWeekends: v })),
        sliderField('Weekend tint', Math.round((state.weekendTintOpacity ?? 0.06) * 100), 0, 25, 1, (v) => v + '%', (v, skip) => onUpdate({ weekendTintOpacity: v / 100 }, skip)),
        sliderField('Grid lines', Math.round((state.gridLineOpacity ?? 0.6) * 100), 20, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ gridLineOpacity: v / 100 }, skip)),
        toggleRow('Dim past events', Boolean(state.pastEventDimming), (v) => onUpdate({ pastEventDimming: v })),
        state.pastEventDimming ? sliderField('Past opacity', Math.round((state.pastEventOpacity ?? 0.56) * 100), 25, 90, 1, (v) => v + '%', (v, skip) => onUpdate({ pastEventOpacity: v / 100 }, skip)) : null,
        el('div', { className: 'color-row' }, [el('span', {}, 'Current-time line color'), lineColorPick]),
        sliderField('Line thickness', state.currentTimeThickness ?? 2, 1, 5, 1, (v) => v + 'px', (v, skip) => onUpdate({ currentTimeThickness: v }, skip)),
        toggleRow('Time-line glow', Boolean(state.currentTimeGlow), (v) => onUpdate({ currentTimeGlow: v })),
      ]),
      accordion('focus', 'Focus & navigation', state.cleanView ? 'Clean' : 'Full', [
        toggleRow('Enable Chrona styling', state.enabled !== false, (v) => onUpdate({ enabled: v })),
        toggleRow('Clean View (Alt+Z)', Boolean(state.cleanView), (v) => onUpdate({ cleanView: v })),
        el('button', { type: 'button', className: 'primary-btn', style: { background: accent }, onClick: () => onJumpNow && onJumpNow() }, 'Jump to Today (Alt+N)'),
        el('p', { className: 'note' }, 'Local-first privacy: Chrona never reads or sends your calendar event data.'),
      ]),
    ];
  }

  function findViewSwitcherRect() {
    const header = document.querySelector('header[role="banner"]') || document.querySelector('[role="banner"]') || document.querySelector('header');
    if (!header) return null;
    const candidates = Array.from(header.querySelectorAll('button, [role="button"]'));
    for (let i = 0; i < candidates.length; i++) {
      const b = candidates[i];
      const t = (b.textContent || '').trim().toLowerCase();
      const a = (b.getAttribute('aria-label') || '').trim().toLowerCase();
      const isView = /^(week|day|month|schedule|year|4 days)\b/.test(t) || /^(week|day|month|schedule|year|4 days)\b/.test(a);
      if (!isView || !b.getBoundingClientRect) continue;
      const rect = b.getBoundingClientRect();
      if (rect && rect.width > 30 && rect.height > 20 && rect.top < 110) return rect;
    }
    return null;
  }

  function applyToolbarPosition(btn) {
    if (!btn) return;
    const isDark = window.ChronaStyleManager && window.ChronaStyleManager.isDark(state);
    const accent = state.accentColor || '#0F766E';
    const isOpen = Boolean(state.panelOpen);
    const rect = findViewSwitcherRect();
    const btnHeight = 36;
    const estWidth = 104;
    const safeLeft = rect ? Math.max(12, Math.min(window.innerWidth - estWidth - 12, Math.round(rect.left - estWidth - 14))) : null;

    Object.assign(btn.style, {
      position: 'fixed',
      top: rect ? Math.max(8, Math.round(rect.top + (rect.height - btnHeight) / 2)) + 'px' : '14px',
      left: safeLeft !== null ? safeLeft + 'px' : 'auto',
      right: safeLeft === null ? '16px' : 'auto',
      zIndex: '2147483647',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '7px',
      height: btnHeight + 'px',
      padding: '0 12px',
      borderRadius: '999px',
      border: isOpen ? '1.5px solid ' + accent : isDark ? '1px solid rgba(148,163,184,0.3)' : '1px solid rgba(15,23,42,0.16)',
      background: isDark ? 'rgba(15,23,42,0.94)' : 'rgba(255,255,255,0.96)',
      color: isDark ? '#F1F5F9' : '#0F172A',
      fontSize: '13px',
      fontWeight: '600',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      cursor: 'pointer',
      boxShadow: isOpen ? '0 0 0 2px ' + chronaRgba(accent, 0.22) : '0 1px 4px rgba(15,23,42,0.1)',
      whiteSpace: 'nowrap',
    });
  }

  function ensureToolbarButton() {
    if (toolbarBtnRef) applyToolbarPosition(toolbarBtnRef);
    if (!resizeBound && typeof window !== 'undefined' && window.addEventListener) {
      resizeBound = true;
      window.addEventListener('resize', () => { if (toolbarBtnRef) applyToolbarPosition(toolbarBtnRef); });
    }
    return true;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function render() {
    if (!contentRoot) return;
    // Preserve exact scroll position across re-renders so toggling controls near the bottom NEVER jumps to the top
    const prevBody = contentRoot.querySelector('.body');
    if (prevBody) lastBodyScrollTop = prevBody.scrollTop;
    const prevStrip = contentRoot.querySelector('.preset-strip');
    if (prevStrip) carouselOffset = prevStrip.scrollLeft;

    clearNode(contentRoot);

    const isDark = window.ChronaStyleManager && window.ChronaStyleManager.isDark(state);
    const accent = state.accentColor || '#0F766E';
    const dock = state.panelDock === 'left' ? 'left' : 'right';
    const isOpen = Boolean(state.panelOpen);

    const btn = el('button', {
      type: 'button',
      id: 'chrona-shadow-toolbar-btn',
      title: 'Chrona — Toggle Studio (Alt+S)',
      'aria-expanded': String(isOpen),
      onClick: () => onUpdate && onUpdate({ panelOpen: !state.panelOpen }),
    }, [
      el('span', { style: { width: '20px', height: '20px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: accent, color: '#FFFFFF', fontSize: '11px', fontWeight: '700' } }, 'C'),
      el('span', {}, 'Chrona'),
    ]);
    toolbarBtnRef = btn;
    applyToolbarPosition(btn);
    contentRoot.appendChild(btn);

    const bodyNodes = activeTab === 'look' ? buildLookContent() : buildLayoutContent();
    if (storageError) {
      bodyNodes.unshift(el('p', { className: 'note err', role: 'alert', style: { marginBottom: '8px' } }, storageError));
    }
    const bodyEl = el('div', { className: 'body' }, bodyNodes);
    bodyEl.addEventListener('scroll', () => { lastBodyScrollTop = bodyEl.scrollTop; });

    const panel = el('div', { className: 'panel ' + dock + (isDark ? ' dark' : '') + (isOpen ? '' : ' hidden'), role: 'dialog', 'aria-label': 'Chrona Studio' }, [
      el('div', { className: 'header' }, [
        el('div', { className: 'brand' }, [
          el('div', { className: 'logo', style: { background: accent } }, 'C'),
          el('span', { className: 'brand-name' }, 'Chrona'),
        ]),
        el('div', { className: 'icon-actions' }, [
          el('button', { type: 'button', className: 'icon-btn', 'aria-label': dock === 'right' ? 'Dock panel left' : 'Dock panel right', title: dock === 'right' ? 'Dock left' : 'Dock right', onClick: () => onUpdate({ panelDock: dock === 'right' ? 'left' : 'right' }) }, '◫'),
          el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close Chrona Studio', title: 'Close (Alt+S)', onClick: () => onUpdate({ panelOpen: false }) }, '×'),
        ]),
      ]),
      el('div', { className: 'top-tabs', role: 'tablist' }, [
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(activeTab === 'look'), className: 'top-tab' + (activeTab === 'look' ? ' active' : ''), onClick: () => { activeTab = 'look'; openSection = 'cards'; lastBodyScrollTop = 0; render(); } }, 'Look'),
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(activeTab === 'layout'), className: 'top-tab' + (activeTab === 'layout' ? ' active' : ''), onClick: () => { activeTab = 'layout'; openSection = 'hours'; lastBodyScrollTop = 0; render(); } }, 'Layout'),
      ]),
      bodyEl,
      el('div', { className: 'footer' }, [
        el('span', {}, ['Toggle: ', el('span', { className: 'kbd' }, 'Alt+S')]),
        el('button', { type: 'button', className: 'link-btn', style: { color: accent }, onClick: () => onResetAll && onResetAll() }, 'Reset all'),
      ]),
    ]);
    contentRoot.appendChild(panel);
    bodyEl.scrollTop = lastBodyScrollTop;
  }

  return {
    mount(initialState, handlers) {
      const existingHost = document.getElementById('chrona-studio-host');
      if (existingHost && existingHost.parentElement) existingHost.parentElement.removeChild(existingHost);
      state = { ...initialState };
      onUpdate = handlers.onUpdate;
      onResetAll = handlers.onResetAll;
      onJumpNow = handlers.onJumpNow;

      host = document.createElement('div');
      host.id = 'chrona-studio-host';
      host.setAttribute('data-chrona-version', '1.4.1');
      shadow = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = PANEL_CSS;
      contentRoot = document.createElement('div');
      shadow.appendChild(style);
      shadow.appendChild(contentRoot);
      document.body.appendChild(host);
      render();
    },
    update(nextState, skipRender) {
      state = { ...nextState };
      if (skipRender) {
        ensureToolbarButton();
        return;
      }
      render();
    },
    setStorageError(msg) {
      storageError = msg || '';
      render();
    },
    ensureToolbarButton,
  };
})();
