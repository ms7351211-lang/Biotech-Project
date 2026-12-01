let DB;
const page=location.pathname.split('/').pop();
let bannerTimer;
const banner=(message,error=false)=>{
  let el=document.getElementById('cloud-status');
  if(!el){el=document.createElement('div');el.id='cloud-status';el.setAttribute('role','status');document.body.append(el);}
  clearTimeout(bannerTimer);
  if(!error){el.style.setProperty('display','none','important');return;}
  el.textContent=message;
  el.className=error?'cloud-status-error':'cloud-status-ok';
  // Não permitir que estilos de banners antigos ocupem o topo do documento.
  const props={position:'fixed',top:'auto',left:'auto',right:'18px',bottom:'18px',width:'auto',height:'auto',maxWidth:'min(370px, calc(100vw - 36px))',margin:'0',padding:'11px 16px',zIndex:'2147483000',borderRadius:'12px',boxSizing:'border-box',display:'block'};
  for(const [key,value] of Object.entries(props))el.style.setProperty(key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value,'important');

};
try{
 DB=await import('./firebase-service.js');window.BioDB=DB;
 DB.init();
 if(page!=='login.html'){
  const user=await DB.session();if(!user){location.replace('login.html');throw Error('REDIRECT');}
  const isLikelyTeacher=user.email?.toLowerCase().endsWith('@biotech.docente.com');
  let hydratePromise=Promise.resolve();
  if(!isLikelyTeacher){
   if(localStorage.getItem('biotech_progress_owner_uid')!==user.uid){
    DB.clearLocalProgress?.();
    localStorage.setItem('biotech_progress_owner_uid',user.uid);
   }
   hydratePromise=DB.hydrate(user.uid).catch(err=>{console.warn('[BioTech] Progresso isolado para esta conta; sincronização remota indisponível:',err);});
  }
  const [p]=await Promise.all([DB.profile(user),hydratePromise]);
  window.BioProfile=p;
  if(p.role!=='teacher' && (page==='professor.html' || page==='alunos.html')){location.replace('apostila.html');throw Error('REDIRECT');}
  if(p.role==='teacher'){DB.clearLocalProgress?.();}
  localStorage.removeItem('users');
  const memberSince=p.firstLoginAt?.toDate?.()?.toLocaleDateString('pt-BR')||'Não registrado';
  if(p.role!=='teacher')localStorage.setItem('userLoggedIn',JSON.stringify({...p,id:'001',course:'Biotecnologia',room:p.className||p.classId||'Sem sala vinculada',since:memberSince}));
  localStorage.setItem('biotech_nome_usuario',p.name);
  window.dispatchEvent(new CustomEvent('biotech-profile-ready',{detail:{name:p.name,email:p.email,uid:p.uid,role:p.role,classId:p.classId||'',blogRole:p.blogRole||''}}));
  document.addEventListener('click',e=>{if(e.target.closest('#logoutBtn,[data-logout]')){e.preventDefault();e.stopImmediatePropagation();(async()=>{await window.BioFlush?.();DB.clearLocalProgress?.();localStorage.removeItem('biotech_progress_owner_uid');await DB.logout();})().catch(err=>banner(err.message,true));}},true);
  // Salvamento automático e silencioso, sem beforeunload ou interrupção de navegação.
  // O localStorage é o registro imediato; a nuvem recebe alterações em segundo plano.
  let timer, chain=Promise.resolve(), revision=0, syncedRevision=0;
  const persist=()=>{
    if(p.role==='teacher')return Promise.resolve();
    clearTimeout(timer);
    const target=revision;
    if(target<=syncedRevision)return chain;
    chain=chain.catch(()=>{}).then(()=>DB.saveProgress(p.uid)).then(()=>{
      if(target>syncedRevision)syncedRevision=target;
    }).catch(err=>{
      console.warn('[BioTech] Sincronização pendente; progresso preservado no navegador:',err);
    });
    return chain;
  };
  window.BioFlush=persist;
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    original.call(this,k,v);
    if(p.role!=='teacher' && this===localStorage && DB.keys.includes(k)){
      revision++;
      clearTimeout(timer);
      timer=setTimeout(persist,350);
    }
  };
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')void persist();});
  window.addEventListener('pagehide',()=>{void persist();});
  // Reenvia estado local quando a rede voltar, sem pedir confirmação ao aluno.
  window.addEventListener('online',()=>{revision++;void persist();});
  // Se houver progresso local antigo, ofereça uma chance de sincronizar também.
  if(p.role!=='teacher' && DB.keys.some(k=>localStorage.getItem(k)!==null)){revision++;timer=setTimeout(persist,1400);}

 }
 // Scripts antigos são carregados em ordem somente depois da sessão e do progresso.
 const callbacks=[];const originalAdd=document.addEventListener.bind(document);
 document.addEventListener=function(type,fn,options){if(type==='DOMContentLoaded')callbacks.push(fn);else originalAdd(type,fn,options);};
 for(const inert of document.querySelectorAll('script[type="text/biotech"]')){
  const script=document.createElement('script');
  if(inert.src&&inert.src.includes('vlibras.gov.br')){script.src=inert.src;document.body.append(script);continue;}
  if(inert.src){script.src=inert.src;await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>{console.warn('[BioTech] Recurso opcional indisponível:',inert.src);resolve();};document.body.append(script);});}
  else{script.textContent=inert.textContent;document.body.append(script);}
 }
 document.addEventListener=originalAdd;
 callbacks.forEach(fn=>fn.call(document,new Event('DOMContentLoaded')));
 const profile=window.BioProfile;
 if(profile){
  const name=profile.name||profile.email?.split('@')[0]||'Usuário';
  const isTeacher=profile.role==='teacher';
  const roomLabel=profile.className||profile.classId||'Sem sala vinculada';
  const fields={
    userTriggerName:name,
    userCardName:name,
    userCardEmail:profile.email||'',
    userAvatar:name.charAt(0).toUpperCase(),
    userCardAvatar:name.charAt(0).toUpperCase(),
    userCardCourse:isTeacher?'Docente · Biotecnologia':'Biotecnologia',
    userCardId:isTeacher?'DOCENTE':'001',
    userCardSince:profile.firstLoginAt?.toDate?.()?.toLocaleDateString('pt-BR')||(isTeacher?'Ativo':'Não registrado')
  };
  for(const [id,value] of Object.entries(fields)){const node=document.getElementById(id);if(node)node.textContent=value;}
  if(!isTeacher){
    let roomNode=document.getElementById('userCardRoom');
    if(!roomNode){
      const cardBody=document.querySelector('#userCard .user-card-body');
      if(cardBody){
        const row=document.createElement('div');
        row.className='user-card-row';
        row.innerHTML='<span class="user-card-label">Sala</span><span class="user-card-value" id="userCardRoom"></span>';
        cardBody.insertBefore(row,cardBody.children[1]||null);
        roomNode=row.querySelector('#userCardRoom');
      }
    }
    if(roomNode)roomNode.textContent=roomLabel;
  }

  // Para professores: remove "Sobre" e "Apostila", adiciona "Alunos" e "Minhas Salas"
  if(isTeacher){
    const navList=document.getElementById('menu-principal');
    if(navList){
      navList.querySelectorAll('a[href="apostila.html"],a[href="apostila.html"],a[href="dimensao.html"]').forEach(a=>a.parentElement?.remove());
      if(!navList.querySelector('a[href="alunos.html"]')){
        const liAlunos=document.createElement('li');
        const aAlunos=document.createElement('a');
        aAlunos.href='alunos.html';
        aAlunos.textContent='Alunos';
        if(page==='alunos.html')aAlunos.classList.add('active');
        const blogItem=navList.querySelector('a[href="blog.html"]')?.parentElement;
        if(blogItem)navList.insertBefore(liAlunos,blogItem);
        else navList.appendChild(liAlunos);
        liAlunos.appendChild(aAlunos);
      }
      if(!navList.querySelector('a[href="professor.html"]')){
        const liSalas=document.createElement('li');
        const aSalas=document.createElement('a');
        aSalas.href='professor.html';
        aSalas.textContent='Minhas Salas';
        if(page==='professor.html')aSalas.classList.add('active');
        const mobileEntry=navList.querySelector('.mobile-settings-entry');
        liSalas.appendChild(aSalas);
        if(mobileEntry)navList.insertBefore(liSalas,mobileEntry);
        else navList.appendChild(liSalas);
      }
    }
  }

  // No card de perfil: botão de configurações de perfil
  const footer=document.querySelector('#userCard .user-card-footer');
  if(footer&&!footer.querySelector('.account-settings-link')){
    const link=document.createElement('a');link.className='account-settings-link';
    link.href='configuracoes.html';
    link.innerHTML=isTeacher
      ? '<span>Configurações de perfil</span>'
      : '<span>Configurações da conta</span>';
    footer.prepend(link);
  }
 }
 document.documentElement.classList.remove('auth-loading');
}catch(e){document.documentElement.classList.remove('auth-loading');if(e.message!=='REDIRECT'){console.error('[BioTech] Inicialização:',e);banner('Alguns recursos online estão temporariamente indisponíveis.',true);}}
