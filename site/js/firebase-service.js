import {firebaseConfig} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,updateProfile,reauthenticateWithCredential,EmailAuthProvider,verifyBeforeUpdateEmail,updatePassword} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,serverTimestamp,getDocs,collection,query,where,addDoc,updateDoc,deleteDoc,orderBy} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
let auth, db;
export const keys=['biotech_aulas_concluidas','biotech_questionarios_por_aula_v1','biotech_progresso_modulos_v1','biotech_progresso_questionarios','biotech_aula_ativa'];
export function init(){
  if(firebaseConfig.projectId==='PREENCHER')throw Error('Configure o Firebase em site/js/firebase-config.js.');
  const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
}
export const session=()=>new Promise((resolve,reject)=>{const off=onAuthStateChanged(auth,user=>{off();resolve(user);},reject);});
export const login=(email,password)=>signInWithEmailAndPassword(auth,email,password);
export async function signup(name,email,password){
  const cleanEmail=email.trim().toLowerCase();
  if(cleanEmail.endsWith('@biotech.docente.com'))throw Error('O cadastro docente é configurado pela administração. Use sua conta de aluno @biotech.educ.com.');
  if(!cleanEmail.endsWith('@biotech.educ.com'))throw Error('Use um e-mail institucional @biotech.educ.com para criar sua conta de aluno.');
  const {user}=await createUserWithEmailAndPassword(auth,email,password);
  // Firebase autentica automaticamente ao criar a conta.
  // Grave o perfil com a sessão temporária e encerre essa sessão antes de voltar ao login.
  try {
    await setDoc(doc(db,'users',user.uid),{name,email:user.email,role:'student',createdAt:serverTimestamp()});
  } finally {
    clearLocalProgress();localStorage.removeItem(OWNER_KEY);
    await signOut(auth);
  }
  return user;
}
export async function profile(user){
  // A autorização de professor vem exclusivamente de teacherAccess/{uid},
  // criado pelo administrador no Firebase Console (nunca pelo navegador).
  const permission=await getDoc(doc(db,'teacherAccess',user.uid));
  if(permission.exists() && permission.data()?.active===true){
    return {uid:user.uid,name:permission.data().name||user.displayName||'Professor',email:user.email,role:'teacher'};
  }
  if(user.email?.toLowerCase().endsWith('@biotech.docente.com'))throw Error('Acesso docente não autorizado. Peça a ativação da conta ao administrador.');
  const fallback={uid:user.uid,name:user.displayName||user.email?.split('@')[0]||'Aluno',email:user.email,role:'student'};
  const ref=doc(db,'users',user.uid);
  let snap=await getDoc(ref);
  if(!snap.exists()){
    await setDoc(ref,{name:fallback.name,email:user.email,role:'student',createdAt:serverTimestamp()});
    snap=await getDoc(ref);
  }
  let data=snap.data()||{};
  // A data de entrada é registrada uma única vez, no primeiro login após esta atualização.
  if(!data.firstLoginAt){
    try {
      await updateDoc(ref,{firstLoginAt:serverTimestamp()});
      snap=await getDoc(ref);
      data=snap.data()||data;
    } catch(err) { console.warn('[BioTech] Data do primeiro login indisponível:',err); }
  }
  // Um e-mail confirmado pelo Firebase Auth é a fonte de verdade.
  if(data.email!==user.email){
    try {await updateDoc(ref,{email:user.email});data={...data,email:user.email};}
    catch(err){console.warn('[BioTech] Sincronização do e-mail pendente:',err);}
  }
  if(data.role!=='student')throw Error('Perfil não autorizado para acesso de aluno.');
  let className='';
  if(data.classId){
    try{
      const classSnap=await getDoc(doc(db,'classes',data.classId));
      if(classSnap.exists() && classSnap.data()?.name){
        className=classSnap.data().name;
      }
    }catch(err){console.warn('[BioTech] Nome da sala indisponível:',err);}
  }
  return {...fallback,...data,className,uid:user.uid,email:user.email,role:'student'};
}
export function signedUser(){return auth?.currentUser||null;}
export async function changeName(newName){
  const user=signedUser();if(!user)throw Error('Entre na sua conta novamente.');
  const name=String(newName||'').trim();
  if(name.length<2||name.length>200)throw Error('Informe um nome de 2 a 200 caracteres.');
  const tPerm=await getDoc(doc(db,'teacherAccess',user.uid));
  if(tPerm.exists() && tPerm.data()?.active===true){
    await updateDoc(doc(db,'teacherAccess',user.uid),{name});
    await updateProfile(user,{displayName:name});
    return name;
  }
  await updateDoc(doc(db,'users',user.uid),{name});
  await updateProfile(user,{displayName:name});
  return name;
}
export async function changeEmail(newEmail,currentPassword){
  const user=signedUser();if(!user||!user.email)throw Error('Entre novamente.');
  const email=String(newEmail||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('E-mail inválido.');
  if(email===user.email.toLowerCase())throw Error('Digite um e-mail diferente do atual.');
  if(email.endsWith('@biotech.docente.com'))throw Error('E-mails @biotech.docente.com são reservados aos docentes.');
  if(!email.endsWith('@biotech.educ.com'))throw Error('O novo e-mail deve terminar com @biotech.educ.com.');
  await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,currentPassword));
  // O Auth não altera o endereço até o usuário confirmar o link enviado.
  await verifyBeforeUpdateEmail(user,email);
  return email;
}
export async function changePassword(currentPassword,newPassword){
  const user=signedUser();if(!user||!user.email)throw Error('Entre novamente.');
  if(String(newPassword||'').length<6)throw Error('A nova senha precisa ter pelo menos 6 caracteres.');
  await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,currentPassword));
  await updatePassword(user,newPassword);
}
// Operações docentes: protegidas novamente pelas regras do Firestore.
export async function listClasses(uid){
  const snap=await getDocs(query(collection(db,'classes'),where('teacherId','==',uid)));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function listStudents(){
  const snap=await getDocs(collection(db,'users'));
  return snap.docs.filter(d=>d.data()?.role==='student').map(d=>({uid:d.id,...d.data()}));
}
export async function createClass(teacherId,name){
  const label=String(name||'').trim();
  if(!label||label.length>80)throw Error('Use um nome de sala entre 1 e 80 caracteres.');
  const user=signedUser();
  if(!user)throw Error('Sua sessão expirou. Entre novamente como professor.');
  if(user.uid!==teacherId)throw Error('A conta docente não corresponde à sessão atual.');
  const access=await getDoc(doc(db,'teacherAccess',user.uid));
  if(!access.exists()||access.data()?.active!==true)throw Error('Seu acesso docente não está ativo no Firestore (teacherAccess). Peça à administração para ativá-lo.');
  try{
    const ref=await addDoc(collection(db,'classes'),{name:label,teacherId:user.uid,createdAt:serverTimestamp()});
    const check=await getDoc(doc(db,'classes',ref.id));
    if(!check.exists())throw Error('O Firestore não confirmou a criação da sala.');
    return ref.id;
  }catch(err){
    console.error('[BioTech] Falha ao criar sala no Firestore:',err.code||'',err.message||err);
    if(err.code==='permission-denied')throw Error('Permissão negada pelo Firestore. Confira se as regras foram publicadas e se teacherAccess/'+user.uid+' está com active: true.');
    if(err.code==='unavailable')throw Error('Firestore indisponível no momento. Verifique a conexão e tente novamente.');
    throw err;
  }
}

export async function ensureInitialTeacherRooms(teacherId){
  const existing=await listClasses(teacherId);
  const presetNames=['Sala 1 — Biotecnologia A','Sala 2 — Biotecnologia B'];
  if(existing.length<2){
    for(const n of presetNames){
      if(!existing.some(c=>c.name.toLowerCase()===n.toLowerCase())){
        try{
          await createClass(teacherId,n);
        }catch(e){console.warn('[BioTech] Não foi possível criar sala inicial:',n,e);}
      }
    }
  }
  const allRooms=await listClasses(teacherId);
  allRooms.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  return allRooms;
}
export async function assignStudent(studentUid,classId){
  const ref=doc(db,'users',studentUid);
  await updateDoc(ref,{classId});
}
export async function readStudentProgress(studentUid){
  const snap=await getDoc(doc(db,'progress',studentUid));
  return snap.exists()?snap.data():null;
}
export async function logout(){
  await signOut(auth);clearLocalProgress();localStorage.removeItem(OWNER_KEY);
  localStorage.removeItem('userLoggedIn');location.href='login.html';
}
const OWNER_KEY='biotech_progress_owner_uid';
export function clearLocalProgress(){
  keys.forEach(k=>localStorage.removeItem(k));
  localStorage.removeItem('biotech_blog_acervo_estado');
}
export async function hydrate(uid){
  const prevOwner=localStorage.getItem(OWNER_KEY);
  // Se outra conta estava usando este navegador (ou não havia dono vinculado),
  // limpa o cache local antes de carregar exclusivamente o progresso deste uid.
  if(prevOwner!==uid){
    clearLocalProgress();
    localStorage.setItem(OWNER_KEY,uid);
  }
  const snap=await getDoc(doc(db,'progress',uid));
  const saved=snap.exists()?(snap.data()?.data||{}):{};
  // Carrega estritamente o que pertence a este uid; chaves ausentes no Firestore ficam vazias.
  keys.forEach(k=>{
    if(Object.prototype.hasOwnProperty.call(saved,k)){
      localStorage.setItem(k,JSON.stringify(saved[k]));
    } else {
      localStorage.removeItem(k);
    }
  });
}
export async function saveProgress(uid){
  const owner=localStorage.getItem(OWNER_KEY);
  if(owner && owner!==uid)return;
  localStorage.setItem(OWNER_KEY,uid);
  const data={};for(const k of keys){try{const raw=localStorage.getItem(k);if(raw!==null)data[k]=JSON.parse(raw);}catch{}}
  // Um único documento isolado por uid do aluno.
  await setDoc(doc(db,'progress',uid),{data,updatedAt:serverTimestamp()});
}

// Blog por salas e permissões de escrita (professores, alunos autorizados e grêmio)
export async function listStudentClasses(){
  const snap=await getDocs(collection(db,'classes'));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function listBlogPosts(){
  const snap=await getDocs(query(collection(db,'blogPosts'),orderBy('createdAt','desc')));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function createBlogPost(post){
  const user=signedUser();if(!user)throw Error('Faça login para publicar.');
  const ref=await addDoc(collection(db,'blogPosts'),{
    title:String(post.title||'').trim(),
    body:String(post.body||'').trim(),
    category:post.category||'info',
    priority:post.priority||'normal',
    roomId:post.roomId||'geral',
    roomName:post.roomName||'Todas as salas',
    authorGroup:post.authorGroup||'professor',
    authorName:post.authorName||user.displayName||'Usuário',
    authorUid:user.uid,
    place:String(post.place||'Portal BioTech').trim(),
    createdAt:serverTimestamp()
  });
  return ref.id;
}
export async function deleteBlogPost(postId){
  await deleteDoc(doc(db,'blogPosts',postId));
}
export async function setStudentBlogPermission(studentUid,blogRole){
  // blogRole: '' | 'student_authorized' | 'gremio'
  await updateDoc(doc(db,'users',studentUid),{blogRole:blogRole||''});
}


// FAQ do Blog: dúvidas dos alunos com respostas docentes
export async function listBlogQuestions(){
  const snap=await getDocs(query(collection(db,'blogQuestions'),orderBy('createdAt','desc')));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function createBlogQuestion(question){
  const user=signedUser();if(!user)throw Error('Faça login para enviar uma dúvida.');
  const ref=await addDoc(collection(db,'blogQuestions'),{
    title:String(question.title||'').trim(),body:String(question.body||'').trim(),
    authorName:user.displayName||'Aluno',authorUid:user.uid,
    createdAt:serverTimestamp(),answer:'',answerBy:'',answeredAt:null
  });
  return ref.id;
}
export async function answerBlogQuestion(questionId,answer,teacherName){
  const user=signedUser();if(!user)throw Error('Faça login para responder.');
  await updateDoc(doc(db,'blogQuestions',questionId),{answer:String(answer||'').trim(),answerBy:teacherName||user.displayName||'Professor(a)',answeredAt:serverTimestamp(),answerUid:user.uid});
}
