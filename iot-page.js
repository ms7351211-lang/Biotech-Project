const menuBtn = document.querySelector('.menu-btn');
const header = document.querySelector('.header');
menuBtn?.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav a').forEach(a => {
  a.addEventListener('click', () => header.classList.remove('menu-open'));
});
