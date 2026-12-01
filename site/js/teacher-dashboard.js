// Carregado pelo app-bootstrap somente após verificar a autenticação e o papel docente.
(async()=>{
  const DB=window.BioDB,p=window.BioProfile;
  if(!DB||p?.role!=='teacher')return;
  const tName=document.getElementById('teacherName');
  if(tName)tName.textContent=p.name;
  const el=id=>document.getElementById(id);
  const state={classes:[],students:[],selected:null,progress:{},importSelection:new Set()};
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function message(s,error=false){
    const fb=el('feedback');
    if(!fb)return;
    fb.textContent=s;
    fb.classList.toggle('error',error);
  }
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
  function renderRoomSwitcher(){
    const sel=el('roomQuickSelect');
    const pills=el('roomSwitcherPills');
    if(sel){
      if(!state.classes.length){
        sel.innerHTML='<option value="">Nenhuma sala criada ainda</option>';
      } else {
        sel.innerHTML=state.classes.map(c=>{
          const count=state.students.filter(s=>s.classId===c.id).length;
          return `<option value="${esc(c.id)}" ${state.selected===c.id?'selected':''}>${esc(c.name)} (${count} ${count===1?'aluno':'alunos'})</option>`;
        }).join('');
      }
      sel.onchange=()=>selectClass(sel.value);
    }
    if(pills){
      pills.innerHTML=state.classes.length?state.classes.map(c=>{
        const count=state.students.filter(s=>s.classId===c.id).length;
        return `<button type="button" class="switcher-pill ${state.selected===c.id?'active':''}" data-switch-room="${esc(c.id)}">
          <span>${esc(c.name)}</span>
          <span class="pill-count">${count}</span>
        </button>`;
      }).join(''):'<span style="font-size:13px;opacity:.75;">Cadastre as salas no Firestore para que apareçam aqui.</span>';
      pills.querySelectorAll('[data-switch-room]').forEach(b=>b.onclick=()=>selectClass(b.dataset.switchRoom));
    }
  }
  function renderClasses(){
    el('classCount').textContent=state.classes.length;
    el('classesList').innerHTML=state.classes.length?state.classes.map(c=>`<button type="button" class="room ${state.selected===c.id?'selected':''}" data-class="${esc(c.id)}"><span>${esc(c.name)}</span><small>${state.students.filter(s=>s.classId===c.id).length} alunos</small></button>`).join(''):'<div class="empty">Nenhuma sala criada ainda.</div>';
    el('classesList').querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>selectClass(b.dataset.class));
    renderRoomSwitcher();
  }
  function updateSelectedRoomStats(){
    const members=state.students.filter(s=>s.classId===state.selected);
    const activeRoomObj=state.classes.find(c=>c.id===state.selected);
    const enLabel=el('enrolledLabel');
    const prLabel=el('progressLabel');
    if(enLabel)enLabel.textContent=activeRoomObj?`Alunos em ${activeRoomObj.name}`:'Alunos na sala selecionada';
    if(prLabel)prLabel.textContent=activeRoomObj?`Média de ${activeRoomObj.name}`:'Média da sala selecionada';
    el('enrolledCount').textContent=members.length;
    const averages=members.map(s=>summary(state.progress[s.uid])?.average).filter(v=>typeof v==='number');
    el('progressCount').textContent=averages.length?`${Math.round(averages.reduce((a,b)=>a+b,0)/averages.length)}%`:'—';
  }
  function selectClass(id){
    state.selected=id;
    const c=state.classes.find(c=>c.id===id);
    const roomName=c?(c.name||c.nome||c.title||'Sala selecionada'):'';
    el('classTitle').textContent=c?`${roomName} · Progresso dos alunos`:'Selecione uma sala';
    el('classDescription').textContent=c?'Aulas concluídas, média nos questionários e permissão no Blog dos alunos desta sala.':'Escolha uma sala para ver e matricular alunos.';
    renderClasses();
    updateSelectedRoomStats();
    renderRoster();
    renderStudents();
  }
  async function loadProgress(){
    const assigned=state.students.filter(s=>state.classes.some(c=>c.id===s.classId));
    state.progress={};
    await Promise.all(assigned.map(async s=>{try{state.progress[s.uid]=await DB.readStudentProgress(s.uid);}catch(e){console.warn('Progresso não acessível:',s.uid,e);}}));
  }
  function renderRoster(){
    const members=state.students.filter(s=>s.classId===state.selected);
    el('roster').innerHTML=!state.selected?'<div class="empty">Selecione uma sala para monitorar.</div>':!members.length?'<div class="empty">Esta sala ainda não tem alunos vinculados. Use a lista abaixo para matricular alunos já cadastrados.</div>':members.map(s=>{
      const v=summary(state.progress[s.uid]);
      const roleVal=s.blogRole||'';
      return `<div class="student-row"><div><strong>${esc(s.name||'Sem nome')}</strong><small>${esc(s.email||'')}</small><div class="metrics"><span>Aulas: ${v?v.done+'/'+(v.total||'?'):'sem dados'}</span><span>Questionários: ${v&&v.average!==null?v.average+'% de média':'sem dados'}</span></div><div style="margin-top:9px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><label style="font-size:12px;opacity:.85;">Permissão no Blog:</label><select data-blog-role="${esc(s.uid)}" style="padding:5px 9px;border-radius:8px;font-size:12px;"><option value="" ${roleVal===''?'selected':''}>Somente leitura</option><option value="student_authorized" ${roleVal==='student_authorized'?'selected':''}>Aluno autorizado</option><option value="gremio" ${roleVal==='gremio'?'selected':''}>Membro do Grêmio</option></select></div></div></div>`;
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
    const selectedCount=state.importSelection.size;
    const bulkBtn=el('bulkEnrollStudents');
    const bulkCount=el('bulkEnrollCount');
    if(bulkCount)bulkCount.textContent=`(${selectedCount})`;
    if(bulkBtn)bulkBtn.disabled=!state.selected||selectedCount===0;
    el('studentsList').innerHTML=available.length?available.map(s=>{
      const room=state.classes.find(c=>c.id===s.classId);
      const assigned=room?.name;
      const locked=!!s.classId&&!room;
      const alreadyInSelected=s.classId===state.selected;
      const eligible=!s.classId;
      const checked=state.importSelection.has(s.uid);
      return `<div class="student-row"><div><strong>${esc(s.name||'Aluno')}</strong><small>${esc(s.email||'')}</small><small>${esc(assigned||(locked?'Vinculado a outra sala':'Sem sala'))}</small><label class="student-import-check"><input type="checkbox" data-import-uid="${esc(s.uid)}" ${checked?'checked':''} ${(!state.selected||!eligible||locked||alreadyInSelected)?'disabled':''}>Selecionar para matrícula</label></div><button data-uid="${esc(s.uid)}" ${(!state.selected||locked||alreadyInSelected)?'disabled':''}>${alreadyInSelected?'Matriculado':eligible?'Matricular na sala ativa':'Transferir para sala ativa'}</button></div>`;
    }).join(''):'<div class="empty">Nenhum usuário cadastrado corresponde à busca.</div>';
    el('studentsList').querySelectorAll('input[data-import-uid]').forEach(chk=>chk.onchange=()=>{
      if(chk.checked)state.importSelection.add(chk.dataset.importUid);
      else state.importSelection.delete(chk.dataset.importUid);
      renderStudents();
    });
    el('studentsList').querySelectorAll('button[data-uid]').forEach(btn=>btn.onclick=async()=>{
      btn.disabled=true;try{await DB.assignStudent(btn.dataset.uid,state.selected);state.importSelection.delete(btn.dataset.uid);message('Aluno vinculado à sala com sucesso.');await refresh();}catch(e){message('Não foi possível matricular: '+e.message,true);btn.disabled=false;}
    });
  }
  el('selectUnassignedStudents').onclick=()=>{
    if(!state.selected){message('Selecione uma sala antes de selecionar alunos.',true);return;}
    state.students.filter(s=>!s.classId).forEach(s=>state.importSelection.add(s.uid));
    renderStudents();
    message(`${state.importSelection.size} aluno(s) selecionado(s) para matrícula.`);
  };
  el('bulkEnrollStudents').onclick=async()=>{
    if(!state.selected||!state.importSelection.size)return;
    const ids=[...state.importSelection].filter(uid=>state.students.some(s=>s.uid===uid&&!s.classId));
    if(!ids.length){state.importSelection.clear();renderStudents();message('Não há alunos sem sala entre os selecionados.');return;}
    const btn=el('bulkEnrollStudents');btn.disabled=true;
    let success=0,failed=0;
    for(const uid of ids){
      try{await DB.assignStudent(uid,state.selected);state.importSelection.delete(uid);success++;}
      catch(err){failed++;console.warn('[BioTech] Falha na matrícula em lote:',uid,err);}
    }
    message(`Matrícula em lote concluída: ${success} aluno(s) vinculado(s)${failed?`, ${failed} falha(s) — veja o Console`:''}.` ,failed>0);
    await refresh();
  };
  async function refresh(){
    state.students=await DB.listStudents();
    state.importSelection=new Set([...state.importSelection].filter(uid=>state.students.some(s=>s.uid===uid&&!s.classId)));
    state.classes=await DB.listClasses(p.uid);
    state.classes.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    if(!state.classes.some(c=>c.id===state.selected))state.selected=state.classes[0]?.id||null;
    await loadProgress();renderClasses();selectClass(state.selected);
  }
  const rosterToggle=el('rosterToggle');
  const roster=el('roster');
  const toggleRoster=()=>{
    if(!rosterToggle||!roster)return;
    const expanded=rosterToggle.getAttribute('aria-expanded')==='true';
    const nextExpanded=!expanded;
    rosterToggle.setAttribute('aria-expanded',String(nextExpanded));
    rosterToggle.setAttribute('aria-label',nextExpanded?'Recolher lista de alunos':'Expandir lista de alunos');
    roster.hidden=!nextExpanded;
    const label=el('rosterToggleLabel');
    if(label)label.textContent=nextExpanded?'Ocultar alunos':'Ver alunos';
    const icon=rosterToggle.querySelector('i');
    if(icon)icon.className=nextExpanded?'ti ti-chevron-up':'ti ti-chevron-down';
  };
  rosterToggle?.addEventListener('click',toggleRoster);
  rosterToggle?.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleRoster();}
  });
  el('studentSearch').oninput=renderStudents;
  try{await refresh();}catch(e){message('Não foi possível carregar as turmas. Confirme as regras e o acesso docente no Firestore: '+e.message,true);}
})();
