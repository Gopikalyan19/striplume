/* Light and dark mode, shared by both pages. Runs before the page is drawn, so the wrong mode never flashes.
   Until a visitor chooses, each page uses its own data-first mode. After that both pages use the saved choice. */
(() => {
  const root = document.documentElement, first = document.currentScript.dataset.first, KEY = 'striplume-mode';
  const saved = () => { try { const m = localStorage.getItem(KEY); return m === 'light' || m === 'dark' ? m : first; } catch { return first; } };
  const paint = mode => {
    root.dataset.mode = mode;
    document.querySelector('meta[name=theme-color]').content = mode === 'dark' ? '#0a0c0b' : '#ffffff';
    const label = `Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`;
    document.querySelectorAll('[data-mode-button]').forEach(b => { b.setAttribute('aria-label', label); b.title = label; });
  };
  const refresh = () => paint(saved());
  refresh();
  document.addEventListener('DOMContentLoaded', refresh); // the button exists now, so it gets its label
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-mode-button]')) return;
    const mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, mode); } catch { /* storage is blocked: the choice lasts until the page closes */ }
    paint(mode);
  });
  addEventListener('storage', e => { if (e.key === KEY) refresh(); }); // changed in another tab
  addEventListener('pageshow', e => { if (e.persisted) refresh(); }); // came back with the Back button
})();
