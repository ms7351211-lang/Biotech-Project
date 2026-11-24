/* Tema claro/escuro da área do aluno (login, home, apostila, blog e dimensão 360).
   A escolha fica salva no navegador e vale para todas essas páginas.
   Carregue este arquivo no <head>, para o tema ser aplicado antes da página aparecer. */
(function () {
  var KEY = 'biotech-theme';
  var root = document.documentElement;

  function read() {
    try {
      var saved = localStorage.getItem(KEY);
      // O padrão inicial do projeto passa a ser escuro; uma escolha salva pelo usuário sempre prevalece.
      return saved === 'light' ? 'light' : 'dark';
    } catch (e) { return 'dark'; }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    document.dispatchEvent(new CustomEvent('biotheme', { detail: theme }));
  }

  var api = {
    get: function () { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; },
    set: function (theme) {
      theme = theme === 'dark' ? 'dark' : 'light';
      try { localStorage.setItem(KEY, theme); } catch (e) {}
      apply(theme);
    },
    toggle: function () { api.set(api.get() === 'dark' ? 'light' : 'dark'); }
  };
  window.BioTheme = api;

  apply(read());

  // Se o tema mudar em outra aba, esta aba acompanha.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) apply(e.newValue === 'light' ? 'light' : 'dark');
  });

  // Botão de alternar tema na barra de navegação (a tela de login já tem o seu).
  var ICONS =
    '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>' +
    '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function syncLabel(btn) {
    var dark = api.get() === 'dark';
    btn.setAttribute('aria-label', dark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    btn.setAttribute('title', dark ? 'Tema claro' : 'Tema escuro');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var profile = document.getElementById('userProfile');
    if (!profile) return;

    // Se o header já tiver criado o botão, apenas conecta o clique.
    // Caso contrário, cria o botão e o coloca ao lado do perfil.
    var btn = document.querySelector('.theme-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-toggle';
      btn.innerHTML = ICONS;

      var group = document.createElement('div');
      group.className = 'nav-tools';
      profile.parentNode.insertBefore(group, profile);
      group.appendChild(btn);
      group.appendChild(profile);
    }

    // Evita registrar o mesmo listener duas vezes.
    if (!btn.dataset.themeBound) {
      btn.dataset.themeBound = 'true';
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        api.toggle();
      });
    }

    syncLabel(btn);
    document.addEventListener('biotheme', function () { syncLabel(btn); });
  });
})();
