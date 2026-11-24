const menuBtn = document.querySelector('.menu-btn');
const header = document.querySelector('.header');
menuBtn?.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', open);
});

document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => header.classList.remove('menu-open')));

const toast = document.getElementById('toast');
function showToast(text) { toast.textContent = text; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3000) }

document.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', () => {
  document.getElementById('contato').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => showToast(btn.dataset.action === 'bolsa' ? 'Preencha seus dados para solicitar sua bolsa.' : 'Preencha seus dados para indicar um amigo.'), 500);
}));

const form = document.getElementById('leadForm');
form.addEventListener('submit', e => {
  e.preventDefault();
  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();
  const curso = document.getElementById('curso').value;
  const mensagem = document.getElementById('mensagem').value.trim();
  if (!nome || !email || !whatsapp || !curso) { showToast('Preencha todos os campos obrigatórios.'); return }
  const texto = `Olá, BioTech University!%0A%0ANome: ${encodeURIComponent(nome)}%0AE-mail: ${encodeURIComponent(email)}%0AWhatsApp: ${encodeURIComponent(whatsapp)}%0ACurso: ${encodeURIComponent(curso)}%0AMensagem: ${encodeURIComponent(mensagem)}`;
  // Troque 5511999999999 pelo número oficial da faculdade.
  const numero = '5511988268746';
  window.open(`https://wa.me/${numero}?text=${texto}`, '_blank', 'noopener');
  showToast('Abrindo o WhatsApp...');
});
