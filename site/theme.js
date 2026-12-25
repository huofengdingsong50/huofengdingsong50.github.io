const themeButton = document.querySelector('#theme');
const preference = window.matchMedia('(prefers-color-scheme: dark)');
function savedTheme() {
  try { return localStorage.getItem('readingTheme'); } catch { return null; }
}
function syncTheme() {
  const theme = savedTheme() || document.documentElement.dataset.theme;
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  const dark = (theme || (preference.matches ? 'dark' : 'light')) === 'dark';
  themeButton.textContent = dark ? '浅色模式' : '深色模式';
  themeButton.setAttribute('aria-pressed', String(dark));
}
themeButton.addEventListener('click', () => {
  const next = themeButton.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('readingTheme', next); } catch {}
  syncTheme();
});
preference.addEventListener('change', syncTheme);
syncTheme();
