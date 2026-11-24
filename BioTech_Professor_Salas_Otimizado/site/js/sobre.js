// Navbar scroll
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// Hero image load
const heroImg = document.getElementById('heroImg');

setTimeout(() => {
  heroImg.classList.add('loaded');
}, 100);

// Particles
const container = document.getElementById('particles');

for (let i = 0; i < 18; i++) {
  const p = document.createElement('div');
  p.className = 'particle';

  const size = 3 + Math.random() * 5;

  p.style.cssText = `
    width:${size}px;
    height:${size}px;
    left:${Math.random() * 100}%;
    bottom:${Math.random() * 40}%;
    --dur:${4 + Math.random() * 5}s;
    --delay:${Math.random() * 6}s;
  `;

  container.appendChild(p);
}

// Reveal animation
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, {
  threshold: 0.12
});

document.querySelectorAll('.reveal').forEach(el => {
  observer.observe(el);
});

// Timeline
document.querySelectorAll('.timeline-item').forEach((item, i) => {
  item.style.transitionDelay = `${i * 0.1}s`;
  observer.observe(item);
});

// Counters
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {

      const el = e.target;
      const target = +el.dataset.count;

      let current = 0;
      const step = Math.ceil(target / 50);

      const timer = setInterval(() => {

        current = Math.min(current + step, target);
        el.childNodes[0].textContent = current;

        if (current >= target) {
          clearInterval(timer);
        }

      }, 30);

      counterObs.unobserve(el);
    }
  });
}, {
  threshold: 0.5
});

document.querySelectorAll('[data-count]').forEach(el => {
  counterObs.observe(el);
});