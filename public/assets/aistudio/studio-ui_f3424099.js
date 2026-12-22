// Chrona In-Page Studio Overlay — Shadow DOM & Trusted Types safe (zero innerHTML)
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
  let shareMessage = '';
  let importDraft = '';
  let inlineToolbarMounted = false;

  const PANEL_CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .panel {
      position: fixed;
      top: 64px;
      bottom: 16px;
      width: 344px;
      background: #FFFFFF;
      color: #0F172A;
      border: 1px solid rgba(15, 23, 42, 0.14);
      border-radius: 18px;
      box-shadow: 0 22px 55px rgba(15, 23, 42, 0.22), 0 4px 14px rgba(15, 23, 42, 0.08);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 2147483646;
      transition: opacity 150ms ease, transform 150ms ease;
    }
    .panel.right { right: 16px; }
    .panel.left { left: 16px; }
    .panel.hidden { opacity: 0; pointer-events: none; transform: translateY(8px) scale(0.985); }

    .header {
      padding: 13px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #EEF2F6;
      flex-shrink: 0;
    }
    .brand { display: flex; align-items: center; gap: 9px; }
    .logo {
      width: 26px; height: 26px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 700; font-size: 13px;
      background: #0F766E;
    }
    .brand-name { font-size: 15px; font-weight: 700; letter-spacing: -0.02em; color: #0F172A; }
    .icon-actions { display: flex; align-items: center; gap: 4px; }
    .icon-btn {
      width: 28px; height: 28px; border-radius: 8px; border: 0;
      background: transparent; color: #475569; cursor: pointer;
      display: flex; align-items: center; justify-content: center; font-size: 16px;
    }
    .icon-btn:hover { background: #F1F5F9; color: #0F172A; }

    .top-tabs {
      margin: 12px 16px 8px;
      padding: 3px;
      border-radius: 12px;
      background: #F1F5F9;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px;
      flex-shrink: 0;
    }
    .top-tab {
      border: 0; background: transparent; padding: 8px 10px;
      border-radius: 9px; font-size: 13px; font-weight: 600;
      color: #475569; cursor: pointer;
    }
    .top-tab.active {
      background: #FFFFFF; color: #0F172A;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
    }

    .body {
      flex: 1; min-height: 0; overflow-y: auto; padding: 8px 16px 14px;
    }
    .body::-webkit-scrollbar { width: 5px; }
    .body::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 999px; }

    .carousel-head {
      display: flex; align-items: center; justify-content: space-between;
      margin: 4px 0 8px;
    }
    .kicker {
      font-size: 11px; font-weight: 700; letter-spacing: 0.05em;
      color: #64748B; text-transform: uppercase;
    }
    .carousel-nav { display: flex; align-items: center; gap: 6px; }
    .arrow-btn {
      width: 22px; height: 22px; border-radius: 999px;
      border: 1px solid #E2E8F0; background: #FFF; color: #475569;
      cursor: pointer; font-size: 13px; line-height: 1;
      display: flex; align-items: center; justify-content: center;
    }
    .arrow-btn:hover { background: #F8FAFC; color: #0F172A; }
    .preset-strip {
      display: flex; gap: 7px; overflow-x: auto; padding-bottom: 10px;
      scrollbar-width: none;
    }
    .preset-strip::-webkit-scrollbar { display: none; }
    .preset-chip {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 6px 11px; border-radius: 999px;
      border: 1px solid #E2E8F0; background: #FFFFFF;
      color: #0F172A; font-size: 12px; font-weight: 600;
      cursor: pointer; white-space: nowrap; flex-shrink: 0;
    }
    .preset-chip.active { border-color: #2563EB; box-shadow: 0 0 0 1px #2563EB; }
    .preset-dot {
      width: 14px; height: 14px; border-radius: 999px;
      border: 2px solid #93C5FD; flex-shrink: 0;
    }

    .accordion {
      border: 1px solid #E2E8F0; border-radius: 14px;
      margin-bottom: 10px; overflow: hidden; background: #FFFFFF;
    }
    .acc-head {
      width: 100%; padding: 12px 13px; border: 0; background: #FFFFFF;
      display: flex; align-items: center; justify-content: space-between;
      cursor: pointer; text-align: left;
    }
    .acc-title { font-size: 13.5px; font-weight: 700; color: #0F172A; }
    .acc-meta { display: flex; align-items: center; gap: 7px; }
    .acc-badge {
      padding: 2px 8px; border-radius: 999px;
      border: 1px solid #E2E8F0; font-size: 11px; font-weight: 600;
      color: #334155; background: #F8FAFC;
    }
    .acc-caret { font-size: 11px; color: #64748B; }
    .acc-body { padding: 2px 13px 13px; border-top: 1px solid #F1F5F9; }

    .sub-tabs {
      margin: 10px 0 12px; padding: 3px; border-radius: 10px;
      background: #F1F5F9; display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px;
    }
    .sub-tab {
      border: 0; background: transparent; padding: 6px 4px;
      border-radius: 7px; font-size: 11.5px; font-weight: 600;
      color: #475569; cursor: pointer;
    }
    .sub-tab.active {
      background: #FFFFFF; color: #0F172A;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
    }

    .swatch-grid {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px;
    }
    .swatch {
      height: 54px; border-radius: 10px; border: 1.5px solid #E2E8F0;
      padding: 6px 7px; display: flex; align-items: flex-end;
      cursor: pointer; text-align: left; font-size: 10.5px; font-weight: 700;
      color: #0F172A;
    }
    .swatch.dark-swatch { color: #FFFFFF; }
    .swatch.active { border: 2px solid #2563EB; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.14); }

    .field { margin-top: 10px; }
    .field-row {
      display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: #334155; margin-bottom: 6px;
    }
    .mono { font-variant-numeric: tabular-nums; color: #64748B; font-size: 11.5px; font-weight: 600; }
    input[type="range"] { width: 100%; cursor: pointer; }

    .divider-row {
      margin-top: 12px; padding-top: 10px; border-top: 1px solid #F1F5F9;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: #475569;
    }
    .small-btn {
      padding: 5px 10px; border-radius: 8px; border: 1px solid #E2E8F0;
      background: #FFFFFF; color: #334155; font-size: 11.5px; font-weight: 600;
      cursor: pointer;
    }
    .small-btn:hover { background: #F8FAFC; }
    .primary-btn {
      width: 100%; margin-top: 8px; padding: 8px 12px; border-radius: 9px;
      border: 0; background: #2563EB; color: #FFFFFF;
      font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .primary-btn:hover { opacity: 0.92; }

    .toggle-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 7px 0; font-size: 12.5px; color: #1E293B;
    }
    .switch {
      position: relative; width: 34px; height: 19px; border-radius: 999px;
      background: #CBD5E1; border: 0; cursor: pointer; transition: background 140ms;
      flex-shrink: 0;
    }
    .switch.on { background: #2563EB; }
    .switch::after {
      content: ""; position: absolute; top: 2px; left: 2px;
      width: 15px; height: 15px; border-radius: 999px; background: #FFFFFF;
      box-shadow: 0 1px 2px rgba(0,0,0,0.2); transition: transform 140ms;
    }
    .switch.on::after { transform: translateX(15px); }

    .seg-3 {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
      padding: 3px; border-radius: 9px; background: #F1F5F9; margin: 8px 0;
    }
    .seg-btn {
      border: 0; background: transparent; padding: 6px 4px;
      border-radius: 6px; font-size: 11.5px; font-weight: 600;
      color: #475569; cursor: pointer;
    }
    .seg-btn.active { background: #FFFFFF; color: #0F172A; box-shadow: 0 1px 2px rgba(0,0,0,0.08); }

    .ctrl-label {
      display: block; font-size: 11.5px; font-weight: 500; color: #64748B;
      margin: 10px 0 6px;
    }
    .seg-4 {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
    }
    .choice-btn {
      padding: 8px 4px; border-radius: 10px;
      border: 1.5px solid #E2E8F0; background: #FFFFFF;
      color: #0F172A; font-size: 11.5px; font-weight: 600;
      cursor: pointer; text-align: center; white-space: nowrap;
      transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
    }
    .choice-btn:hover { background: #F8FAFC; }
    .surface-grid {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px;
    }
    .surface-btn {
      padding: 9px 10px; border-radius: 10px;
      border: 1.5px solid #E2E8F0; background: #FFFFFF;
      color: #0F172A; font-size: 12px; font-weight: 600;
      cursor: pointer; text-align: center; white-space: nowrap;
      transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
    }
    .surface-btn:hover { background: #F8FAFC; }
    .font-grid {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
    }
    .font-tile {
      padding: 8px 4px; border-radius: 10px;
      border: 1.5px solid #E2E8F0; background: #FFFFFF;
      cursor: pointer; display: flex; flex-direction: column;
      align-items: center; gap: 2px;
      transition: border-color 120ms ease, background 120ms ease;
    }
    .font-tile:hover { background: #F8FAFC; }
    .font-aa { font-size: 15px; font-weight: 700; color: #0F172A; line-height: 1.15; }
    .font-lbl { font-size: 10.5px; font-weight: 500; color: #64748B; }
    .acc-subtitle {
      font-size: 11.5px; color: #64748B; margin: 10px 0 4px; line-height: 1.35;
    }
    .accent-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 8px 0; }
    .accent-swatch {
      width: 22px; height: 22px; border-radius: 999px;
      border: 2px solid #FFFFFF; box-shadow: 0 0 0 1px #CBD5E1; cursor: pointer;
    }
    .accent-swatch.active { box-shadow: 0 0 0 2px #0F172A; }

    select, input[type="text"], textarea {
      width: 100%; padding: 7px 9px; border-radius: 8px;
      border: 1px solid #E2E8F0; font-size: 12px; color: #0F172A;
      background: #FFFFFF; outline: none;
    }
    textarea { font-family: ui-monospace, monospace; font-size: 10.5px; resize: vertical; }
    .note { font-size: 11px; color: #64748B; margin: 6px 0 0; line-height: 1.4; }

    .footer {
      padding: 10px 16px; border-top: 1px solid #EEF2F6;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: #475569; background: #FAFAFA; flex-shrink: 0;
    }
    .kbd {
      display: inline-block; padding: 2px 7px; border-radius: 6px;
      border: 1px solid #CBD5E1; background: #FFFFFF;
      font-family: ui-monospace, monospace; font-size: 11px; color: #334155;
    }
    .link-btn {
      border: 0; background: transparent; color: #2563EB;
      font-size: 12px; font-weight: 600; cursor: pointer; padding: 2px 4px;
    }
    .link-btn:hover { text-decoration: underline; }

    .quick-dot {
      position: fixed; right: 20px; bottom: 20px;
      width: 44px; height: 44px; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.28);
      background: #0F766E; color: #FFFFFF;
      font-weight: 700; font-size: 15px; cursor: pointer;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.28);
      z-index: 2147483645;
      display: flex; align-items: center; justify-content: center;
    }
    .quick-dot.hidden { display: none; }
    .color-row { display: flex; align-items: center; justify-content: space-between; margin: 8px 0; font-size: 12px; }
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
    const payload = {
      format: 'chrona-look',
      schemaVersion: 1,
      settings: {
        activePresetId: cfg.activePresetId,
        appearanceMode: cfg.appearanceMode,
        accentColor: cfg.accentColor,
        canvasTab: cfg.canvasTab,
        tintId: cfg.tintId,
        tintRichness: cfg.tintRichness,
        gradientId: cfg.gradientId,
        gradientAngle: cfg.gradientAngle,
        cornerRadius: cfg.cornerRadius,
        cardOpacity: cfg.cardOpacity,
        frostedGlass: cfg.frostedGlass,
        accentBar: cfg.accentBar,
        weekHourHeight: cfg.weekHourHeight,
        showWeekends: cfg.showWeekends,
      },
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'CHRONA1:' + btoa(bin);
  }

  function decodeLook(raw) {
    const trimmed = String(raw || '').trim();
    const json = trimmed.startsWith('CHRONA1:')
      ? new TextDecoder().decode(Uint8Array.from(atob(trimmed.slice(8)), (c) => c.charCodeAt(0)))
      : trimmed;
    const parsed = JSON.parse(json);
    if (!parsed || parsed.format !== 'chrona-look' || !parsed.settings) {
      throw new Error('Invalid Look Code');
    }
    return parsed.settings;
  }

  function toggleRow(label, checked, onToggle) {
    return el('div', { className: 'toggle-row' }, [
      el('span', {}, label),
      el('button', {
        type: 'button',
        className: 'switch' + (checked ? ' on' : ''),
        style: checked ? { background: state.accentColor || '#2563EB' } : {},
        onClick: () => onToggle(!checked),
      }),
    ]);
  }

  // Smooth slider: updates live styles with skipRender=true so dragging NEVER loses focus or flickers!
  function sliderField(label, value, min, max, step, formatFn, onChange) {
    const valSpan = el('span', { className: 'mono' }, formatFn(value));
    const input = el('input', {
      type: 'range',
      min: String(min),
      max: String(max),
      step: String(step),
      value: String(value),
      style: { accentColor: state.accentColor || '#2563EB' },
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
        onClick: () => {
          openSection = isOpen ? '' : id;
          render();
        },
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

    const strip = el('div', { className: 'preset-strip' });
    window.ChronaPresets.forEach((p) => {
      const active = state.activePresetId === p.id;
      strip.appendChild(el('button', {
        type: 'button',
        className: 'preset-chip' + (active ? ' active' : ''),
        style: active ? { borderColor: state.accentColor, boxShadow: '0 0 0 1px ' + state.accentColor } : {},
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
        el('button', {
          type: 'button',
          className: 'arrow-btn',
          title: 'Previous presets',
          onClick: () => { carouselOffset = Math.max(0, strip.scrollLeft - 140); strip.scrollLeft = carouselOffset; },
        }, '‹'),
        el('button', {
          type: 'button',
          className: 'arrow-btn',
          title: 'Next presets',
          onClick: () => { carouselOffset = strip.scrollLeft + 140; strip.scrollLeft = carouselOffset; },
        }, '›'),
      ]),
    ]));
    nodes.push(strip);

    const canvasTab = state.canvasTab || 'tints';
    const canvasBody = [
      el('div', { className: 'sub-tabs' }, [
        ['tints', 'Tints'],
        ['gradients', 'Gradients'],
        ['photos', 'Photos'],
        ['custom', 'Custom'],
      ].map(([id, lbl]) => el('button', {
        type: 'button',
        className: 'sub-tab' + (canvasTab === id ? ' active' : ''),
        onClick: () => onUpdate({ canvasTab: id }),
      }, lbl))),
    ];

    if (canvasTab === 'tints') {
      const grid = el('div', { className: 'swatch-grid' });
      window.ChronaTints.forEach((t) => {
        const active = (state.tintId || 'default') === t.id;
        grid.appendChild(el('button', {
          type: 'button',
          className: 'swatch' + (active ? ' active' : ''),
          style: { background: t.bg, borderColor: active ? state.accentColor : '#E2E8F0' },
          onClick: () => onUpdate({ tintId: t.id, canvasTab: 'tints', appearanceMode: 'light' }),
        }, t.name));
      });
      canvasBody.push(grid);
      canvasBody.push(sliderField(
        'Tint richness',
        state.tintRichness ?? 100,
        15, 100, 5,
        (v) => (v >= 100 ? 'Default' : v + '%'),
        (v, skip) => onUpdate({ tintRichness: v }, skip)
      ));
    } else if (canvasTab === 'gradients') {
      const grid = el('div', { className: 'swatch-grid' });
      window.ChronaGradients.forEach((g) => {
        const active = (state.gradientId || 'soft-aurora') === g.id;
        grid.appendChild(el('button', {
          type: 'button',
          className: 'swatch' + (g.dark ? ' dark-swatch' : '') + (active ? ' active' : ''),
          style: {
            background: 'linear-gradient(135deg, ' + g.stops.join(', ') + ')',
            borderColor: active ? state.accentColor : '#E2E8F0',
          },
          onClick: () => onUpdate({ gradientId: g.id, canvasTab: 'gradients', appearanceMode: g.dark ? 'dark' : 'light' }),
        }, g.name));
      });
      canvasBody.push(grid);
      canvasBody.push(sliderField(
        'Angle',
        state.gradientAngle ?? 135,
        0, 360, 5,
        (v) => v + '°',
        (v, skip) => onUpdate({ gradientAngle: v }, skip)
      ));
    } else if (canvasTab === 'photos') {
      const fileInput = el('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            onUpdate({ canvasTab: 'photos', photoDataUrl: reader.result });
          }
        };
        reader.readAsDataURL(file);
      });
      canvasBody.push(fileInput);
      canvasBody.push(el('button', {
        type: 'button',
        className: 'primary-btn',
        style: { background: state.accentColor },
        onClick: () => fileInput.click(),
      }, state.photoDataUrl ? 'Replace local background photo' : 'Upload local background photo'));
      if (state.photoDataUrl) {
        canvasBody.push(sliderField('Brightness', state.photoBrightness ?? 100, 50, 140, 2, (v) => v + '%', (v, skip) => onUpdate({ photoBrightness: v }, skip)));
        canvasBody.push(sliderField('Blur', state.photoBlur ?? 0, 0, 16, 1, (v) => v + 'px', (v, skip) => onUpdate({ photoBlur: v }, skip)));
        canvasBody.push(sliderField('Readability overlay', Math.round((state.photoOverlayOpacity ?? 0.25) * 100), 0, 80, 5, (v) => v + '%', (v, skip) => onUpdate({ photoOverlayOpacity: v / 100 }, skip)));
        canvasBody.push(el('button', {
          type: 'button',
          className: 'small-btn',
          style: { width: '100%', marginTop: '8px' },
          onClick: () => onUpdate({ photoDataUrl: '', canvasTab: 'tints' }),
        }, 'Remove photo'));
      }
      canvasBody.push(el('p', { className: 'note' }, 'Photos stay stored locally in your browser. Nothing is uploaded anywhere.'));
    } else {
      const colorPick = el('input', { type: 'color', value: state.customBgColor || '#EEF4FA' });
      colorPick.addEventListener('input', (e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value }, true));
      colorPick.addEventListener('change', (e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value }, false));
      canvasBody.push(el('div', { className: 'color-row' }, [el('span', {}, 'Solid canvas color'), colorPick]));
      canvasBody.push(sliderField('Grid opacity', Math.round((state.customGridOpacity ?? 0.78) * 100), 25, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ customGridOpacity: v / 100 }, skip)));
    }

    canvasBody.push(el('div', { className: 'divider-row' }, [
      el('span', {}, 'Background & readability'),
      el('button', {
        type: 'button',
        className: 'small-btn',
        onClick: () => onUpdate({
          canvasTab: 'tints',
          tintId: 'default',
          tintRichness: 100,
          photoDataUrl: '',
          photoBlur: 0,
          photoBrightness: 100,
          photoOverlayOpacity: 0.25,
        }),
      }, 'Reset'),
    ]));

    const activeTintName = (window.ChronaTints.find((t) => t.id === state.tintId) || {}).name || 'Default';
    nodes.push(accordion('canvas', 'Calendar canvas', canvasTab === 'tints' ? activeTintName : canvasTab.charAt(0).toUpperCase() + canvasTab.slice(1), canvasBody));

    const accent = state.accentColor || '#2563EB';
    const curRadius = typeof state.cornerRadius === 'number' ? state.cornerRadius : 8;
    const activeCorner =
      curRadius <= 3 ? 'sharp' : curRadius <= 5 ? 'default' : curRadius >= 13 ? 'pill' : 'soft';
    const cornerLabel =
      activeCorner === 'sharp' ? 'Sharp' : activeCorner === 'default' ? 'Default' : activeCorner === 'pill' ? 'Pill' : 'Soft';
    const isSolid =
      !state.frostedGlass && !state.accentBar && !state.crispRim && !state.outlined;
    const curFontKey =
      state.fontFamily === 'system' ? 'default'
      : state.fontFamily === 'clean' ? 'sans'
      : state.fontFamily === 'georgia' ? 'editorial'
      : (state.fontFamily || 'default');

    function activeChoiceStyle(isActive) {
      return isActive
        ? { borderColor: accent, background: chronaRgba(accent, 0.1), color: accent }
        : {};
    }

    const cornerRow = el('div', { className: 'seg-4' }, [
      ['sharp', 'Sharp', 2],
      ['default', 'Default', 5],
      ['soft', 'Soft', 8],
      ['pill', 'Pill', 16],
    ].map(([id, lbl, rad]) => {
      const act = activeCorner === id;
      return el('button', {
        type: 'button',
        className: 'choice-btn',
        style: activeChoiceStyle(act),
        onClick: () => onUpdate({ cardCornerPreset: id, cornerRadius: rad }),
      }, lbl);
    }));

    const activeSurface = state.frostedGlass
      ? 'glass'
      : state.accentBar
      ? 'accent'
      : state.crispRim
      ? 'rim'
      : 'solid';

    const surfaceGrid = el('div', { className: 'surface-grid' }, [
      el('button', {
        type: 'button',
        className: 'surface-btn',
        style: activeChoiceStyle(activeSurface === 'solid'),
        onClick: () => onUpdate({
          frostedGlass: false,
          accentBar: false,
          crispRim: false,
          softShadow: false,
          outlined: false,
          cardOpacity: 0.96,
        }),
      }, 'Solid'),
      el('button', {
        type: 'button',
        className: 'surface-btn',
        style: activeChoiceStyle(activeSurface === 'accent'),
        onClick: () => onUpdate({
          accentBar: true,
          frostedGlass: false,
          crispRim: false,
          cardOpacity: 0.96,
        }),
      }, 'Accent bar'),
      el('button', {
        type: 'button',
        className: 'surface-btn',
        style: activeChoiceStyle(activeSurface === 'rim'),
        onClick: () => onUpdate({
          crispRim: true,
          frostedGlass: false,
          accentBar: false,
          cardOpacity: 0.96,
        }),
      }, 'Crisp rim'),
      el('button', {
        type: 'button',
        className: 'surface-btn',
        style: activeChoiceStyle(activeSurface === 'glass'),
        onClick: () => onUpdate({
          frostedGlass: true,
          crispRim: false,
          accentBar: false,
          cardOpacity: 0.86,
        }),
      }, 'Frosted glass'),
    ]);

    const fontGrid = el('div', { className: 'font-grid' }, [
      ['default', 'Default'],
      ['sans', 'Sans'],
      ['rounded', 'Rounded'],
      ['editorial', 'Editorial'],
      ['mono', 'Mono'],
    ].map(([key, lbl]) => {
      const act = curFontKey === key;
      return el('button', {
        type: 'button',
        className: 'font-tile',
        style: act ? { borderColor: accent, background: chronaRgba(accent, 0.1) } : {},
        onClick: () => onUpdate({ fontFamily: key }),
      }, [
        el('span', { className: 'font-aa', style: { fontFamily: window.ChronaFonts[key] || window.ChronaFonts.default } }, 'Aa'),
        el('span', { className: 'font-lbl', style: act ? { color: accent } : {} }, lbl),
      ]);
    }));

    nodes.push(accordion('cards', 'Cards & fonts', cornerLabel, [
      el('span', { className: 'ctrl-label' }, 'Event corners'),
      cornerRow,
      el('span', { className: 'ctrl-label' }, 'Card surface'),
      surfaceGrid,
      el('span', { className: 'ctrl-label' }, 'Calendar font'),
      fontGrid,
      el('div', { className: 'divider-row' }, [
        el('span', {}, 'Event cards & typography'),
        el('button', {
          type: 'button',
          className: 'small-btn',
          onClick: () => onUpdate({
            cardCornerPreset: 'soft',
            cornerRadius: 8,
            cardOpacity: 0.96,
            frostedGlass: false,
            accentBar: false,
            crispRim: false,
            softShadow: false,
            outlined: false,
            fontFamily: 'default',
            eventTitleSize: 12,
          }),
        }, 'Reset'),
      ]),
      sliderField('Fine-tune corner radius', curRadius, 0, 20, 1, (v) => v + 'px', (v, skip) => onUpdate({ cornerRadius: v }, skip)),
      sliderField('Card opacity', Math.round((state.cardOpacity ?? 0.94) * 100), 45, 100, 2, (v) => v + '%', (v, skip) => onUpdate({ cardOpacity: v / 100 }, skip)),
      toggleRow('Soft shadow', Boolean(state.softShadow), (v) => onUpdate({ softShadow: v })),
      toggleRow('Outlined style', Boolean(state.outlined), (v) => onUpdate({ outlined: v })),
      sliderField('Event title size', state.eventTitleSize ?? 12, 10, 16, 0.5, (v) => v + 'px', (v, skip) => onUpdate({ eventTitleSize: v }, skip)),
    ]));

    const accentRow = el('div', { className: 'accent-row' });
    ['#2563EB', '#0F766E', '#6D4AFF', '#8C6239', '#3F6E51', '#B84A69', '#D97706', '#18181B'].forEach((hex) => {
      accentRow.appendChild(el('button', {
        type: 'button',
        className: 'accent-swatch' + ((state.accentColor || '').toUpperCase() === hex ? ' active' : ''),
        style: { background: hex },
        title: hex,
        onClick: () => onUpdate({ accentColor: hex }),
      }));
    });
    const customAccent = el('input', { type: 'color', value: state.accentColor || '#2563EB' });
    customAccent.addEventListener('input', (e) => onUpdate({ accentColor: e.target.value }, true));
    customAccent.addEventListener('change', (e) => onUpdate({ accentColor: e.target.value }, false));

    nodes.push(accordion('theme', 'Theme & accents', state.appearanceMode === 'dark' ? 'Dark' : state.appearanceMode === 'system' ? 'System' : 'Light', [
      el('p', { className: 'acc-subtitle' }, 'Styles Studio, buttons & Google Calendar'),
      el('div', { className: 'seg-3' }, [
        ['light', 'Light'],
        ['dark', 'Dark'],
        ['system', 'System'],
      ].map(([mode, lbl]) => el('button', {
        type: 'button',
        className: 'seg-btn' + ((state.appearanceMode || 'light') === mode ? ' active' : ''),
        onClick: () => onUpdate({ appearanceMode: mode }),
      }, lbl))),
      el('div', { className: 'field-row', style: { marginTop: '8px' } }, [el('span', {}, 'Accent presets')]),
      accentRow,
      el('div', { className: 'color-row' }, [el('span', {}, 'Custom accent'), customAccent]),
    ]));

    const code = encodeLook(state);
    const codeBox = el('textarea', { rows: '3', readonly: 'true' });
    codeBox.value = code;
    const importBox = el('textarea', { rows: '2', placeholder: 'Paste CHRONA1:... code here' });
    importBox.value = importDraft;
    importBox.addEventListener('input', (e) => { importDraft = e.target.value; });

    nodes.push(accordion('share', 'Share or import Look', 'Code', [
      codeBox,
      el('button', {
        type: 'button',
        className: 'primary-btn',
        style: { background: state.accentColor },
        onClick: async () => {
          try { await navigator.clipboard.writeText(code); shareMessage = 'Look Code copied!'; } catch { shareMessage = 'Select and copy the code above.'; }
          render();
        },
      }, 'Copy Look Code'),
      el('div', { className: 'field' }, [importBox]),
      el('button', {
        type: 'button',
        className: 'small-btn',
        style: { width: '100%', marginTop: '6px' },
        onClick: () => {
          try {
            const imported = decodeLook(importDraft);
            shareMessage = 'Applied imported Look!';
            importDraft = '';
            onUpdate(imported);
          } catch {
            shareMessage = 'Invalid Look Code format.';
            render();
          }
        },
      }, 'Apply Look Code'),
      shareMessage ? el('p', { className: 'note' }, shareMessage) : null,
    ]));

    return nodes;
  }

  function buildLayoutContent() {
    const lineColorPick = el('input', { type: 'color', value: state.currentTimeColor || '#DC2626' });
    lineColorPick.addEventListener('input', (e) => onUpdate({ currentTimeColor: e.target.value }, true));
    lineColorPick.addEventListener('change', (e) => onUpdate({ currentTimeColor: e.target.value }, false));

    return [
      accordion('hours', 'Spacing & zoom', (state.weekHourHeight || 56) + 'px', [
        el('div', { className: 'seg-3' }, [
          ['Compact', 42],
          ['Normal', 56],
          ['Tall', 78],
        ].map(([lbl, px]) => el('button', {
          type: 'button',
          className: 'seg-btn' + (state.weekHourHeight === px ? ' active' : ''),
          onClick: () => onUpdate({ weekHourHeight: px }),
        }, lbl))),
        sliderField('Hour height', state.weekHourHeight || 56, 36, 120, 2, (v) => v + 'px', (v, skip) => onUpdate({ weekHourHeight: v }, skip)),
      ]),
      accordion('grid', 'Weekends & grid', state.showWeekends === false ? 'Hidden' : 'Visible', [
        toggleRow('Show weekends', state.showWeekends !== false, (v) => onUpdate({ showWeekends: v })),
        sliderField('Weekend tint', Math.round((state.weekendTintOpacity ?? 0.06) * 100), 0, 25, 1, (v) => v + '%', (v, skip) => onUpdate({ weekendTintOpacity: v / 100 }, skip)),
        toggleRow('Dim past events', Boolean(state.pastEventDimming), (v) => onUpdate({ pastEventDimming: v })),
        state.pastEventDimming
          ? sliderField('Past opacity', Math.round((state.pastEventOpacity ?? 0.58) * 100), 25, 90, 5, (v) => v + '%', (v, skip) => onUpdate({ pastEventOpacity: v / 100 }, skip))
          : null,
        el('div', { className: 'color-row' }, [el('span', {}, 'Current-time line color'), lineColorPick]),
        sliderField('Line thickness', state.currentTimeThickness ?? 2, 1, 5, 1, (v) => v + 'px', (v, skip) => onUpdate({ currentTimeThickness: v }, skip)),
        toggleRow('Time-line glow', Boolean(state.currentTimeGlow), (v) => onUpdate({ currentTimeGlow: v })),
      ]),
      accordion('focus', 'Focus & navigation', state.cleanView ? 'Clean' : 'Full', [
        toggleRow('Enable Chrona styling', state.enabled !== false, (v) => onUpdate({ enabled: v })),
        toggleRow('Clean View (Alt+Z)', Boolean(state.cleanView), (v) => onUpdate({ cleanView: v })),
        el('button', {
          type: 'button',
          className: 'primary-btn',
          style: { background: state.accentColor },
          onClick: () => onJumpNow && onJumpNow(),
        }, 'Jump to Today (Alt+N)'),
        el('p', { className: 'note' }, 'Local-first privacy: Chrona never reads or alters your Google Calendar event data.'),
      ]),
    ];
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  let toolbarBtnRef = null;
  let resizeBound = false;

  function findViewSwitcherRect() {
    const header =
      document.querySelector('header[role="banner"]') ||
      document.querySelector('[role="banner"]') ||
      document.querySelector('header');
    if (!header) return null;
    const candidates = Array.from(header.querySelectorAll('button, [role="button"]'));
    for (let i = 0; i < candidates.length; i++) {
      const b = candidates[i];
      const t = (b.textContent || '').trim().toLowerCase();
      const a = (b.getAttribute('aria-label') || '').trim().toLowerCase();
      const isView =
        t === 'week' || t === 'day' || t === 'month' || t === 'schedule' || t === 'year' || t === '4 days' ||
        /^(week|day|month|schedule|year|4 days)/.test(t) ||
        /^(week|day|month|schedule|year|4 days)/.test(a);
      if (!isView || !b.getBoundingClientRect) continue;
      const rect = b.getBoundingClientRect();
      if (rect && rect.width > 30 && rect.height > 20 && rect.top < 110) {
        return rect;
      }
    }
    return null;
  }

  function applyToolbarPosition(btn) {
    if (!btn) return;
    const accent = state.accentColor || '#2563EB';
    const isOpen = Boolean(state.panelOpen);
    const isEnabled = state.enabled !== false;
    const rect = findViewSwitcherRect();
    const btnHeight = 36;
    const pos = rect
      ? {
          top: Math.max(8, Math.round(rect.top + (rect.height - btnHeight) / 2)) + 'px',
          left: Math.max(120, Math.round(rect.left - 122)) + 'px',
          right: 'auto',
        }
      : {
          top: '14px',
          left: 'auto',
          right: '372px',
        };

    Object.assign(btn.style, {
      position: 'fixed',
      top: pos.top,
      left: pos.left,
      right: pos.right,
      zIndex: '2147483647',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '7px',
      height: btnHeight + 'px',
      padding: '0 12px',
      borderRadius: '999px',
      border: isOpen ? '1.5px solid ' + accent : '1px solid rgba(15,23,42,0.18)',
      background: isOpen ? '#FFFFFF' : 'rgba(255,255,255,0.96)',
      color: '#0F172A',
      fontSize: '13px',
      fontWeight: '600',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      cursor: 'pointer',
      boxShadow: isOpen
        ? '0 0 0 2px ' + chronaRgba(accent, 0.2) + ', 0 2px 8px rgba(15,23,42,0.08)'
        : '0 1px 3px rgba(15,23,42,0.08)',
      whiteSpace: 'nowrap',
      lineHeight: '1',
      transition: 'border-color 140ms ease, box-shadow 140ms ease',
    });

    const badge = btn.querySelector && btn.querySelector('[data-chrona-badge]');
    if (badge) badge.style.background = accent;
    const dot = btn.querySelector && btn.querySelector('[data-chrona-status-dot]');
    if (dot) {
      dot.style.background = isEnabled ? accent : '#94A3B8';
      dot.style.opacity = isEnabled ? '1' : '0.45';
    }
  }

  function ensureToolbarButton() {
    inlineToolbarMounted = true;
    if (toolbarBtnRef) {
      applyToolbarPosition(toolbarBtnRef);
    }
    if (!resizeBound && typeof window !== 'undefined' && window.addEventListener) {
      resizeBound = true;
      window.addEventListener('resize', () => {
        if (toolbarBtnRef) applyToolbarPosition(toolbarBtnRef);
      });
    }
    return true;
  }

  function buildToolbarPill() {
    const badge = el('span', {
      'data-chrona-badge': 'true',
      style: {
        width: '20px',
        height: '20px',
        borderRadius: '6px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: state.accentColor || '#2563EB',
        color: '#FFFFFF',
        fontSize: '11px',
        fontWeight: '700',
        lineHeight: '1',
      },
    }, 'C');

    const statusDot = el('span', {
      'data-chrona-status-dot': 'true',
      style: {
        width: '6px',
        height: '6px',
        borderRadius: '999px',
        display: 'inline-block',
        background: state.enabled !== false ? (state.accentColor || '#2563EB') : '#94A3B8',
      },
    });

    const btn = el('button', {
      type: 'button',
      id: 'chrona-shadow-toolbar-btn',
      title: 'Chrona v1.3.2 — Toggle Studio (Alt+S)',
      onClick: () => onUpdate && onUpdate({ panelOpen: !state.panelOpen }),
    }, [badge, el('span', {}, 'Chrona'), statusDot]);

    toolbarBtnRef = btn;
    applyToolbarPosition(btn);
    return btn;
  }

  function render() {
    if (!contentRoot) return;
    clearNode(contentRoot);

    const dock = state.panelDock === 'left' ? 'left' : 'right';
    const isOpen = Boolean(state.panelOpen);

    // Bulletproof Shadow DOM toolbar pill aligned directly beside Google Calendar's Week switcher
    contentRoot.appendChild(buildToolbarPill());
    inlineToolbarMounted = true;

    const panel = el('div', { className: 'panel ' + dock + (isOpen ? '' : ' hidden') }, [
      el('div', { className: 'header' }, [
        el('div', { className: 'brand' }, [
          el('div', { className: 'logo', style: { background: state.accentColor || '#0F766E' } }, 'C'),
          el('span', { className: 'brand-name' }, 'Chrona'),
        ]),
        el('div', { className: 'icon-actions' }, [
          el('button', {
            type: 'button',
            className: 'icon-btn',
            title: dock === 'right' ? 'Dock to left' : 'Dock to right',
            onClick: () => onUpdate({ panelDock: dock === 'right' ? 'left' : 'right' }),
          }, '◫'),
          el('button', {
            type: 'button',
            className: 'icon-btn',
            title: 'Close (Alt+S)',
            onClick: () => onUpdate({ panelOpen: false }),
          }, '×'),
        ]),
      ]),

      el('div', { className: 'top-tabs' }, [
        el('button', {
          type: 'button',
          className: 'top-tab' + (activeTab === 'look' ? ' active' : ''),
          onClick: () => { activeTab = 'look'; openSection = 'cards'; render(); },
        }, 'Look'),
        el('button', {
          type: 'button',
          className: 'top-tab' + (activeTab === 'layout' ? ' active' : ''),
          onClick: () => { activeTab = 'layout'; openSection = 'hours'; render(); },
        }, 'Layout & Focus'),
      ]),

      el('div', { className: 'body' }, activeTab === 'look' ? buildLookContent() : buildLayoutContent()),

      el('div', { className: 'footer' }, [
        el('span', {}, ['Toggle: ', el('span', { className: 'kbd' }, 'Alt+S')]),
        el('button', {
          type: 'button',
          className: 'link-btn',
          style: { color: state.accentColor || '#2563EB' },
          onClick: () => onResetAll && onResetAll(),
        }, 'Reset all'),
      ]),
    ]);

    contentRoot.appendChild(panel);
  }

  return {
    mount(initialState, handlers) {
      const existingHost = document.getElementById('chrona-studio-host');
      if (existingHost && existingHost.getAttribute('data-chrona-version') === '1.3.2') {
        state = { ...initialState };
        onUpdate = handlers.onUpdate;
        onResetAll = handlers.onResetAll;
        onJumpNow = handlers.onJumpNow;
        render();
        return;
      }
      if (existingHost && existingHost.parentElement) {
        existingHost.parentElement.removeChild(existingHost);
      }
      const oldBtn = document.getElementById('chrona-toolbar-btn');
      if (oldBtn && oldBtn.parentElement) {
        oldBtn.parentElement.removeChild(oldBtn);
      }
      inlineToolbarMounted = false;
      state = { ...initialState };
      onUpdate = handlers.onUpdate;
      onResetAll = handlers.onResetAll;
      onJumpNow = handlers.onJumpNow;

      host = document.createElement('div');
      host.id = 'chrona-studio-host';
      host.setAttribute('data-chrona-version', '1.3.2');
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
    ensureToolbarButton,
  };
})();
