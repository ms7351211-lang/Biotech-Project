const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,updateDoc,collection,query,where,getDocs}=require('firebase/firestore');
const fs=require('fs'),path=require('path');
(async()=>{const env=await initializeTestEnvironment({projectId:'demo-biotech',firestore:{rules:fs.readFileSync(process.env.RULES_PATH||path.resolve(__dirname,'../firestore.rules'),'utf8')}});
try{
await env.withSecurityRulesDisabled(async ctx=>{const db=ctx.firestore();for(const [id,role]of [['t1','teacher'],['t2','teacher'],['s1','student'],['s2','student']])await setDoc(doc(db,'users',id),{role,name:id,email:`${id}@example.com`});await setDoc(doc(db,'classes','c1'),{teacherId:'t1',name:'Turma',studentIds:['s1']});await setDoc(doc(db,'classes/c1/studentProgress/s1'),{data:{nota:80}});await setDoc(doc(db,'progress/s1'),{data:{}});await setDoc(doc(db,'classes/c1/notices/n1'),{title:'Aviso',body:'Olá',authorId:'t1'});});
const s1=env.authenticatedContext('s1',{email:'s1@example.com'}).firestore(),s2=env.authenticatedContext('s2').firestore(),t1=env.authenticatedContext('t1').firestore(),t2=env.authenticatedContext('t2').firestore(),guest=env.unauthenticatedContext().firestore();
await assertFails(getDoc(doc(guest,'classes/c1')));
await assertSucceeds(getDoc(doc(s1,'classes/c1')));await assertFails(getDoc(doc(s2,'classes/c1')));await assertFails(getDoc(doc(t2,'classes/c1')));
await assertFails(updateDoc(doc(s1,'users/s1'),{role:'teacher'}));await assertFails(setDoc(doc(env.authenticatedContext('new',{email:'new@example.com'}).firestore(),'users/new'),{role:'teacher',name:'Invasor',email:'new@example.com'}));
await assertSucceeds(setDoc(doc(t1,'classes/c1/notices/n2'),{title:'Aula',body:'Leitura',author:'Professor',authorId:'t1',createdAt:new Date()}));await assertFails(setDoc(doc(s1,'classes/c1/notices/n3'),{title:'Ataque',body:'x',authorId:'s1'}));await assertFails(getDoc(doc(s2,'classes/c1/notices/n1')));
await assertSucceeds(getDoc(doc(t1,'classes/c1/studentProgress/s1')));await assertFails(getDoc(doc(t2,'classes/c1/studentProgress/s1')));await assertFails(getDoc(doc(t1,'progress/s1')));await assertSucceeds(setDoc(doc(s1,'progress/s1'),{data:{nota:80},updatedAt:new Date()}));await assertFails(setDoc(doc(s2,'progress/s1'),{data:{}}));await assertSucceeds(setDoc(doc(s1,'classes/c1/studentProgress/s1'),{data:{nota:90},updatedAt:new Date()}));await assertFails(setDoc(doc(s2,'classes/c1/studentProgress/s2'),{data:{nota:99}}));await assertFails(setDoc(doc(t1,'classes/c1/studentProgress/s1'),{data:{nota:99}}));
await assertSucceeds(getDocs(query(collection(t1,'classes'),where('teacherId','==','t1'))));await assertSucceeds(getDocs(query(collection(s1,'classes'),where('studentIds','array-contains','s1'))));
console.log('Firestore security checks passed.');
}finally{await env.cleanup();}})().catch(e=>{console.error(e);process.exit(1)});
