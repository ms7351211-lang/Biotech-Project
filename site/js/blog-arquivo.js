const TAG_LABELS = { urgente: 'Urgente', info: 'Estudo', evento: 'Evento', lab: 'Laboratório' };

let notices = [
  {
    id: 1, cat: 'urgente',
    title: 'Prazo de entrega do trabalho de Biologia Celular',
    author: 'Prof.ª Ana Lúcia', date: '10 jun 2026', place: 'Portal acadêmico',
    body: 'O prazo final para entrega do trabalho sobre divisão celular foi antecipado para sexta-feira, 20/06. Verifique as diretrizes atualizadas no portal acadêmico e certifique-se de seguir as normas ABNT.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 2, cat: 'evento',
    title: 'Semana de Biotecnologia — inscrições abertas',
    author: 'Coordenação', date: '9 jun 2026', place: 'Auditório Principal',
    body: 'A 3ª edição da Semana de Biotecnologia acontecerá de 24 a 28 de junho com palestras, workshops e feira de projetos. Vagas limitadas — inscreva-se pelo portal antes de 18/06.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 3, cat: 'info',
    title: 'Lista de exercícios de Genética disponível',
    author: 'Prof. Marcos Vieira', date: '8 jun 2026', place: 'Plataforma online',
    body: 'A nova lista sobre hereditariedade e probabilidade genética está disponível na plataforma. Resolução até 25/06. Dúvidas podem ser enviadas pelo fórum da disciplina.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 4, cat: 'lab',
    title: 'Aula prática de microbiologia confirmada',
    author: 'Coordenação de Lab', date: '7 jun 2026', place: 'Lab 03 — 14h',
    body: 'A aula de laboratório está confirmada para segunda-feira às 14h no Lab 03. Traga jaleco, óculos de proteção e luvas. Leia o manual de segurança antes da aula.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id: 5, cat: 'lab',
    title: 'Aula práticano laboratorio confirmada',
    author: 'Coordenação de Lab', date: '19 jul 2025', place: 'Lab 05 — 10h',
    body: 'A aula de laboratório está confirmada para Quarta-feira às 10h no Lab 05. Traga jaleco, óculos de proteção e luvas. Leia o manual de segurança antes da aula.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id:6, cat: 'evento',
    title: 'Passeio no Parque da Ciencia',
    author: 'Coordenação de Lab', date: '28 abril 2026', place: '09hr-11hr',
    body: 'Passeio ao Parque da Ciencia está confirmada para Sexta-feira às 09h-11hr no Instituto Butantan. Traga lanche, blusa de frio e nao esquecam a garrafa de agua!',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  },
  {
    id:7, cat: 'urgente',
    title: 'Prazo de Entrega do Trabalho de Biofisica ',
    author: 'Coordenação de Lab', date: '14 jun 2026', place: 'Portal acadêmico',
    body: 'O prazo final para entrega do trabalho sobre Biofisica. Verifique as diretrizes atualizadas no portal acadêmico e certifique-se de seguir as normas ABNT.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false
  }
];

// Preferências de leitura exclusivamente locais; não alteram dados acadêmicos no Firebase.
try {
  const saved = JSON.parse(localStorage.getItem('biotech_blog_acervo_estado') || '{}');
  for (const n of notices) {
    n.seen = Boolean(saved[n.id]?.seen);
    n.reminded = Boolean(saved[n.id]?.reminded);
    n.liked = Boolean(saved[n.id]?.liked);
    n.likes = n.liked ? 1 : 0;
  }
} catch (error) { console.warn('Preferências do acervo indisponíveis:', error); }
function saveArchivePreferences() {
  try {
    localStorage.setItem('biotech_blog_acervo_estado', JSON.stringify(Object.fromEntries(notices.map(n => [n.id, {seen:n.seen, reminded:n.reminded, liked:n.liked}]))));
  } catch (error) { console.warn('Não foi possível salvar preferências do acervo:', error); }
}
let activeFilter = 'todos';

function fakeLink(n) { return new URL('blog.html#card-' + n.id, window.location.href).href; }

function updateStats() {
  document.getElementById('sTotal').textContent = notices.length;
  document.getElementById('sUrg').textContent   = notices.filter(n => n.cat === 'urgente').length;
  document.getElementById('sVistos').textContent = notices.filter(n => n.seen).length;
  document.getElementById('sLembretes').textContent = notices.filter(n => n.reminded).length;
}

function renderNotices() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const list = document.getElementById('noticeList');

  const filtered = notices.filter(n => {
    if (activeFilter === 'lembrete')   return n.reminded;
    if (activeFilter === 'nao-vistos') return !n.seen;
    const matchCat = activeFilter === 'todos' || n.cat === activeFilter;
    const matchQ   = !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.author.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state"><i class="ti ti-search"></i>Nenhum aviso encontrado para esse filtro.</div>`;
    updateStats(); return;
  }

  list.innerHTML = filtered.map(n => `
    <div class="notice-card${n.seen ? ' seen' : ''}${n.reminded ? ' reminded' : ''}${n.shareOpen ? ' expanded' : ''}" id="card-${n.id}">

      <div class="nc-header" onclick="toggleCard(${n.id})">
        <div class="nc-header-left">
          <div class="nc-tag-row">
            <span class="nc-tag tag-${n.cat}">${TAG_LABELS[n.cat]}</span>
            <span class="badge badge-reminder${n.reminded ? ' show' : ''}" id="rbadge-${n.id}">
              <i class="ti ti-bell" style="font-size:10px"></i> Lembrete
            </span>
            <span class="badge badge-seen${n.seen ? ' show' : ''}" id="sbadge-${n.id}">
              <i class="ti ti-eye" style="font-size:10px"></i> Visto
            </span>
          </div>
          <div class="nc-title" id="ntitle-${n.id}">${n.title}</div>
        </div>
        <i class="ti ti-chevron-down nc-chevron" id="chev-${n.id}"></i>
      </div>

      <div class="nc-body" id="body-${n.id}"${n.shareOpen ? ' style="display:block"' : ''}>
        <p>${n.body}</p>

        <div class="nc-actions">
          <button class="nc-btn${n.reminded ? ' reminder-on' : ''}" id="rbtn-${n.id}" onclick="toggleReminder(${n.id})">
            <i class="ti ti-bell"></i>
            <span id="rlabel-${n.id}">${n.reminded ? 'Lembrete ativo' : 'Lembrar-me'}</span>
          </button>
          <button class="nc-btn${n.seen ? ' seen-on' : ''}" id="vbtn-${n.id}" onclick="toggleSeen(${n.id})">
            <i class="ti ti-${n.seen ? 'eye-off' : 'eye'}" id="vicon-${n.id}"></i>
            <span id="vlabel-${n.id}">${n.seen ? 'Não visto' : 'Marcar visto'}</span>
          </button>
          <button class="nc-btn${n.shareOpen ? ' share-on' : ''}" id="shbtn-${n.id}" onclick="toggleShare(${n.id})">
            <i class="ti ti-share"></i> Compartilhar
          </button>
          <button class="like-btn${n.liked ? ' liked' : ''}" id="lbtn-${n.id}" onclick="toggleLike(${n.id})">
            <i class="ti ti-heart"></i> <span id="lcnt-${n.id}">${n.likes}</span>
          </button>
        </div>

        <div class="share-panel${n.shareOpen ? ' show' : ''}" id="share-${n.id}">
          <div class="share-panel-label">Compartilhar aviso via:</div>
          <div class="share-btns">
            <button class="share-opt" onclick="shareVia('whatsapp', ${n.id})">
              <div class="share-icon"><i class="ti ti-brand-whatsapp icon-wa"></i></div>
              <span>WhatsApp</span>
            </button>
            <button class="share-opt" onclick="shareVia('telegram', ${n.id})">
              <div class="share-icon"><i class="ti ti-brand-telegram icon-tg"></i></div>
              <span>Telegram</span>
            </button>
            <button class="share-opt" onclick="shareVia('twitter', ${n.id})">
              <div class="share-icon"><i class="ti ti-brand-x icon-tw"></i></div>
              <span>X / Twitter</span>
            </button>
            <button class="share-opt" onclick="shareVia('email', ${n.id})">
              <div class="share-icon"><i class="ti ti-mail icon-em"></i></div>
              <span>E-mail</span>
            </button>
          </div>
          <div class="copy-row">
            <input type="text" id="linkInput-${n.id}" value="${fakeLink(n)}" readonly>
            <button class="copy-btn" id="copybtn-${n.id}" onclick="copyLink(${n.id})">
              <i class="ti ti-copy"></i> Copiar
            </button>
          </div>
        </div>
      </div>

      <div class="nc-footer">
        <i class="ti ti-calendar"></i>${n.date}
        &nbsp;·&nbsp;<i class="ti ti-user"></i>${n.author}
        &nbsp;·&nbsp;<i class="ti ti-map-pin"></i>${n.place}
      </div>
    </div>
  `).join('');

  updateStats();
}

function toggleCard(id) {
  const n    = notices.find(x => x.id === id);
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
  const n = notices.find(x => x.id === id);
  n.shareOpen = !n.shareOpen;
  document.getElementById('share-' + id).classList.toggle('show', n.shareOpen);
  document.getElementById('shbtn-' + id).classList.toggle('share-on', n.shareOpen);
}

function shareVia(platform, id) {
  const n   = notices.find(x => x.id === id);
  const url = encodeURIComponent(fakeLink(n));
  const txt = encodeURIComponent('Aviso Biotech: ' + n.title);
  const map = {
    whatsapp: 'https://wa.me/?text=' + txt + '%20' + url,
    telegram: 'https://t.me/share/url?url=' + url + '&text=' + txt,
    twitter:  'https://twitter.com/intent/tweet?text=' + txt + '&url=' + url,
    email:    'mailto:?subject=' + txt + '&body=Confira%20este%20aviso%20do%20Biotech:%20' + url
  };
  window.open(map[platform], '_blank');
}

function copyLink(id) {
  const inp = document.getElementById('linkInput-' + id);
  const btn = document.getElementById('copybtn-' + id);
  inp.select();
  try { document.execCommand('copy'); } catch (e) {}
  btn.innerHTML = '<i class="ti ti-check"></i> Copiado!';
  btn.style.background = '#1a6b2f';
  showToast('Link copiado para a área de transferência!', 'green');
  setTimeout(() => { btn.innerHTML = '<i class="ti ti-copy"></i> Copiar'; btn.style.background = ''; }, 2200);
}

function toggleReminder(id) {
  const n = notices.find(x => x.id === id);
  n.reminded = !n.reminded;
  saveArchivePreferences();
  document.getElementById('rbtn-' + id).classList.toggle('reminder-on', n.reminded);
  document.getElementById('rlabel-' + id).textContent = n.reminded ? 'Lembrete ativo' : 'Lembrar-me';
  document.getElementById('rbadge-' + id).classList.toggle('show', n.reminded);
  document.getElementById('card-' + id).classList.toggle('reminded', n.reminded);
  showToast(n.reminded ? 'Lembrete ativado para este aviso!' : 'Lembrete removido.', n.reminded ? 'amber' : 'green');
  updateStats();
}

function toggleSeen(id) {
  const n = notices.find(x => x.id === id);
  n.seen = !n.seen;
  saveArchivePreferences();
  document.getElementById('vbtn-' + id).classList.toggle('seen-on', n.seen);
  document.getElementById('vlabel-' + id).textContent = n.seen ? 'Não visto' : 'Marcar visto';
  document.getElementById('vicon-' + id).className = 'ti ti-' + (n.seen ? 'eye-off' : 'eye');
  document.getElementById('sbadge-' + id).classList.toggle('show', n.seen);
  const card  = document.getElementById('card-' + id);
  const title = document.getElementById('ntitle-' + id);
  card.classList.toggle('seen', n.seen);
  title.style.textDecoration = n.seen ? 'line-through' : '';
  title.style.color = n.seen ? 'var(--text-muted)' : '';
  showToast(n.seen ? 'Aviso marcado como visto!' : 'Marcado como não visto.', 'green');
  updateStats();
}

function toggleLike(id) {
  const n = notices.find(x => x.id === id);
  n.liked = !n.liked;
  saveArchivePreferences();
  n.likes += n.liked ? 1 : -1;
  document.getElementById('lbtn-' + id).classList.toggle('liked', n.liked);
  document.getElementById('lcnt-' + id).textContent = n.likes;
}

function showToast(msg, type) {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.className = 'toast show ' + (type || 'green');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

function setNav(el) {
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  el.classList.add('active');
}

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    activeFilter = this.dataset.cat;
    renderNotices();
  });
});

document.getElementById('searchInput').addEventListener('input', renderNotices);

document.getElementById('notifBtn').addEventListener('click', function () {
  document.getElementById('notifDot').style.display = 'none';
  showToast('Você consultou as notificações do acervo.', 'green');
});

renderNotices();