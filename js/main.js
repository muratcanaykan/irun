// Bütün sayfalarda çalışan ortak kodlar: menü, tema, header, animasyonlar

const root = document.documentElement;
const THEME_KEY = 'irun-theme';
const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
const desktopQuery = window.matchMedia('(min-width: 900px)');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');


// ---------- localStorage yardımcıları ----------

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch (error) {
    // gizli sekmede kayıt yapılamayabilir, sorun değil
  }
}


// ---------- Tema (gündüz / gece koşusu) ----------

function getSystemTheme() {
  return darkSchemeQuery.matches ? 'dark' : 'light';
}

function getCurrentTheme() {
  if (root.classList.contains('theme-dark')) return 'dark';
  if (root.classList.contains('theme-light')) return 'light';
  return getSystemTheme();
}

function setTheme(theme) {
  root.classList.remove('theme-dark', 'theme-light');

  // seçilen tema sistemle aynıysa tercihi silip sisteme bırakıyoruz
  if (theme === getSystemTheme()) {
    writeStorage(THEME_KEY, null);
  } else {
    root.classList.add('theme-' + theme);
    writeStorage(THEME_KEY, theme);
  }
}

const themeToggle = document.querySelector('.theme-toggle');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  });
}

// başka sekmede tema değişirse bu sekme de uysun
window.addEventListener('storage', (event) => {
  if (event.key !== THEME_KEY) return;
  root.classList.remove('theme-dark', 'theme-light');
  if (event.newValue === 'dark' || event.newValue === 'light') {
    root.classList.add('theme-' + event.newValue);
  }
});


// ---------- Mobil menü ----------

const navToggle = document.querySelector('.nav-toggle');
const siteMenu = document.querySelector('.site-menu');
const pageParts = document.querySelectorAll('main, .site-footer');

function setMenuOpen(isOpen) {
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.querySelector('.nav-toggle__label').textContent = isOpen ? 'Kapat' : 'Menü';
  siteMenu.classList.toggle('is-open', isOpen);
  document.body.classList.toggle('menu-open', isOpen);

  // menü açıkken arkadaki içeriğe klavyeyle gidilmesin
  pageParts.forEach((part) => {
    part.inert = isOpen;
  });
}

if (navToggle && siteMenu) {
  navToggle.addEventListener('click', () => {
    setMenuOpen(!siteMenu.classList.contains('is-open'));
  });

  siteMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteMenu.classList.contains('is-open')) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  // masaüstüne geçince açık kalan menüyü kapat
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) {
      setMenuOpen(false);
    }
  });
}


// ---------- Kayınca header'ın hap şekline geçmesi ----------

const siteHeader = document.querySelector('.site-header');

function updateHeader() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
}

if (siteHeader) {
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
}


// ---------- Maskotun gözleri imleci takip ediyor ----------

const eyeGroups = [
  { selector: '.mascot__pupil', maxMove: 9 },
  { selector: '.brand__mark .eye', maxMove: 1.6 }
];

function moveEyes(pointerX, pointerY) {
  eyeGroups.forEach((group) => {
    document.querySelectorAll(group.selector).forEach((pupil) => {
      // her göz kendi merkezine göre hesaplanıyor
      const rect = pupil.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const angle = Math.atan2(pointerY - centerY, pointerX - centerX);
      const distance = Math.min(group.maxMove, Math.hypot(pointerX - centerX, pointerY - centerY) / 25);

      pupil.style.translate = `${Math.cos(angle) * distance}px ${Math.sin(angle) * distance}px`;
    });
  });
}

let eyeFrame = null;

window.addEventListener('pointermove', (event) => {
  if (eyeFrame) return;
  eyeFrame = requestAnimationFrame(() => {
    moveEyes(event.clientX, event.clientY);
    eyeFrame = null;
  });
});


// ---------- Kayan yazıyı durdurma ----------

document.querySelectorAll('.ticker').forEach((ticker) => {
  const pauseButton = ticker.querySelector('.ticker__pause');
  if (!pauseButton) return;

  pauseButton.addEventListener('click', () => {
    const isPaused = ticker.classList.toggle('is-paused');
    pauseButton.textContent = isPaused ? 'Oynat' : 'Durdur';
  });
});


// ---------- Kaydırınca beliren bölümler ----------

function setupReveal() {
  const revealTargets = document.querySelectorAll(
    '.section__head, .story__text, .club__text, .step, .timeline__item, .value, .info-card, .photo, .faq__list, .cta-band'
  );

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach((target) => {
    target.classList.add('reveal');
    observer.observe(target);
  });
}

setupReveal();


// ---------- Footer'daki yıl ----------

document.querySelectorAll('.current-year').forEach((element) => {
  element.textContent = new Date().getFullYear();
});
