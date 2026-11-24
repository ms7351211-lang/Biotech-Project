/* Home promocional: o mesmo tema salvo do restante do BioTech. */
(function () {
  const toggle = document.querySelector('.marketing-theme-toggle');
  if (!toggle) return;
  const key = 'biotech-theme';
  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }
  function updateButton() {
    const dark = getTheme() === 'dark';
    toggle.textContent = dark ? '☀' : '☾';
    toggle.setAttribute('aria-label', dark ? 'Ativar tema claro' : 'Ativar tema escuro');
    toggle.setAttribute('title', dark ? 'Tema claro' : 'Tema escuro');
    toggle.setAttribute('aria-pressed', String(dark));
  }
  toggle.addEventListener('click', function () {
    if (window.BioTheme) window.BioTheme.toggle();
    else {
      const theme = getTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      try { localStorage.setItem(key, theme); } catch (e) {}
    }
    updateButton();
  });
  document.addEventListener('biotheme', updateButton);
  window.addEventListener('storage', updateButton);
  updateButton();
})();
