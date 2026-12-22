// Debounced MutationObserver ignoring Chrona's own UI host
window.ChronaObserver = {
  observer: null,
  timer: null,
  start(onChange) {
    if (this.observer || !document.body) return;
    this.observer = new MutationObserver((mutations) => {
      const onlyChrona = mutations.every((m) => {
        const t = m.target;
        return (
          t &&
          (t.id === 'chrona-studio-host' ||
            t.id === 'chrona-bg-layer' ||
            t.id === 'chrona-dynamic-rules' ||
            (t.closest && t.closest('#chrona-studio-host')))
        );
      });
      if (onlyChrona) return;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => onChange(), 220);
    });
    this.observer.observe(document.body, { childList: true, subtree: true });
  },
  stop() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  },
};
