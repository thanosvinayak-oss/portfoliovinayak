const links = document.querySelectorAll('nav a');
const sections = document.querySelectorAll('section, footer');
const slides = document.querySelectorAll('.slide');
const progressBar = document.querySelector('.progress-bar');

// Analytics helper
function trackEvent(eventName, eventData = {}) {
  if (typeof gtag !== 'undefined') {
    gtag('event', eventName, eventData);
  }
  // Fallback: log locally for debugging
  console.log(`[Event] ${eventName}`, eventData);
}

// Track page visit
trackEvent('page_view', {
  page_title: document.title,
  page_location: window.location.href
});

// Track section views
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      trackEvent('section_view', {
        section_name: entry.target.id || entry.target.tagName
      });
    }
  });
}, { threshold: 0.3 });

sections.forEach((section) => sectionObserver.observe(section));

// Theme system
const themeToggle = document.getElementById('themeToggle');
const themePalette = document.getElementById('themePalette');
const colorPickerModal = document.getElementById('colorPickerModal');
const closeColorPicker = document.getElementById('closeColorPicker');
const applyColors = document.getElementById('applyColors');
const accentColorInput = document.getElementById('accentColor');
const accentStrongColorInput = document.getElementById('accentStrongColor');
const presetBtns = document.querySelectorAll('.preset-btn');

const THEME_KEY = 'portfolio-theme';
const COLORS_KEY = 'portfolio-colors';
const CURRENT_PRESET_KEY = 'portfolio-preset';

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
  const savedPreset = localStorage.getItem(CURRENT_PRESET_KEY) || 'blue';
  const savedColors = localStorage.getItem(COLORS_KEY);
  
  document.documentElement.classList.toggle('light-theme', savedTheme === 'light');
  document.documentElement.setAttribute('data-theme', savedPreset);
  
  if (savedColors) {
    const colors = JSON.parse(savedColors);
    document.documentElement.style.setProperty('--accent', colors.accent);
    document.documentElement.style.setProperty('--accent-strong', colors.accentStrong);
  }
  
  updateColorInputs();
}

function updateColorInputs() {
  const style = getComputedStyle(document.documentElement);
  const accentVal = style.getPropertyValue('--accent').trim();
  const accentStrongVal = style.getPropertyValue('--accent-strong').trim();
  
  accentColorInput.value = rgbToHex(accentVal);
  accentStrongColorInput.value = rgbToHex(accentStrongVal);
}

function rgbToHex(color) {
  if (color.startsWith('#')) return color;
  const rgb = color.match(/\\d+/g);
  if (!rgb || rgb.length < 3) return '#60a5fa';
  return '#' + rgb.slice(0, 3).map(x => {
    const hex = parseInt(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

themeToggle.addEventListener('click', () => {
  const isLight = document.documentElement.classList.toggle('light-theme');
  localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
  trackEvent('theme_toggle', {
    theme: isLight ? 'light' : 'dark'
  });
});

themePalette.addEventListener('click', () => {
  colorPickerModal.removeAttribute('hidden');
  updateColorInputs();
  trackEvent('color_picker_opened');
});

closeColorPicker.addEventListener('click', () => {
  colorPickerModal.setAttribute('hidden', '');
});

colorPickerModal.addEventListener('click', (e) => {
  if (e.target === colorPickerModal) {
    colorPickerModal.setAttribute('hidden', '');
  }
});

presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.preset;
    const style = btn.getAttribute('style');
    const accentMatch = style.match(/--accent: (#[0-9a-fA-F]+)/i);
    const accentStrongMatch = style.match(/--accent-strong: (#[0-9a-fA-F]+)/i);
    
    if (accentMatch && accentStrongMatch) {
      accentColorInput.value = accentMatch[1];
      accentStrongColorInput.value = accentStrongMatch[1];
      updatePresetActive(preset);
    }
  });
});

function updatePresetActive(preset) {
  presetBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === preset);
  });
}

applyColors.addEventListener('click', () => {
  const accent = accentColorInput.value;
  const accentStrong = accentStrongColorInput.value;
  
  document.documentElement.style.setProperty('--accent', accent);
  document.documentElement.style.setProperty('--accent-strong', accentStrong);
  
  const colors = { accent, accentStrong };
  localStorage.setItem(COLORS_KEY, JSON.stringify(colors));
  localStorage.setItem(CURRENT_PRESET_KEY, 'custom');
  
  updatePresetActive('custom');
  colorPickerModal.setAttribute('hidden', '');
  
  trackEvent('colors_applied', {
    accent: accent,
    accent_strong: accentStrong
  });
});

initTheme();

// Track CTA button clicks
document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const href = btn.getAttribute('href') || btn.textContent;
    trackEvent('cta_clicked', {
      button_text: btn.textContent.trim(),
      target: href
    });
  });
});

// Track navigation clicks
links.forEach((link) => {
  link.addEventListener('click', () => {
    trackEvent('nav_clicked', {
      nav_item: link.textContent.trim(),
      target: link.getAttribute('href')
    });
  });
});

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

slides.forEach((slide) => {
  const contentChildren = slide.querySelectorAll('.content > *');
  contentChildren.forEach((child, index) => {
    child.style.transitionDelay = `${index * 80}ms`;
  });
  observer.observe(slide);
});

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
