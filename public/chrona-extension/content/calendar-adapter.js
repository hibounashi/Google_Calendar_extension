// Isolated Google Calendar DOM Adapter (v1.4.0)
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

  tagWeekendColumns() {
    const headers = Array.from(document.querySelectorAll('[role="columnheader"]'));
    const weekendIndices = new Set();
    headers.forEach((el, idx) => {
      const text = (el.textContent || '').trim().toLowerCase();
      const isWeekend =
        text.startsWith('sat') ||
        text.startsWith('sun') ||
        text.startsWith('sam') ||
        text.startsWith('dim') ||
        text.startsWith('sáb') ||
        text.startsWith('dom');
      if (isWeekend) {
        this.setAttrIfChanged(el, 'data-chrona-weekend', 'true');
        weekendIndices.add(idx);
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
        } else if (cell.hasAttribute('data-chrona-weekend')) {
          cell.removeAttribute('data-chrona-weekend');
        }
      });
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
  },
};
