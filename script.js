const links = document.querySelectorAll('nav a');
const sections = document.querySelectorAll('section, footer');
const slides = document.querySelectorAll('.slide');
const progressBar = document.querySelector('.progress-bar');

function updateActiveLink() {
  const offset = window.innerHeight / 2;
  let activeId = 'hero';

  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top <= offset && rect.bottom >= offset) {
      activeId = section.id;
    }
  });

  links.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
  });
}

function updateProgress() {
  if (!progressBar) return;
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('visible', entry.isIntersecting);
    });
  },
  { threshold: 0.2 }
);

slides.forEach((slide) => observer.observe(slide));

window.addEventListener('scroll', () => {
  updateActiveLink();
  updateProgress();
});
window.addEventListener('resize', () => {
  updateActiveLink();
  updateProgress();
});

updateActiveLink();
updateProgress();
