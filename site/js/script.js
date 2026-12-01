const themeToggle = document.getElementById('themeToggle');
const knob = themeToggle ? themeToggle.querySelector('.knob') : null;

// O tema escolhido aqui vale para a home, apostila, blog e dimensão 360 (ver js/theme.js).
function syncKnob() {
  if (knob && window.BioTheme) {
    knob.textContent = BioTheme.get() === 'dark' ? '☀️' : '🌙';
  }
}
syncKnob();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    if (window.BioTheme) BioTheme.toggle();
    syncKnob();
  });
}

const tabLogin = document.getElementById('tabLogin');
const tabSignup = document.getElementById('tabSignup');
const loginPanel = document.getElementById('loginPanel');
const signupPanel = document.getElementById('signupPanel');
const goSignup = document.getElementById('goSignup');
const goLogin = document.getElementById('goLogin');

function showLogin() {
  tabLogin.classList.add('active');
  tabSignup.classList.remove('active');
  loginPanel.classList.add('active');
  signupPanel.classList.remove('active');
}

function showSignup() {
  document.getElementById('loginSuccess')?.classList.remove('show');
  tabSignup.classList.add('active');
  tabLogin.classList.remove('active');
  signupPanel.classList.add('active');
  loginPanel.classList.remove('active');
}

tabLogin.addEventListener('click', showLogin);
tabSignup.addEventListener('click', showSignup);
goSignup.addEventListener('click', showSignup);
goLogin.addEventListener('click', showLogin);


const explain=e=>({'auth/invalid-credential':'E-mail ou senha incorretos.','auth/email-already-in-use':'E-mail já cadastrado.','auth/weak-password':'Use uma senha com pelo menos 6 caracteres.','auth/invalid-email':'Informe um e-mail válido.','auth/too-many-requests':'Muitas tentativas. Aguarde e tente novamente.'}[e.code]||e.message);
async function submit(kind){
 const button=document.getElementById(kind+'Btn'),error=document.getElementById(kind+'Error');
 button.disabled=true;error.style.display='none';
 if(kind==='login')document.getElementById('loginSuccess')?.classList.remove('show');
 try {
  const email=document.getElementById(kind+'Email').value.trim().toLowerCase(),password=document.getElementById(kind+'Pass').value;
  if(kind==='login' && !email.endsWith('@biotech.educ.com') && !email.endsWith('@biotech.docente.com')){
   throw Error('Use seu e-mail institucional (@biotech.educ.com ou @biotech.docente.com).');
  }
  if(kind==='signup'){
   const name=document.getElementById('signupName').value.trim();
   if(!name||!email||password.length<6)throw Error('Preencha nome, e-mail e uma senha com pelo menos 6 caracteres.');
   if(password!==document.getElementById('signupPass2').value)throw Error('As senhas não coincidem.');
   await BioDB.signup(name,email,password);
   // Cadastro concluído: mostrar login, sem autenticação automática.
   document.getElementById('loginEmail').value=email;
   document.getElementById('loginPass').value='';
   for(const id of ['signupPass','signupPass2'])document.getElementById(id).value='';
   showLogin();
   document.getElementById('loginSuccess')?.classList.add('show');
   document.getElementById('loginPass').focus();
   return;
  }
  await BioDB.login(email,password);
  const user=await BioDB.session();
  const p=await BioDB.profile(user);
  location.replace(p.role==='teacher'?'professor.html':'apostila.html');
 }catch(e){error.textContent=explain(e);error.style.display='block';}finally{button.disabled=false;}
}
document.getElementById('loginBtn').onclick=()=>submit('login');
document.getElementById('signupBtn').onclick=()=>submit('signup');
