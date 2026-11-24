import {firebaseConfig} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
let auth, db;
export const keys=['biotech_aulas_concluidas','biotech_questionarios_por_aula_v1','biotech_progresso_modulos_v1','biotech_progresso_questionarios','biotech_aula_ativa'];
export function init(){
  if(firebaseConfig.projectId==='PREENCHER')throw Error('Configure o Firebase em site/js/firebase-config.js.');
  const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
}
export const session=()=>new Promise((resolve,reject)=>{const off=onAuthStateChanged(auth,user=>{off();resolve(user);},reject);});
export const login=(email,password)=>signInWithEmailAndPassword(auth,email,password);
export async function signup(name,email,password){
  if(email.trim().toLowerCase().endsWith('@biotech.prof.com'))throw Error('O cadastro docente está desativado. Use uma conta de aluno.');
  const {user}=await createUserWithEmailAndPassword(auth,email,password);
  await setDoc(doc(db,'users',user.uid),{name,email:user.email,role:'student',createdAt:serverTimestamp()});
  return user;
}
export async function profile(user){
  if(user.email?.toLowerCase().endsWith('@biotech.prof.com'))throw Error('Acesso docente temporariamente desativado.');
  const fallback={uid:user.uid,name:user.displayName||user.email?.split('@')[0]||'Aluno',email:user.email,role:'student'};
  try{
    const ref=doc(db,'users',user.uid);
    let snap=await getDoc(ref);
    if(!snap.exists()){
      try {
        await setDoc(ref,{name:fallback.name,email:user.email,role:'student',createdAt:serverTimestamp()});
        snap=await getDoc(ref);
      } catch(error){console.warn('[BioTech] Perfil sem gravação remota:',error);return fallback;}
    }
    const data=snap.data()||{};
    if(data.role==='teacher'||data.role==='professor')throw Error('Conta de professor não habilitada nesta versão.');
    return {...fallback,...data,uid:user.uid,email:user.email};
  }catch(error){
    if(error.message?.includes('Conta de professor'))throw error;
    console.warn('[BioTech] Usando perfil da autenticação:',error);
    return fallback;
  }
}
export async function logout(){
  await signOut(auth);keys.forEach(k=>localStorage.removeItem(k));
  localStorage.removeItem('userLoggedIn');location.href='login.html';
}
export async function hydrate(uid){
  const snap=await getDoc(doc(db,'progress',uid));
  const saved=snap.data()?.data||{};
  // Sem registro remoto: preserve o progresso local existente.
  // Com registro remoto: atualize apenas chaves que realmente foram sincronizadas.
  keys.forEach(k=>{if(Object.prototype.hasOwnProperty.call(saved,k))localStorage.setItem(k,JSON.stringify(saved[k]));});
}
export async function saveProgress(uid){
  const data={};for(const k of keys){try{const raw=localStorage.getItem(k);if(raw!==null)data[k]=JSON.parse(raw);}catch{}}
  // Um único documento do aluno, sem consultar turmas nem funções pagas.
  await setDoc(doc(db,'progress',uid),{data,updatedAt:serverTimestamp()});
}
