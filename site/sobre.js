document.addEventListener('DOMContentLoaded', () => {
  
  // ── Perfil do Usuário (Abrir/Fechar Dropdown) ──
  const userProfile = document.getElementById('userProfile');
  const userTrigger = document.getElementById('userTrigger');

  if (userTrigger) {
    userTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      userProfile.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (userProfile && !userProfile.contains(e.target)) {
        userProfile.classList.remove('open');
      }
    });
  }

  // ── Carregar Dados do Usuário Logado ──
  function loadUserData() {
    if (window.BioProfile) {
      const p = window.BioProfile;
      const name = p.name || 'Usuário';
      const initial = name.trim().charAt(0).toUpperCase() || 'U';
      const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
      setText('userAvatar', initial);
      setText('userCardAvatar', initial);
      setText('userTriggerName', name);
      setText('userCardName', name);
      setText('userCardEmail', p.email || '');
      setText('userCardCourse', p.role === 'teacher' ? 'Docente · Biotecnologia' : 'Biotecnologia');
      setText('userCardId', p.role === 'teacher' ? 'DOCENTE' : '001');
      if (p.role !== 'teacher') setText('userCardRoom', p.className || p.classId || 'Sem sala vinculada');
      return;
    }
    const sessionData = localStorage.getItem('userLoggedIn');

    // Redireciona para o login se não houver usuário logado
    if (!sessionData) {
      window.location.href = 'login.html'; // Volta ao login se não houver sessão
      return;
    }

    let user; try { user = JSON.parse(sessionData); } catch { localStorage.removeItem('userLoggedIn'); window.location.href = 'login.html'; return; }

    // Mapeamento dos dados salvos no cadastro/login
    const name = user.name || 'Usuário';
    const email = user.email || 'usuario@biotech.com';
    const course = user.course || 'Biotecnologia';
    const id = user.id || 'BT-0000';
    const since = user.since || '2026';

    const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };

    // Obtém a inicial para a foto de perfil
    const initial = name.trim().charAt(0).toUpperCase() || 'U';

    // Atualiza a DOM com os dados do perfil
    setText('userAvatar', initial);
    setText('userCardAvatar', initial);
    setText('userTriggerName', name);
    setText('userCardName', name);
    setText('userCardEmail', email);
    setText('userCardCourse', course);
    setText('userCardId', id);
    setText('userCardRoom', user.room || 'Sem sala vinculada');
    setText('userCardSince', since);
  }

  loadUserData();

  // ── Sair da Conta (Logout) ──
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('userLoggedIn');
      window.location.href = '../index.html'; // Volta ao site institucional ao sair
    });
  }

  // ── Efeito de Rolagem na Navbar ──
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  // ── Efeito da Imagem Principal ──
  const heroImg = document.getElementById('heroImg');
  if (heroImg) {
    setTimeout(() => {
      heroImg.classList.add('loaded');
    }, 100);
  }

  // ── Partículas Flutuantes na Hero Section ──
  const container = document.getElementById('particles');
  if (container) {
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = 3 + Math.random() * 5;

      p.style.cssText = `
        width:${size}px;
        height:${size}px;
        left:${Math.random() * 100}%;
        bottom:${Math.random() * 40}%;
        --dur:${4 + Math.random() * 5}s;
        --delay:${Math.random() * 6}s;
      `;
      container.appendChild(p);
    }
  }
});