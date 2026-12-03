/** Theme button cycling auto -> light -> dark; the choice is kept in localStorage. */
export function bindThemeToggle() {
  const root = document.documentElement;
  const labels = document.querySelectorAll('[data-theme-label]');
  const order = ['auto', 'light', 'dark'] as const;
  const current = () => (root.dataset.theme as 'light' | 'dark' | undefined) ?? 'auto';
  const names = { auto: 'Auto', light: 'Light', dark: 'Dark' } as const;
  const render = () => {
    labels.forEach((l) => {
      const prefix = Object.assign(document.createElement('span'), { className: 'theme-prefix', textContent: 'Theme: ' });
      l.replaceChildren(prefix, names[current()]);
    });
  };
  render();
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    const next = order[(order.indexOf(current()) + 1) % order.length];
    if (next === 'auto') delete root.dataset.theme; else root.dataset.theme = next;
    try { next === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', next); } catch {}
    render();
    (window as { syncThemeColor?: () => void }).syncThemeColor?.();
  }));
}
