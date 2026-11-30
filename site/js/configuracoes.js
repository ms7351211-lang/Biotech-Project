(function(){
 const get=id=>document.getElementById(id);
 const feedback=(id,message,error)=>{const el=get(id);el.textContent=message;el.className='feedback '+(error?'error':'success');};
 function explain(err){
  const c=err?.code||'';
  if(c==='auth/wrong-password'||c==='auth/invalid-credential')return 'Senha atual incorreta.';
  if(c==='auth/email-already-in-use')return 'Este e-mail já está cadastrado.';
  if(c==='auth/too-many-requests')return 'Muitas tentativas. Tente novamente mais tarde.';
  if(c==='auth/requires-recent-login')return 'Entre novamente na sua conta antes de continuar.';
  if(c==='permission-denied')return 'Acesso negado pelo Firestore. Publique as regras atualizadas.';
  return err?.message||'Não foi possível salvar. Tente novamente.';
 }
 const db=window.BioDB,p=window.BioProfile;
 if(!db||!p){location.replace('sobre.html');return;}
if(p.role==='teacher'){
  const brandLink=get('confBrandLink');if(brandLink)brandLink.href='professor.html';
  const roleBadge=get('settingsRoleBadge');if(roleBadge)roleBadge.textContent='Docente · Biotecnologia';
  const roomBadge=get('settingsRoomBadge');if(roomBadge)roomBadge.style.display='none';
  const metaLine=get('settingsMetaLine');if(metaLine)metaLine.innerHTML='Perfil: <b>Docente</b> · Status: <b>Ativo</b>';
  const eDesc=get('emailCardDesc');if(eDesc)eDesc.textContent='O e-mail institucional docente (@biotech.docente.com) é gerenciado pela administração.';
  const eInput=get('settingEmail');
  if(eInput){eInput.readOnly=true;}
  const passLbl=get('emailPassLabel');if(passLbl)passLbl.style.display='none';
  const passInp=get('emailCurrentPass');if(passInp)passInp.style.display='none';
  const eBtn=get('emailForm')?.querySelector('button[type=submit]');
  if(eBtn)eBtn.style.display='none';
}
 const name=p.name||'Aluno';
 get('settingsDisplayName').textContent=name;
 if(p.role!=='teacher' && get('settingsRoomBadge')){get('settingsRoomBadge').textContent=p.className||p.classId||'Sem sala vinculada';}
 get('settingsDisplayEmail').textContent=p.email||'';
 get('settingsAvatar').textContent=name[0].toUpperCase();
 get('settingsSince').textContent=p.firstLoginAt?.toDate?.()?.toLocaleDateString('pt-BR')||'Não registrado';
 get('settingName').value=name;
 get('settingEmail').value=p.email||'';
 function submit(id,callback){const form=get(id);form.addEventListener('submit',async e=>{
  e.preventDefault();const btn=form.querySelector('button[type=submit]');btn.disabled=true;
  try{await callback();}catch(err){feedback(id.replace('Form','Feedback'),explain(err),true);}finally{btn.disabled=false;}
 });}
 submit('nameForm',async()=>{
  const newName=await db.changeName(get('settingName').value);
  get('settingsDisplayName').textContent=newName;get('settingsAvatar').textContent=newName[0].toUpperCase();
  feedback('nameFeedback','Nome atualizado com sucesso.',false);
 });
 submit('emailForm',async()=>{
  await db.changeEmail(get('settingEmail').value,get('emailCurrentPass').value);
  get('emailCurrentPass').value='';
  feedback('emailFeedback','Enviamos um link de confirmação para o novo e-mail. Confirme-o antes de usar o endereço no login.',false);
 });
 submit('passwordForm',async()=>{
  const newer=get('passNew').value;
  if(newer!==get('passConfirm').value)throw Error('As novas senhas não coincidem.');
  await db.changePassword(get('passCurrent').value,newer);
  for(const id of ['passCurrent','passNew','passConfirm'])get(id).value='';
  feedback('passwordFeedback','Senha alterada com sucesso.',false);
 });
})();