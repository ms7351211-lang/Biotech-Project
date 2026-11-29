// Carregado pelo app-bootstrap somente após verificar a autenticação e o papel docente.
(async()=>{
  const DB=window.BioDB,p=window.BioProfile;
  if(!DB||p?.role!=='teacher')return;
  document.getElementById('teacherName').textContent=p.name;
  const el=id=>document.getElementById(id);
  const state={classes:[],students:[],selected:null,progress:{}};
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function message(s,error=false){el('feedback').textContent=s;el('feedback').classList.toggle('error',error);}
  function summary(data){
    if(!data?.data)return null;
    const d=data.data;
    const aulas=d.biotech_aulas_concluidas||{};
    const done=Object.values(aulas).reduce((n,v)=>n+(Array.isArray(v?.feitas)?v.feitas.length:0),0);
    const total=Object.values(aulas).reduce((n,v)=>n+(Number(v?.total)||0),0);
    const mods=d.biotech_progresso_modulos_v1||{};
    const scores=Object.values(mods).map(v=>Number(v?.percentual)).filter(Number.isFinite);
    return {done,total,average:scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null,modules:scores.length};
  }
  function renderClasses(){
    el('classCount').textContent=state.classes.length;
    el('classesList').innerHTML=state.classes.length?state.classes.map(c=>`<button class="room ${state.selected===c.id?'selected':''}" data-class="${esc(c.id)}"><span>${esc(c.name)}</span><small>${state.students.filter(s=>s.classId===c.id).length} alunos</small></button>`).join(''):'<div class="empty">Nenhuma sala criada ainda.</div>';
    el('classesList').querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>selectClass(b.dataset.class));
  }
  function selectClass(id){state.selected=id;const c=state.classes.find(c=>c.id===id);el('classTitle').textContent=c?.name||'Selecione uma sala';el('classDescription').textContent='Alunos matriculados e desempenho registrado no Firebase';renderClasses();renderRoster();renderStudents();}
  async function loadProgress(){
    const assigned=state.students.filter(s=>state.classes.some(c=>c.id===s.classId));
    state.progress={};
    await Promise.all(assigned.map(async s=>{try{state.progress[s.uid]=await DB.readStudentProgress(s.uid);}catch(e){console.warn('Progresso não acessível:',s.uid,e);}}));
    el('enrolledCount').textContent=assigned.length;
    el('progressCount').textContent=assigned.filter(s=>!!state.progress[s.uid]?.data).length;
  }
  function renderRoster(){
    const members=state.students.filter(s=>s.classId===state.selected);
    el('roster').innerHTML=!state.selected?'<div class="empty">Selecione uma sala à esquerda.</div>':!members.length?'<div class="empty">Esta sala ainda não tem alunos vinculados.</div>':members.map(s=>{
      const v=summary(state.progress[s.uid]);
      const roleVal=s.blogRole||'';
      return `<div class="student-row"><div><strong>${esc(s.name||'Sem nome')}</strong><small>${esc(s.email||'')}</small><div class="metrics"><span>Aulas: ${v?v.done+'/'+(v.total||'?'):'sem dados'}</span><span>Questionários: ${v&&v.average!==null?v.average+'% de média':'sem dados'}</span></div><div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><label style="font-size:12px;opacity:.85;">Permissão no Blog:</label><select data-blog-role="${esc(s.uid)}" style="padding:4px 8px;border-radius:8px;font-size:12px;"><option value="" ${roleVal===''?'selected':''}>Somente leitura</option><option value="student_authorized" ${roleVal==='student_authorized'?'selected':''}>Aluno autorizado</option><option value="gremio" ${roleVal==='gremio'?'selected':''}>Membro do Grêmio</option></select></div></div></div>`;
    }).join('');
    el('roster').querySelectorAll('select[data-blog-role]').forEach(sel=>sel.onchange=async()=>{
      sel.disabled=true;
      try{await DB.setStudentBlogPermission(sel.dataset.blogRole,sel.value);message('Permissão de publicação no Blog atualizada.');await refresh();}
      catch(e){message('Erro ao atualizar permissão no Blog: '+e.message,true);sel.disabled=false;}
    });
  }
  function renderStudents(){
    const q=el('studentSearch').value.toLocaleLowerCase('pt-BR');
    const available=state.students.filter(s=>(s.name+' '+s.email).toLocaleLowerCase('pt-BR').includes(q));
    el('studentsList').innerHTML=available.length?available.map(s=>{
      const room=state.classes.find(c=>c.id===s.classId);
      const assigned=room?.name;
      const locked=!!s.classId&&!room;
      return `<div class="student-row"><div><strong>${esc(s.name||'Aluno')}</strong><small>${esc(s.email||'')}</small><small>${esc(assigned|| (locked?'Vinculado a outra sala':'Sem sala'))}</small></div><button data-uid="${esc(s.uid)}" ${(!state.selected||locked||s.classId===state.selected)?'disabled':''}>${s.classId===state.selected?'Matriculado':'Matricular'}</button></div>`;
    }).join(''):'<div class="empty">Nenhum usuário cadastrado corresponde à busca.</div>';
    el('studentsList').querySelectorAll('button[data-uid]').forEach(btn=>btn.onclick=async()=>{
      btn.disabled=true;try{await DB.assignStudent(btn.dataset.uid,state.selected);message('Aluno vinculado à sala com sucesso.');await refresh();}catch(e){message('Não foi possível matricular: '+e.message,true);btn.disabled=false;}
    });
  }
  async function refresh(){
    [state.classes,state.students]=await Promise.all([DB.listClasses(p.uid),DB.listStudents()]);
    state.classes.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    if(!state.classes.some(c=>c.id===state.selected))state.selected=state.classes[0]?.id||null;
    await loadProgress();renderClasses();selectClass(state.selected);
  }
  el('studentSearch').oninput=renderStudents;
  el('newClassForm').onsubmit=async e=>{e.preventDefault();const btn=e.currentTarget.querySelector('button');btn.disabled=true;try{await DB.createClass(p.uid,el('className').value);el('className').value='';message('Sala criada.');await refresh();}catch(err){message(err.message,true);}finally{btn.disabled=false;}};
  try{await refresh();}catch(e){message('Não foi possível carregar as turmas. Confirme as regras e o acesso docente no Firestore: '+e.message,true);}
})();
