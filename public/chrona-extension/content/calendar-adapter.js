// Isolated Google Calendar DOM Adapter (v1.4.1)
// Uses semantic ARIA roles and ancestor walking — zero brittle hashed class names.

window.ChronaAdapter = {
  isCalendarPage() {
    return window.location.hostname === 'calendar.google.com';
  },

  setAttrIfChanged(el, name, value) {
    if (!el) return;
    if (el.getAttribute(name) !== value) {
      el.setAttribute(name, value);
    }
  },

  findHeader() {
    const header =
      document.querySelector('header[role="banner"]') ||
      document.querySelector('[role="banner"]');
    this.setAttrIfChanged(header, 'data-chrona-role', 'header');
    return header;
  },

  findSidebar() {
    const drawer =
      document.querySelector('[aria-label="Main drawer"]') ||
      document.querySelector('div[role="complementary"]');
    this.setAttrIfChanged(drawer, 'data-chrona-role', 'sidebar');
    return drawer;
  },

  findGrid() {
    const main = document.querySelector('[role="main"]');
    const grid = document.querySelector('[role="grid"]') || main;
    this.setAttrIfChanged(main, 'data-chrona-role', 'main');
    this.setAttrIfChanged(grid, 'data-chrona-role', 'grid');

    if (main && document.body) {
      let cur = main.parentElement;
      let depth = 0;
      while (cur && cur !== document.body && depth < 6) {
        this.setAttrIfChanged(cur, 'data-chrona-shell', 'true');
        if (cur.parentElement === document.body) {
          this.setAttrIfChanged(cur, 'data-chrona-root', 'true');
        }
        cur = cur.parentElement;
        depth += 1;
      }
    }
    return grid;
  },

  decodeDateKey(raw) {
    const k = parseInt(String(raw || ''), 10);
    if (!Number.isFinite(k) || k <= 0) return null;
    const year = 1970 + (k >> 9);
    const month = ((k >> 5) & 15) - 1;
    const day = k & 31;
    if (month < 0 || month > 11 || day < 1 || day > 31) return null;
    return new Date(year, month, day);
  },

  isWeekendText(text) {
    const t = String(text || '').trim().toLowerCase();
    return (
      /^(sat|sun|sam|dim|sáb|sab|dom|sa|so|za|zo)\b/.test(t) ||
      t.startsWith('saturday') ||
      t.startsWith('sunday') ||
      t.startsWith('samedi') ||
      t.startsWith('dimanche') ||
      t.startsWith('sábado') ||
      t.startsWith('domingo')
    );
  },

  tagWeekendColumns() {
    const headers = Array.from(document.querySelectorAll('[role="columnheader"]'));
    const weekendIndices = new Set();
    headers.forEach((el, idx) => {
      const text = (el.textContent || el.getAttribute('aria-label') || '').trim();
      const dt = this.decodeDateKey(el.getAttribute('data-datekey'));
      const isWeekend = dt ? (dt.getDay() === 0 || dt.getDay() === 6) : this.isWeekendText(text);
      if (isWeekend) {
        this.setAttrIfChanged(el, 'data-chrona-weekend', 'true');
        weekendIndices.add(idx);
      } else if (el.hasAttribute('data-chrona-weekend')) {
        el.removeAttribute('data-chrona-weekend');
      }
    });

    document.querySelectorAll('[data-datekey]').forEach((el) => {
      if (el.getAttribute('role') === 'columnheader' || el.hasAttribute('data-eventid')) return;
      const dt = this.decodeDateKey(el.getAttribute('data-datekey'));
      if (!dt) return;
      const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
      if (isWeekend) {
        this.setAttrIfChanged(el, 'data-chrona-weekend', 'true');
      } else if (el.hasAttribute('data-chrona-weekend')) {
        el.removeAttribute('data-chrona-weekend');
      }
    });

    document.querySelectorAll('[role="row"]').forEach((row) => {
      const cells = Array.from(row.children).filter(
        (child) => child.getAttribute && child.getAttribute('role') === 'gridcell'
      );
      const targetCells = cells.length > 0 ? cells : Array.from(row.querySelectorAll('[role="gridcell"]'));
      targetCells.forEach((cell, i) => {
        if (weekendIndices.has(i)) {
          this.setAttrIfChanged(cell, 'data-chrona-weekend', 'true');
        } else if (cell.hasAttribute('data-chrona-weekend') && !cell.hasAttribute('data-datekey')) {
          cell.removeAttribute('data-chrona-weekend');
        }
      });
    });
  },

  tagPastEvents() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const chips = document.querySelectorAll('[data-eventchip], [data-eventid]:not(:has([data-eventchip]))');
    chips.forEach((chip) => {
      let isPast = false;
      const dateCarrier = chip.closest && chip.closest('[data-datekey]');
      if (dateCarrier) {
        const dt = this.decodeDateKey(dateCarrier.getAttribute('data-datekey'));
        if (dt && dt.getTime() < todayStart) {
          isPast = true;
        }
      }
      if (!isPast) {
        const label = (chip.getAttribute('aria-label') || chip.textContent || '').trim();
        const dateMatch = label.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(\d{4})\b/i);
        if (dateMatch) {
          const parsedDay = Date.parse(dateMatch[1] + ' ' + dateMatch[2] + ', ' + dateMatch[3]);
          if (!Number.isNaN(parsedDay)) {
            if (parsedDay < todayStart) {
              isPast = true;
            } else if (parsedDay === todayStart) {
              const times = label.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/gi);
              if (times && times.length > 0) {
                const lastTime = times[times.length - 1];
                const tm = lastTime.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
                if (tm) {
                  let h = parseInt(tm[1], 10);
                  const m = tm[2] ? parseInt(tm[2], 10) : 0;
                  const mer = tm[3].toLowerCase();
                  if (mer === 'pm' && h < 12) h += 12;
                  if (mer === 'am' && h === 12) h = 0;
                  const endMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).getTime();
                  if (endMs < now.getTime()) isPast = true;
                }
              }
            }
          }
        }
      }
      if (isPast) {
        this.setAttrIfChanged(chip, 'data-chrona-past', 'true');
      } else if (chip.hasAttribute('data-chrona-past')) {
        chip.removeAttribute('data-chrona-past');
      }
    });
  },

  tagCurrentTimeLine() {
    const grid = document.querySelector('[data-chrona-role="grid"]') || document.querySelector('[role="main"]');
    if (!grid) return;
    const candidates = grid.querySelectorAll('div[aria-hidden="true"], span[aria-hidden="true"]');
    candidates.forEach((el) => {
      const style = el.style;
      const cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (!style) return;
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!rect) return;
      const hasBorderTop = Boolean(style.borderTopWidth && parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderTopWidth) <= 6);
      const isThinBar = rect.width >= 32 && rect.height >= 1 && rect.height <= 6 && (hasBorderTop || (cs && cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'));
      if (isThinBar && style.top) {
        this.setAttrIfChanged(el, 'data-chrona-now-line', 'true');
      } else if (rect.width >= 6 && rect.width <= 16 && Math.abs(rect.width - rect.height) <= 2 && cs && cs.borderRadius && parseFloat(cs.borderRadius) >= 4 && style.backgroundColor && style.top) {
        this.setAttrIfChanged(el, 'data-chrona-now-dot', 'true');
      }
    });
  },

  syncHourHeight(hourHeight, enabled) {
    const grid = document.querySelector('[data-chrona-role="grid"]') || document.querySelector('[role="main"]');
    if (!grid) return;
    const baseHour = 48;
    const targetHour = Number(hourHeight) || baseHour;
    const shouldScale = Boolean(enabled) && Math.abs(targetHour - baseHour) >= 1;
    const scale = targetHour / baseHour;

    const scaledNodes = grid.querySelectorAll('[data-chrona-orig-height], [data-chrona-orig-top]');
    if (!shouldScale) {
      scaledNodes.forEach((el) => {
        if (el.hasAttribute('data-chrona-orig-height')) {
          el.style.height = el.getAttribute('data-chrona-orig-height') || '';
          el.removeAttribute('data-chrona-orig-height');
        }
        if (el.hasAttribute('data-chrona-orig-top')) {
          el.style.top = el.getAttribute('data-chrona-orig-top') || '';
          el.removeAttribute('data-chrona-orig-top');
        }
      });
      return;
    }

    // Scale hour slots, time-axis labels, event chips, and now-line vertically together
    const items = grid.querySelectorAll('[data-eventchip], [data-eventid], [data-chrona-now-line="true"], [data-chrona-now-dot="true"], div[style*="height: 48px"], div[style*="height:48px"]');
    items.forEach((el) => {
      if (el.style && el.style.height && el.style.height.endsWith('px')) {
        if (!el.hasAttribute('data-chrona-orig-height')) {
          el.setAttribute('data-chrona-orig-height', el.style.height);
        }
        const origH = parseFloat(el.getAttribute('data-chrona-orig-height') || '');
        if (Number.isFinite(origH) && origH >= 12) {
          el.style.height = Math.round(origH * scale) + 'px';
        }
      }
      if (el.style && el.style.top && el.style.top.endsWith('px')) {
        if (!el.hasAttribute('data-chrona-orig-top')) {
          el.setAttribute('data-chrona-orig-top', el.style.top);
        }
        const origT = parseFloat(el.getAttribute('data-chrona-orig-top') || '');
        if (Number.isFinite(origT) && origT >= 0) {
          el.style.top = Math.round(origT * scale) + 'px';
        }
      }
    });
  },

  findTodayButton() {
    return Array.from(document.querySelectorAll('button')).find((btn) => {
      const label = (btn.getAttribute('aria-label') || '').toLowerCase();
      const txt = (btn.textContent || '').trim().toLowerCase();
      return (
        txt === 'today' ||
        txt === "aujourd'hui" ||
        txt === 'hoy' ||
        label.startsWith('today') ||
        label.startsWith("aujourd'hui")
      );
    });
  },

  tagRegions() {
    this.findHeader();
    this.findSidebar();
    this.findGrid();
    this.tagWeekendColumns();
    this.tagPastEvents();
    this.tagCurrentTimeLine();
  },
};
