/* Shared error reporting */
const logError = (context, error) => {
  console.error(`[portfolio] ${context}:`, error);
};

window.addEventListener('error', event => {
  logError('uncaught error', event.error || event.message);
});

window.addEventListener('unhandledrejection', event => {
  logError('unhandled promise rejection', event.reason);
});

/* Storage: unavailable in private mode or when cookies are blocked */
const readStoredValue = key => {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    logError(`reading "${key}" from localStorage`, error);
    return null;
  }
};

const writeStoredValue = (key, value) => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    logError(`writing "${key}" to localStorage`, error);
    return false;
  }
};

/* Theme */
(function () {
  const saved = readStoredValue('theme');
  if (saved === 'light') document.body.setAttribute('data-theme', 'light');
  const btn = document.getElementById('themeToggle');
  btn?.addEventListener('click', () => {
    const isLight = document.body.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    document.body.setAttribute('data-theme', next);
    writeStoredValue('theme', next);
  });
})();

/* Mobile menu */
(function () {
  const toggle = document.getElementById('menuToggle');
  const links = document.querySelector('.nav-links');
  toggle?.addEventListener('click', () => {
    links?.classList.toggle('open');
  });
})();

/* Navbar shrink on scroll */
(function () {
  const nav = document.getElementById('navbar');
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    const y = window.scrollY;
    if (y > 8) nav?.classList.add('scrolled'); else nav?.classList.remove('scrolled');
    if (y > 400) toTop?.classList.add('show'); else toTop?.classList.remove('show');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop?.addEventListener('click', () => {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      logError('smooth scroll to top', error);
      window.scrollTo(0, 0);
    }
  });
})();

/* Year */
(function () {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
})();

/* Typing animation */
(function () {
  const el = document.getElementById('typewriterText');
  if (!el) return;
  const phrases = [
    'Full Stack Python & Django Developer',
    'I build fast, modern web apps',
    'AI-powered tools & dashboards'
  ];
  if (!phrases.length) return;
  let i = 0;
  let j = 0;
  let deleting = false;
  const speed = { type: 55, delete: 28, pause: 1500 };
  const tick = () => {
    const curr = phrases[i];
    if (!deleting) {
      j++;
      el.textContent = curr.slice(0, j);
      if (j >= curr.length) {
        deleting = true;
        setTimeout(tick, speed.pause);
        return;
      }
      setTimeout(tick, speed.type);
    } else {
      j--;
      el.textContent = curr.slice(0, j);
      if (j <= 0) {
        deleting = false;
        i = (i + 1) % phrases.length;
      }
      setTimeout(tick, speed.delete);
    }
  };
  tick();
})();

/* In-view animations */
(function () {
  const animated = document.querySelectorAll('.project, .section .card');
  const revealAll = () => animated.forEach(el => el.classList.add('in-view'));
  if (!('IntersectionObserver' in window)) {
    logError('in-view animations', new Error('IntersectionObserver is unsupported'));
    revealAll();
    return;
  }
  try {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('in-view');
        });
      },
      { threshold: 0.14 }
    );
    animated.forEach(el => observer.observe(el));
  } catch (error) {
    logError('observing in-view animations', error);
    revealAll();
  }
})();

/* Smooth anchor scrolling */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        e.preventDefault();
        try {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (error) {
          logError(`scrolling to "#${id}"`, error);
          target.scrollIntoView();
        }
        document.querySelector('.nav-links')?.classList.remove('open');
      }
    });
  });
})();

/* Project filters */
(function () {
  const chips = document.querySelectorAll('.filters .chip');
  const cards = document.querySelectorAll('.projects-grid .project');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.getAttribute('data-filter');
      cards.forEach(card => {
        const tech = (card.getAttribute('data-tech') || '').toLowerCase();
        const matches =
          filter === 'all' ||
          tech.split(/\s+/).includes(filter || '') ||
          tech.includes(filter || '');
        card.style.display = matches ? '' : 'none';
      });
    });
  });
})();

/* Contact form: validate and mailto */
(function () {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form) return;

  const setStatus = text => {
    if (status) status.textContent = text;
    else logError('contact form status', new Error(`#formStatus is missing: "${text}"`));
  };

  const readField = id => {
    const field = /** @type {HTMLInputElement | HTMLTextAreaElement | null} */(document.getElementById(id));
    return field ? field.value.trim() : null;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    try {
      const name = readField('name');
      const email = readField('email');
      const message = readField('message');
      if (name === null || email === null || message === null) {
        throw new Error('contact form is missing one of the #name, #email or #message fields');
      }
      const subject = readField('subject') || '';
      const phone = readField('phone') || '';
      if (!name || !email || !message) {
        setStatus('Please fill in all fields.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('Please enter a valid email address.');
        return;
      }
      const finalSubject = subject || ('Portfolio Contact from ' + name);
      const bodyLines = [
        `From: ${name} (${email})`,
        phone ? `Phone: ${phone}` : '',
        '',
        message
      ].filter(Boolean).join('\n');
      const mailto = `mailto:limbadiyahuzef1@gmail.com?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(bodyLines)}`;
      setStatus('Opening your email app...');
      window.location.href = mailto;
      setTimeout(() => setStatus('If your email app did not open, please copy and email manually.'), 1200);
    } catch (error) {
      logError('submitting the contact form', error);
      setStatus('Something went wrong. Please email limbadiyahuzef1@gmail.com directly.');
    }
  });
})();
