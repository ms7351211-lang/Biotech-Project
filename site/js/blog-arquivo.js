const TAG_LABELS = { urgente: 'Urgente', info: 'Estudo', evento: 'Evento', lab: 'Laboratório' };
const PRIORITY_LABELS = { urgente: 'Prioridade Urgente', alta: 'Prioridade Alta', normal: 'Informativo', evento: 'Evento / Grêmio' };
const ROLE_LABELS = { professor: 'Professor(a)', gremio: 'Grêmio Estudantil', student_authorized: 'Aluno(a) Autorizado(a)' };

let notices = [
  {
    id: 'local-1', cat: 'urgente', priority: 'urgente', roomId: 'sala-1', roomName: 'Sala 1',
    authorRole: 'professor',
    title: 'Prazo de entrega do trabalho de Biologia Celular',
    author: 'Prof.ª Ana Lúcia', date: '10 jun 2026', place: 'Portal acadêmico',
    body: 'O prazo final para entrega do trabalho sobre divisão celular foi antecipado para sexta-feira, 20/06. Verifique as diretrizes atualizadas no portal acadêmico e certifique-se de seguir as normas ABNT.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 'local-2', cat: 'evento', priority: 'evento', roomId: 'geral', roomName: 'Todas as salas',
    authorRole: 'gremio',
    title: 'Semana de Biotecnologia — inscrições abertas',
    author: 'Grêmio Estudantil BioTech', date: '9 jun 2026', place: 'Auditório Principal',
    body: 'A 3ª edição da Semana de Biotecnologia acontecerá de 24 a 28 de junho com palestras, workshops e feira de projetos. Vagas limitadas — inscreva-se pelo portal antes de 18/06.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 'local-3', cat: 'info', priority: 'normal', roomId: 'sala-2', roomName: 'Sala 2',
    authorRole: 'professor',
    title: 'Lista de exercícios de Genética disponível',
    author: 'Prof. Marcos Vieira', date: '8 jun 2026', place: 'Plataforma online',
    body: 'A nova lista sobre hereditariedade e probabilidade genética está disponível na plataforma. Resolução até 25/06. Dúvidas podem ser enviadas pelo fórum da disciplina.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 'local-4', cat: 'lab', priority: 'alta', roomId: 'sala-3', roomName: 'Sala 3',
    authorRole: 'professor',
    title: 'Aula prática de microbiologia confirmada',
    author: 'Coordenação de Lab', date: '7 jun 2026', place: 'Lab 03 — 14h',
    body: 'A aula de laboratório está confirmada para segunda-feira às 14h no Lab 03. Traga jaleco, óculos de proteção e luvas. Leia o manual de segurança antes da aula.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 'local-5', cat: 'evento', priority: 'evento', roomId: 'geral', roomName: 'Todas as salas',
    authorRole: 'gremio',
    title: 'Visita Técnica ao Parque da Ciência — Instituto Butantan',
    author: 'Grêmio & Coordenação', date: '28 abr 2026', place: '09h às 11h',
    body: 'Passeio ao Parque da Ciência confirmado para sexta-feira no Instituto Butantan. Traga documento com foto, lanche e garrafa de água.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 'local-6', cat: 'urgente', priority: 'urgente', roomId: 'sala-1', roomName: 'Sala 1',
    authorRole: 'student_authorized',
    title: 'Revisão coletiva e entrega de Biofísica',
    author: 'Monitoria Autorizada', date: '14 jun 2026', place: 'Portal acadêmico',
    body: 'Lembrete da entrega do relatório de Biofísica e grupo de revisão antes da avaliação modular.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  }
];

let activeFilter = 'todos';
let activeRoom = 'todas';

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function applySavedPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem('biotech_blog_acervo_estado') || '{}');
    for (const n of notices) {
      n.seen = Boolean(saved[n.id]?.seen);
      n.reminded = Boolean(saved[n.id]?.reminded);
      n.liked = Boolean(saved[n.id]?.liked);
      n.likes = n.liked ? 1 : 0;
    }
  } catch (error) { console.warn('Preferências do blog indisponíveis:', error); }
}

function saveArchivePreferences() {
  try {
    localStorage.setItem('biotech_blog_acervo_estado', JSON.stringify(Object.fromEntries(notices.map(n => [n.id, { seen: n.seen, reminded: n.reminded, liked: n.liked }]))));
  } catch (error) { console.warn('Não foi possível salvar preferências:', error); }
}

applySavedPreferences();

function fakeLink(n) { return new URL('blog.html#card-' + n.id, window.location.href).href; }

function updateStats() {
  const sTotal = document.getElementById('sTotal');
  const sUrg = document.getElementById('sUrg');
  const sVistos = document.getElementById('sVistos');
  const sLembretes = document.getElementById('sLembretes');
  if (sTotal) sTotal.textContent = notices.length;
  if (sUrg) sUrg.textContent = notices.filter(n => n.cat === 'urgente' || n.priority === 'urgente').length;
  if (sVistos) sVistos.textContent = notices.filter(n => n.seen).length;
  if (sLembretes) sLembretes.textContent = notices.filter(n => n.reminded).length;
}

function renderNotices() {
  const searchEl = document.getElementById('searchInput');
  const q = searchEl ? searchEl.value.toLowerCase() : '';
  const list = document.getElementById('noticeList');
  if (!list) return;

  const filtered = notices.filter(n => {
    const matchRoom = activeRoom === 'todas' || n.roomId === activeRoom || (activeRoom !== 'geral' && n.roomId === 'geral');
    if (!matchRoom) return false;
    if (activeFilter === 'lembrete') return n.reminded;
    if (activeFilter === 'nao-vistos') return !n.seen;
    const matchCat = activeFilter === 'todos' || n.cat === activeFilter;
    const matchQ = !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.author.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state"><i class="ti ti-search"></i>Nenhum aviso encontrado para esta sala ou filtro.</div>`;
    updateStats();
    return;
  }

  list.innerHTML = filtered.map(n => {
    const prio = n.priority || (n.cat === 'urgente' ? 'urgente' : n.cat === 'evento' ? 'evento' : 'normal');
    const roleClass = n.authorRole === 'gremio' ? 'role-gremio' : 'role-professor';
    const roleLabel = ROLE_LABELS[n.authorRole] || 'Equipe BioTech';
    return `
    <div class="notice-card priority-${escHtml(prio)}${n.seen ? ' seen' : ''}${n.reminded ? ' reminded' : ''}${n.shareOpen ? ' expanded' : ''}" id="card-${escHtml(n.id)}">
      <div class="nc-header" onclick="toggleCard('${escHtml(n.id)}')">
        <div class="nc-header-left">
          <div class="nc-tag-row">
            <span class="nc-tag tag-${escHtml(n.cat)}">${escHtml(TAG_LABELS[n.cat] || 'Aviso')}</span>
            <span class="nc-room-badge"><i class="ti ti-door"></i> ${escHtml(n.roomName || 'Todas as salas')}</span>
            <span class="nc-author-role ${roleClass}">${escHtml(roleLabel)}</span>
            <span class="badge badge-reminder${n.reminded ? ' show' : ''}" id="rbadge-${escHtml(n.id)}">
              <i class="ti ti-bell" style="font-size:10px"></i> Lembrete
            </span>
            <span class="badge badge-seen${n.seen ? ' show' : ''}" id="sbadge-${escHtml(n.id)}">
              <i class="ti ti-eye" style="font-size:10px"></i> Visto
            </span>
          </div>
          <div class="nc-title" id="ntitle-${escHtml(n.id)}">${escHtml(n.title)}</div>
        </div>
        <i class="ti ti-chevron-down nc-chevron" id="chev-${escHtml(n.id)}"></i>
      </div>

      <div class="nc-body" id="body-${escHtml(n.id)}"${n.shareOpen ? ' style="display:block"' : ''}>
        <p>${escHtml(n.body)}</p>

        <div class="nc-actions">
          <button class="nc-btn${n.reminded ? ' reminder-on' : ''}" id="rbtn-${escHtml(n.id)}" onclick="toggleReminder('${escHtml(n.id)}')">
            <i class="ti ti-bell"></i>
            <span id="rlabel-${escHtml(n.id)}">${n.reminded ? 'Lembrete ativo' : 'Lembrar-me'}</span>
          </button>
          <button class="nc-btn${n.seen ? ' seen-on' : ''}" id="vbtn-${escHtml(n.id)}" onclick="toggleSeen('${escHtml(n.id)}')">
            <i class="ti ti-${n.seen ? 'eye-off' : 'eye'}" id="vicon-${escHtml(n.id)}"></i>
            <span id="vlabel-${escHtml(n.id)}">${n.seen ? 'Não visto' : 'Marcar visto'}</span>
          </button>
          <button class="nc-btn${n.shareOpen ? ' share-on' : ''}" id="shbtn-${escHtml(n.id)}" onclick="toggleShare('${escHtml(n.id)}')">
            <i class="ti ti-share"></i> Compartilhar
          </button>
          <button class="like-btn${n.liked ? ' liked' : ''}" id="lbtn-${escHtml(n.id)}" onclick="toggleLike('${escHtml(n.id)}')">
            <i class="ti ti-heart"></i> <span id="lcnt-${escHtml(n.id)}">${n.likes}</span>
          </button>
        </div>

        <div class="share-panel${n.shareOpen ? ' show' : ''}" id="share-${escHtml(n.id)}">
          <div class="share-panel-label">Compartilhar aviso via:</div>
          <div class="share-btns">
            <button class="share-opt" onclick="shareVia('whatsapp', '${escHtml(n.id)}')">
              <div class="share-icon"><i class="ti ti-brand-whatsapp icon-wa"></i></div>
              <span>WhatsApp</span>
            </button>
            <button class="share-opt" onclick="shareVia('telegram', '${escHtml(n.id)}')">
              <div class="share-icon"><i class="ti ti-brand-telegram icon-tg"></i></div>
              <span>Telegram</span>
            </button>
            <button class="share-opt" onclick="shareVia('twitter', '${escHtml(n.id)}')">
              <div class="share-icon"><i class="ti ti-brand-x icon-tw"></i></div>
              <span>X / Twitter</span>
            </button>
            <button class="share-opt" onclick="shareVia('email', '${escHtml(n.id)}')">
              <div class="share-icon"><i class="ti ti-mail icon-em"></i></div>
              <span>E-mail</span>
            </button>
          </div>
          <div class="copy-row">
            <input type="text" id="linkInput-${escHtml(n.id)}" value="${escHtml(fakeLink(n))}" readonly>
            <button class="copy-btn" id="copybtn-${escHtml(n.id)}" onclick="copyLink('${escHtml(n.id)}')">
              <i class="ti ti-copy"></i> Copiar
            </button>
          </div>
        </div>
      </div>

      <div class="nc-footer">
        <i class="ti ti-calendar"></i>${escHtml(n.date)}
        &nbsp;·&nbsp;<i class="ti ti-user"></i>${escHtml(n.author)}
        &nbsp;·&nbsp;<i class="ti ti-flag"></i>${escHtml(PRIORITY_LABELS[prio] || 'Informativo')}
      </div>
    </div>
  `;
  }).join('');

  updateStats();
}

function toggleCard(id) {
  const n = notices.find(x => String(x.id) === String(id));
  if (!n) return;
  const card = document.getElementById('card-' + id);
  const body = document.getElementById('body-' + id);
  const chev = document.getElementById('chev-' + id);
  const open = card.classList.contains('expanded');
  card.classList.toggle('expanded', !open);
  body.style.display = open ? 'none' : 'block';
  chev.style.transform = open ? '' : 'rotate(180deg)';
  if (open) { n.shareOpen = false; const sp = document.getElementById('share-' + id); if (sp) sp.classList.remove('show'); }
}

function toggleShare(id) {
  const n = notices.find(x => String(x.id) === String(id));
  if (!n) return;
  n.shareOpen = !n.shareOpen;
  document.getElementById('share-' + id)?.classList.toggle('show', n.shareOpen);
  document.getElementById('shbtn-' + id)?.classList.toggle('share-on', n.shareOpen);
}

function shareVia(platform, id) {
  const n = notices.find(x => String(x.id) === String(id));
  if (!n) return;
  const url = encodeURIComponent(fakeLink(n));
  const txt = encodeURIComponent('Aviso Biotech: ' + n.title);
  const map = {
    whatsapp: 'https://wa.me/?text=' + txt + '%20' + url,
    telegram: 'https://t.me/share/url?url=' + url + '&text=' + txt,
    twitter: 'https://twitter.com/intent/tweet?text=' + txt + '&url=' + url,
    email: 'mailto:?subject=' + txt + '&body=Confira%20este%20aviso%20do%20Biotech:%20' + url
  };
  window.open(map[platform], '_blank');
}

function copyLink(id) {
  const inp = document.getElementById('linkInput-' + id);
  const btn = document.getElementById('copybtn-' + id);
  if (!inp || !btn) return;
  inp.select();
  try { document.execCommand('copy'); } catch (e) {}
  btn.innerHTML = '<i class="ti ti-check"></i> Copiado!';
  btn.style.background = '#1a6b2f';
  showToast('Link copiado para a área de transferência!', 'green');
  setTimeout(() => { btn.innerHTML = '<i class="ti ti-copy"></i> Copiar'; btn.style.background = ''; }, 2200);
}

function toggleReminder(id) {
  const n = notices.find(x => String(x.id) === String(id));
  if (!n) return;
  n.reminded = !n.reminded;
  saveArchivePreferences();
  document.getElementById('rbtn-' + id)?.classList.toggle('reminder-on', n.reminded);
  const rl = document.getElementById('rlabel-' + id);
  if (rl) rl.textContent = n.reminded ? 'Lembrete ativo' : 'Lembrar-me';
  document.getElementById('rbadge-' + id)?.classList.toggle('show', n.reminded);
  document.getElementById('card-' + id)?.classList.toggle('reminded', n.reminded);
  showToast(n.reminded ? 'Lembrete ativado para este aviso!' : 'Lembrete removido.', n.reminded ? 'amber' : 'green');
  updateStats();
}

function toggleSeen(id) {
  const n = notices.find(x => String(x.id) === String(id));
  if (!n) return;
  n.seen = !n.seen;
  saveArchivePreferences();
  document.getElementById('vbtn-' + id)?.classList.toggle('seen-on', n.seen);
  const vl = document.getElementById('vlabel-' + id);
  if (vl) vl.textContent = n.seen ? 'Não visto' : 'Marcar visto';
  const vi = document.getElementById('vicon-' + id);
  if (vi) vi.className = 'ti ti-' + (n.seen ? 'eye-off' : 'eye');
  document.getElementById('sbadge-' + id)?.classList.toggle('show', n.seen);
  const card = document.getElementById('card-' + id);
  const title = document.getElementById('ntitle-' + id);
  card?.classList.toggle('seen', n.seen);
  if (title) {
    title.style.textDecoration = n.seen ? 'line-through' : '';
    title.style.color = n.seen ? 'var(--text-muted)' : '';
  }
  showToast(n.seen ? 'Aviso marcado como visto!' : 'Marcado como não visto.', 'green');
  updateStats();
}

function toggleLike(id) {
  const n = notices.find(x => String(x.id) === String(id));
  if (!n) return;
  n.liked = !n.liked;
  saveArchivePreferences();
  n.likes += n.liked ? 1 : -1;
  document.getElementById('lbtn-' + id)?.classList.toggle('liked', n.liked);
  const lc = document.getElementById('lcnt-' + id);
  if (lc) lc.textContent = n.likes;
}

function showToast(msg, type) {
  const t = document.getElementById('toast');
  const tm = document.getElementById('toastMsg');
  if (!t || !tm) return;
  tm.textContent = msg;
  t.className = 'toast show ' + (type || 'green');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    activeFilter = this.dataset.cat;
    renderNotices();
  });
});

document.querySelectorAll('.room-pill').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.room-pill').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    activeRoom = this.dataset.room;
    renderNotices();
  });
});

document.getElementById('searchInput')?.addEventListener('input', renderNotices);

document.getElementById('notifBtn')?.addEventListener('click', function () {
  const dot = document.getElementById('notifDot');
  if (dot) dot.style.display = 'none';
  showToast('Você consultou as notificações das salas.', 'green');
});

// Permissões de publicação: somente Professores, Alunos Autorizados e Grêmio
(async function initBlogPermissionsAndSync() {
  const profile = window.BioProfile;
  const DB = window.BioDB;
  if (!profile) return;

  const canWrite = profile.role === 'teacher' || profile.blogRole === 'student_authorized' || profile.blogRole === 'gremio';
  const authorRole = profile.role === 'teacher' ? 'professor' : (profile.blogRole || '');

  // Sincroniza salas reais do Firestore se disponíveis
  if (DB?.listStudentClasses) {
    try {
      const rooms = await DB.listStudentClasses();
      if (rooms.length) {
        const bar = document.getElementById('roomFilterBar');
        const select = document.getElementById('postRoom');
        if (bar) {
          bar.innerHTML = `<span class="room-filter-label"><i class="ti ti-door"></i> Sala:</span>
            <button type="button" class="room-pill active" data-room="todas">Todas as salas</button>
            <button type="button" class="room-pill" data-room="geral">Geral</button>` +
            rooms.map(r => `<button type="button" class="room-pill" data-room="${escHtml(r.id)}">${escHtml(r.name)}</button>`).join('');
          bar.querySelectorAll('.room-pill').forEach(btn => {
            btn.addEventListener('click', function () {
              bar.querySelectorAll('.room-pill').forEach(b => b.classList.remove('active'));
              this.classList.add('active');
              activeRoom = this.dataset.room;
              renderNotices();
            });
          });
        }
        if (select) {
          select.innerHTML = `<option value="geral">Todas as salas (Geral)</option>` +
            rooms.map(r => `<option value="${escHtml(r.id)}">${escHtml(r.name)}</option>`).join('');
        }
      }
    } catch (e) { console.warn('Salas remotas indisponíveis:', e); }
  }

  // Carrega posts reais publicados no Firestore
  if (DB?.listBlogPosts) {
    try {
      const remotePosts = await DB.listBlogPosts();
      if (remotePosts.length) {
        const mapped = remotePosts.map(rp => ({
          id: rp.id,
          cat: rp.category || 'info',
          priority: rp.priority || 'normal',
          roomId: rp.roomId || 'geral',
          roomName: rp.roomName || 'Todas as salas',
          authorRole: rp.authorGroup || 'professor',
          title: rp.title,
          author: rp.authorName || 'Equipe BioTech',
          date: rp.createdAt?.toDate?.()?.toLocaleDateString('pt-BR') || 'Recente',
          place: rp.place || 'Portal BioTech',
          body: rp.body,
          likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
        }));
        notices = [...mapped, ...notices];
        applySavedPreferences();
        renderNotices();
      }
    } catch (e) { console.warn('Publicações remotas indisponíveis:', e); }
  }

  if (canWrite) {
    const quickBar = document.getElementById('teacherBlogQuickBar');
    const heroBtn = document.getElementById('heroNewArticleBtn');
    const box = document.getElementById('blogPublisherBox');
    const toggleBtn = document.getElementById('togglePublisherBtn');
    const form = document.getElementById('blogPostForm');
    const badge = document.getElementById('publisherRoleBadge');
    const info = document.getElementById('publisherAuthorInfo');

    if (quickBar) quickBar.style.display = 'flex';
    if (box) box.style.display = 'block';

    heroBtn?.addEventListener('click', () => {
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (form && form.style.display !== 'block') {
        form.style.display = 'block';
        if (toggleBtn) toggleBtn.innerHTML = '<i class="ti ti-x"></i> Fechar editor';
      }
      setTimeout(() => document.getElementById('postTitle')?.focus(), 350);
    });
    if (badge) badge.textContent = ROLE_LABELS[authorRole] || 'Autorizado';
    if (info) info.textContent = `Publicando como ${profile.name} (${ROLE_LABELS[authorRole]})`;

    toggleBtn?.addEventListener('click', () => {
      if (!form) return;
      const open = form.style.display === 'block';
      form.style.display = open ? 'none' : 'block';
      toggleBtn.innerHTML = open ? '<i class="ti ti-pencil-plus"></i> Novo artigo / aviso' : '<i class="ti ti-x"></i> Fechar editor';
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('postTitle').value.trim();
      const body = document.getElementById('postBody').value.trim();
      const roomSel = document.getElementById('postRoom');
      const roomId = roomSel.value;
      const roomName = roomSel.options[roomSel.selectedIndex]?.text || 'Todas as salas';
      const priority = document.getElementById('postPriority').value;
      const category = document.getElementById('postCategory').value;

      if (!title || !body) return;
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      try {
        if (DB?.createBlogPost) {
          await DB.createBlogPost({
            title, body, category, priority, roomId, roomName,
            authorGroup: authorRole, authorName: profile.name
          });
        }
        notices.unshift({
          id: 'post-' + Date.now(),
          cat: category, priority, roomId, roomName,
          authorRole, title, author: profile.name,
          date: new Date().toLocaleDateString('pt-BR'),
          place: roomName, body,
          likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
        });
        form.reset();
        form.style.display = 'none';
        if (toggleBtn) toggleBtn.innerHTML = '<i class="ti ti-pencil-plus"></i> Novo artigo / aviso';
        renderNotices();
        showToast('Aviso publicado com sucesso no mural!', 'green');
      } catch (err) {
        showToast('Erro ao publicar aviso: ' + err.message, 'amber');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
})();

renderNotices();
