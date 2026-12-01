const TAG_LABELS = { urgente: 'Urgente', info: 'Estudo', evento: 'Evento', lab: 'Laboratório' };
const ROLE_LABELS = { professor: 'Professor(a)', gremio: 'Grêmio Estudantil', student_authorized: 'Aluno(a) Autorizado(a)' };

let notices = [
  {
    id: 1, cat: 'urgente', roomId: 'geral', roomName: '',
    title: 'Prazo de entrega do trabalho de Biologia Celular',
    author: 'Prof.ª Ana Lúcia', date: '10 jun 2026', place: 'Portal acadêmico',
    body: 'O prazo final para entrega do trabalho sobre divisão celular foi antecipado para sexta-feira, 20/06. Verifique as diretrizes atualizadas no portal acadêmico e certifique-se de seguir as normas ABNT.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  },
  {
    id: 2, cat: 'evento', roomId: 'geral', roomName: '',
    title: 'Semana de Biotecnologia — inscrições abertas',
    author: 'Coordenação', date: '9 jun 2026', place: 'Auditório Principal',
    body: 'A 3ª edição da Semana de Biotecnologia acontecerá de 24 a 28 de junho com palestras, workshops e feira de projetos. Vagas limitadas — inscreva-se pelo portal antes de 18/06.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  },
  {
    id: 3, cat: 'info', roomId: 'geral', roomName: '',
    title: 'Lista de exercícios de Genética disponível',
    author: 'Prof. Marcos Vieira', date: '8 jun 2026', place: 'Plataforma online',
    body: 'A nova lista sobre hereditariedade e probabilidade genética está disponível na plataforma. Resolução até 25/06. Dúvidas podem ser enviadas pelo fórum da disciplina.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  },
  {
    id: 4, cat: 'lab', roomId: 'geral', roomName: '',
    title: 'Aula prática de microbiologia confirmada',
    author: 'Coordenação de Lab', date: '7 jun 2026', place: 'Lab 03 — 14h',
    body: 'A aula de laboratório está confirmada para segunda-feira às 14h no Lab 03. Traga jaleco, óculos de proteção e luvas. Leia o manual de segurança antes da aula.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  },
  {
    id: 5, cat: 'lab', roomId: 'geral', roomName: '',
    title: 'Aula prática no laboratório confirmada',
    author: 'Coordenação de Lab', date: '19 jul 2025', place: 'Lab 05 — 10h',
    body: 'A aula de laboratório está confirmada para Quarta-feira às 10h no Lab 05. Traga jaleco, óculos de proteção e luvas. Leia o manual de segurança antes da aula.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  },
  {
    id: 6, cat: 'evento', roomId: 'geral', roomName: '',
    title: 'Passeio no Parque da Ciência',
    author: 'Coordenação de Lab', date: '28 abril 2026', place: '09hr-11hr',
    body: 'Passeio ao Parque da Ciência está confirmado para Sexta-feira às 09h-11hr no Instituto Butantan. Traga lanche, blusa de frio e não esqueçam a garrafa de água!',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  },
  {
    id: 7, cat: 'urgente', roomId: 'geral', roomName: '',
    title: 'Prazo de Entrega do Trabalho de Biofísica',
    author: 'Coordenação de Lab', date: '14 jun 2026', place: 'Portal acadêmico',
    body: 'O prazo final para entrega do trabalho sobre Biofísica. Verifique as diretrizes atualizadas no portal acadêmico e certifique-se de seguir as normas ABNT.',
    likes: 0, liked: false, reminded: false, seen: false, shareOpen: false, isRemote: false
  }
];

let activeFilter = 'todos';
let activeRoomFilter = 'todas';

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getHiddenIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem('biotech_blog_hidden_ids') || '[]').map(String));
  } catch { return new Set(); }
}

function hideLocalNoticeId(id) {
  try {
    const s = getHiddenIds();
    s.add(String(id));
    localStorage.setItem('biotech_blog_hidden_ids', JSON.stringify([...s]));
  } catch {}
}

function applySavedPreferences() {
  try {
    const hidden = getHiddenIds();
    notices = notices.filter(n => !hidden.has(String(n.id)));
    const saved = JSON.parse(localStorage.getItem('biotech_blog_acervo_estado') || '{}');
    for (const n of notices) {
      n.seen = Boolean(saved[n.id]?.seen);
      n.reminded = Boolean(saved[n.id]?.reminded);
      n.liked = Boolean(saved[n.id]?.liked);
      n.likes = n.liked ? 1 : 0;
    }
  } catch (error) { console.warn('Preferências do acervo indisponíveis:', error); }
}

function saveArchivePreferences() {
  try {
    localStorage.setItem('biotech_blog_acervo_estado', JSON.stringify(Object.fromEntries(notices.map(n => [n.id, { seen: n.seen, reminded: n.reminded, liked: n.liked }]))));
  } catch (error) { console.warn('Não foi possível salvar preferências do acervo:', error); }
}

applySavedPreferences();

function fakeLink(n) { return new URL('blog.html#card-' + n.id, window.location.href).href; }

function updateStats() {
  const visible = getVisibleNotices();
  const sTotal = document.getElementById('sTotal');
  const sUrg = document.getElementById('sUrg');
  const sVistos = document.getElementById('sVistos');
  const sLembretes = document.getElementById('sLembretes');
  if (sTotal) sTotal.textContent = visible.length;
  if (sUrg) sUrg.textContent = visible.filter(n => n.cat === 'urgente').length;
  if (sVistos) sVistos.textContent = visible.filter(n => n.seen).length;
  if (sLembretes) sLembretes.textContent = visible.filter(n => n.reminded).length;
}

function getVisibleNotices() {
  const profile = window.BioProfile;
  const isTeacher = profile?.role === 'teacher';
  const studentRoom = profile?.classId || '';
  return notices.filter(n => {
    if (isTeacher) {
      if (activeRoomFilter === 'todas') return true;
      if (activeRoomFilter === 'geral') return !n.roomId || n.roomId === 'geral';
      return n.roomId === activeRoomFilter;
    }
    if (!n.roomId || n.roomId === 'geral') return true;
    return studentRoom && n.roomId === studentRoom;
  });
}

function renderNotices() {
  const searchEl = document.getElementById('searchInput');
  const q = searchEl ? searchEl.value.toLowerCase() : '';
  const list = document.getElementById('noticeList');
  if (!list) return;

  const isTeacher = window.BioProfile?.role === 'teacher';
  const baseList = getVisibleNotices();

  const filtered = baseList.filter(n => {
    if (activeFilter === 'lembrete') return n.reminded;
    if (activeFilter === 'nao-vistos') return !n.seen;
    const matchCat = activeFilter === 'todos' || n.cat === activeFilter;
    const matchQ = !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.author.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state"><i class="ti ti-search"></i>Nenhum aviso encontrado para esse filtro.</div>`;
    updateStats();
    return;
  }

  list.innerHTML = filtered.map(n => {
    const idStr = String(n.id);
    const idAttr = escHtml(idStr);
    const impClass = 'imp-' + escHtml(n.cat || 'info');
    return `
    <div class="notice-card ${impClass}${n.seen ? ' seen' : ''}${n.reminded ? ' reminded' : ''}${n.shareOpen ? ' expanded' : ''}" id="card-${idAttr}">

      <div class="nc-header" onclick="toggleCard('${idAttr}')">
        <div class="nc-header-left">
          <div class="nc-tag-row">
            ${n.roomName ? `<span class="nc-room-tag">${escHtml(n.roomName)}</span>` : ''}
            <span class="badge badge-reminder${n.reminded ? ' show' : ''}" id="rbadge-${idAttr}">
              <i class="ti ti-bell" style="font-size:10px"></i> Lembrete
            </span>
            <span class="badge badge-seen${n.seen ? ' show' : ''}" id="sbadge-${idAttr}">
              <i class="ti ti-eye" style="font-size:10px"></i> Visto
            </span>
          </div>
          <div class="nc-title" id="ntitle-${idAttr}">${escHtml(n.title)}</div>
        </div>
        <i class="ti ti-chevron-down nc-chevron" id="chev-${idAttr}"></i>
      </div>

      <div class="nc-body" id="body-${idAttr}"${n.shareOpen ? ' style="display:block"' : ''}>
        <p>${escHtml(n.body)}</p>

        <div class="nc-actions">
          <button class="nc-btn${n.reminded ? ' reminder-on' : ''}" id="rbtn-${idAttr}" onclick="toggleReminder('${idAttr}')">
            <i class="ti ti-bell"></i>
            <span id="rlabel-${idAttr}">${n.reminded ? 'Lembrete ativo' : 'Lembrar-me'}</span>
          </button>
          <button class="nc-btn${n.seen ? ' seen-on' : ''}" id="vbtn-${idAttr}" onclick="toggleSeen('${idAttr}')">
            <i class="ti ti-${n.seen ? 'eye-off' : 'eye'}" id="vicon-${idAttr}"></i>
            <span id="vlabel-${idAttr}">${n.seen ? 'Não visto' : 'Marcar visto'}</span>
          </button>
          <button class="nc-btn${n.shareOpen ? ' share-on' : ''}" id="shbtn-${idAttr}" onclick="toggleShare('${idAttr}')">
            <i class="ti ti-share"></i> Compartilhar
          </button>
          ${isTeacher ? `<button class="nc-btn delete-post-btn" onclick="deleteNotice('${idAttr}')">
            <i class="ti ti-trash"></i> Excluir artigo
          </button>` : ''}
          <button class="like-btn${n.liked ? ' liked' : ''}" id="lbtn-${idAttr}" onclick="toggleLike('${idAttr}')">
            <i class="ti ti-heart"></i> <span id="lcnt-${idAttr}">${n.likes}</span>
          </button>
        </div>

        <div class="share-panel${n.shareOpen ? ' show' : ''}" id="share-${idAttr}">
          <div class="share-panel-label">Compartilhar aviso via:</div>
          <div class="share-btns">
            <button class="share-opt" onclick="shareVia('whatsapp', '${idAttr}')">
              <div class="share-icon"><i class="ti ti-brand-whatsapp icon-wa"></i></div>
              <span>WhatsApp</span>
            </button>
            <button class="share-opt" onclick="shareVia('telegram', '${idAttr}')">
              <div class="share-icon"><i class="ti ti-brand-telegram icon-tg"></i></div>
              <span>Telegram</span>
            </button>
            <button class="share-opt" onclick="shareVia('twitter', '${idAttr}')">
              <div class="share-icon"><i class="ti ti-brand-x icon-tw"></i></div>
              <span>X / Twitter</span>
            </button>
            <button class="share-opt" onclick="shareVia('email', '${idAttr}')">
              <div class="share-icon"><i class="ti ti-mail icon-em"></i></div>
              <span>E-mail</span>
            </button>
          </div>
          <div class="copy-row">
            <input type="text" id="linkInput-${idAttr}" value="${escHtml(fakeLink(n))}" readonly>
            <button class="copy-btn" id="copybtn-${idAttr}" onclick="copyLink('${idAttr}')">
              <i class="ti ti-copy"></i> Copiar
            </button>
          </div>
        </div>
      </div>

      <div class="nc-footer">
        <i class="ti ti-calendar"></i>${escHtml(n.date)}
        &nbsp;·&nbsp;<i class="ti ti-user"></i>${escHtml(n.author)}
        &nbsp;·&nbsp;<i class="ti ti-map-pin"></i>${escHtml(n.place)}
      </div>
    </div>
  `;
  }).join('');

  updateStats();
}

async function deleteNotice(id) {
  if (window.BioProfile?.role !== 'teacher') return;
  const idx = notices.findIndex(x => String(x.id) === String(id));
  if (idx === -1) return;
  const target = notices[idx];
  if (!confirm(`Deseja realmente excluir "${target.title}"?`)) return;

  try {
    if (target.isRemote && window.BioDB?.deleteBlogPost) {
      await window.BioDB.deleteBlogPost(String(target.id));
    } else {
      hideLocalNoticeId(target.id);
    }
    notices.splice(idx, 1);
    saveArchivePreferences();
    renderNotices();
    showToast('Artigo/aviso excluído com sucesso.', 'green');
  } catch (err) {
    showToast('Não foi possível excluir: ' + err.message, 'amber');
  }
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
  if (chev) chev.style.transform = open ? '' : 'rotate(180deg)';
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

function updateBlogTabContent() {
  const faqMode = activeFilter === 'faq';
  const faqSection = document.getElementById('faqSection');
  const noticeList = document.getElementById('noticeList');
  const contentLabel = document.getElementById('blogContentLabel');
  if (faqSection) faqSection.style.display = faqMode ? 'grid' : 'none';
  if (noticeList) noticeList.style.display = faqMode ? 'none' : '';
  if (contentLabel) contentLabel.textContent = faqMode ? 'Perguntas e respostas' : 'Avisos do acervo';
  const searchWrap = document.querySelector('.search-wrap');
  if (searchWrap) searchWrap.style.display = faqMode ? 'none' : '';
}

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    activeFilter = this.dataset.cat;
    updateBlogTabContent();
    if (activeFilter === 'faq') renderFaqQuestions();
    else renderNotices();
  });
});

let faqQuestionsCache = [];
function renderFaqQuestions() {
  const wrap = document.getElementById('faqList');
  if (!wrap) return;
  const profile = window.BioProfile;
  const isTeacher = profile?.role === 'teacher';
  const questionForm = document.getElementById('faqQuestionForm');
  if (questionForm) questionForm.style.display = isTeacher ? 'none' : 'grid';
  const searchTerm = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
  const filtered = faqQuestionsCache.filter(q => !searchTerm || `${q.title||''} ${q.body||''} ${q.answer||''}`.toLowerCase().includes(searchTerm));
  if (!filtered.length) { wrap.innerHTML = '<div class="empty-state">Nenhuma dúvida enviada ainda.</div>'; return; }
  wrap.innerHTML = filtered.map(q => `<article class="faq-item"><h4>${escHtml(q.title||'Dúvida')}</h4><div class="faq-question-meta">Pergunta de ${escHtml(q.authorName||'Aluno')}</div><p>${escHtml(q.body||'')}</p>${q.answer ? `<div class="faq-answer"><div class="faq-answer-label">Resposta de ${escHtml(q.answerBy||'Professor(a)')}</div><p>${escHtml(q.answer)}</p></div>` : `<div class="faq-answer"><div class="faq-answer-label">Ainda sem resposta</div>${isTeacher ? `<form class="faq-answer-form" data-question="${escHtml(q.id)}"><textarea maxlength="3000" rows="3" placeholder="Digite a resposta do professor" required></textarea><button type="submit">Responder</button></form>` : '<p>Um professor poderá responder em breve.</p>'}</div>`}</article>`).join('');
  wrap.querySelectorAll('.faq-answer-form').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault(); const id=form.dataset.question; const value=form.querySelector('textarea').value.trim(); if(!value)return;
    const btn=form.querySelector('button'); btn.disabled=true;
    try { await window.BioDB.answerBlogQuestion(id,value,profile?.name); await loadFaqQuestions(); showToast('Resposta publicada.','green'); }
    catch(err){ showToast('Não foi possível responder: '+err.message,'amber'); btn.disabled=false; }
  }));
}
async function loadFaqQuestions() {
  try { faqQuestionsCache = await window.BioDB.listBlogQuestions(); renderFaqQuestions(); }
  catch(err) { const wrap=document.getElementById('faqList'); if(wrap)wrap.innerHTML='<div class="empty-state">Não foi possível carregar as dúvidas. Verifique sua conexão.</div>'; }
}
document.getElementById('faqQuestionForm')?.addEventListener('submit', async e => {
  e.preventDefault(); const title=document.getElementById('faqQuestionTitle').value.trim(); const body=document.getElementById('faqQuestionBody').value.trim(); if(!title)return;
  const form=e.currentTarget; const btn=form.querySelector('button'); btn.disabled=true;
  try { await window.BioDB.createBlogQuestion({title,body}); form.reset(); await loadFaqQuestions(); showToast('Dúvida enviada aos professores!','green'); }
  catch(err){ showToast('Não foi possível enviar: '+err.message,'amber'); }
  finally{ btn.disabled=false; }
});

document.getElementById('searchInput')?.addEventListener('input', () => activeFilter === 'faq' ? renderFaqQuestions() : renderNotices());

document.getElementById('notifBtn')?.addEventListener('click', function () {
  const dot = document.getElementById('notifDot');
  if (dot) dot.style.display = 'none';
  showToast('Você consultou as notificações do acervo.', 'green');
});

(async function initBlogSyncAndPermissions() {
  const profile = window.BioProfile;
  const DB = window.BioDB;
  if (!profile) { renderNotices(); if (window.BioDB?.listBlogQuestions) loadFaqQuestions(); return; }

  const isTeacher = profile.role === 'teacher';
  const canWrite = isTeacher || profile.blogRole === 'student_authorized' || profile.blogRole === 'gremio';
  const authorRole = isTeacher ? 'professor' : (profile.blogRole || '');

  // Para professores: carrega salas (Sala 1, Sala 2, Sala 3...) para navegar pelos posts de cada sala e publicar
  if (isTeacher && DB?.listClasses) {
    try {
      const rooms = await DB.listClasses(profile.uid);
      rooms.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

      const select = document.getElementById('postRoom');
      if (select) {
        select.innerHTML = `<option value="geral">Todas as salas (Geral)</option>` +
          rooms.map(r => `<option value="${escHtml(r.id)}">${escHtml(r.name)}</option>`).join('');
      }

      const filterBar = document.getElementById('teacherRoomFilter');
      const pillsWrap = document.getElementById('teacherRoomFilterPills');
      if (filterBar && pillsWrap) {
        filterBar.style.display = 'flex';
        const roomPills = [
          { id: 'todas', label: 'Todas' },
          ...rooms.map((r, index) => ({
            id: r.id,
            label: (String(r.name || '').match(/^sala\s*(\d+)/i) ? `Sala ${String(r.name).match(/^sala\s*(\d+)/i)[1]}` : (r.name || `Sala ${index + 1}`))
          }))
        ];
        pillsWrap.innerHTML = roomPills.map(rp =>
          `<button type="button" class="room-filter-pill${activeRoomFilter === rp.id ? ' active' : ''}" data-room="${escHtml(rp.id)}">${escHtml(rp.label)}</button>`
        ).join('');
        pillsWrap.querySelectorAll('.room-filter-pill').forEach(btn => {
          btn.addEventListener('click', () => {
            pillsWrap.querySelectorAll('.room-filter-pill').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeRoomFilter = btn.dataset.room;
            renderNotices();
          });
        });
      }
    } catch (e) { console.warn('Salas do docente indisponíveis:', e); }
  }

  // Carrega posts reais publicados no Firestore
  if (DB?.listBlogPosts) {
    try {
      const remotePosts = await DB.listBlogPosts();
      if (remotePosts.length) {
        const mapped = remotePosts.map(rp => ({
          id: rp.id,
          cat: rp.category || 'info',
          roomId: rp.roomId || 'geral',
          roomName: rp.roomId && rp.roomId !== 'geral' ? (rp.roomName || '') : '',
          title: rp.title,
          author: rp.authorName || 'Equipe BioTech',
          date: rp.createdAt?.toDate?.()?.toLocaleDateString('pt-BR') || 'Recente',
          place: rp.place || 'Portal BioTech',
          body: rp.body,
          likes: 0, liked: false, reminded: false, seen: false, shareOpen: false,
          isRemote: true
        }));
        notices = [...mapped, ...notices];
        applySavedPreferences();
      }
    } catch (e) { console.warn('Publicações remotas indisponíveis:', e); }
  }

  if (canWrite) {
    const box = document.getElementById('blogPublisherBox');
    const toggleBtn = document.getElementById('togglePublisherBtn');
    const form = document.getElementById('blogPostForm');
    const badge = document.getElementById('publisherRoleBadge');
    const info = document.getElementById('publisherAuthorInfo');
    const modal = document.getElementById('publisherModal');
    const closeModalBtn = document.getElementById('closePublisherModal');

    if (box) box.style.display = 'block';
    if (badge) badge.textContent = ROLE_LABELS[authorRole] || 'Autorizado';
    if (info) info.textContent = `Publicando como ${profile.name} (${ROLE_LABELS[authorRole]})`;

    const openPublisherModal = () => {
      if (!form || !modal) return;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      form.style.display = 'flex';
      document.body.classList.add('publisher-modal-open');
      window.setTimeout(() => document.getElementById('postTitle')?.focus(), 80);
    };
    const closePublisherModal = () => {
      if (!form || !modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      form.style.display = 'none';
      document.body.classList.remove('publisher-modal-open');
      if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="ti ti-plus"></i> Postar comunicado';
        toggleBtn.focus();
      }
    };

    toggleBtn?.addEventListener('click', openPublisherModal);
    closeModalBtn?.addEventListener('click', closePublisherModal);
    modal?.addEventListener('click', (event) => {
      if (event.target === modal) closePublisherModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal?.classList.contains('is-open')) closePublisherModal();
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('postTitle').value.trim();
      const body = document.getElementById('postBody').value.trim();
      const roomSel = document.getElementById('postRoom');
      const roomId = roomSel ? roomSel.value : 'geral';
      const roomName = roomSel && roomId !== 'geral' ? (roomSel.options[roomSel.selectedIndex]?.text || '') : 'Todas as salas';
      const category = document.getElementById('postCategory').value;

      if (!title || !body) return;
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      try {
        let newId = 'post-' + Date.now();
        if (DB?.createBlogPost) {
          const createdId = await DB.createBlogPost({
            title, body, category, priority: category === 'urgente' ? 'urgente' : 'normal',
            roomId, roomName, authorGroup: authorRole, authorName: profile.name
          });
          if (createdId) newId = createdId;
        }
        notices.unshift({
          id: newId,
          cat: category,
          roomId,
          roomName: roomId !== 'geral' ? roomName : '',
          title,
          author: profile.name,
          date: new Date().toLocaleDateString('pt-BR'),
          place: 'Portal BioTech',
          body,
          likes: 0, liked: false, reminded: false, seen: false, shareOpen: false,
          isRemote: true
        });
        form.reset();
        closePublisherModal();
        renderNotices();
        showToast('Comunicado publicado com sucesso!', 'green');
      } catch (err) {
        showToast('Erro ao publicar: ' + err.message, 'amber');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  renderNotices();
  if (DB?.listBlogQuestions) loadFaqQuestions();
})();
