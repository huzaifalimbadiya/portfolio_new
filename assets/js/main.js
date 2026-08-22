const {
  CONTACT,
  $,
  $$,
  byId,
  on,
  toggleClass,
  setActive,
  trimmedValue,
  scrollToTop,
  scrollToElement,
  mailtoLink
} = window.PortfolioUtils;

/* Theme */
(function () {
  const setTheme = theme => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  };
  if (localStorage.getItem('theme') === 'light') document.body.setAttribute('data-theme', 'light');
  on(byId('themeToggle'), 'click', () => {
    const isLight = document.body.getAttribute('data-theme') === 'light';
    setTheme(isLight ? 'dark' : 'light');
  });
})();

/* Mobile menu */
(function () {
  const links = $('.nav-links');
  on(byId('menuToggle'), 'click', () => toggleClass(links, 'open'));
})();

/* Navbar shrink on scroll */
(function () {
  const nav = byId('navbar');
  const toTop = byId('toTop');
  const onScroll = () => {
    const y = window.scrollY;
    toggleClass(nav, 'scrolled', y > 8);
    toggleClass(toTop, 'show', y > 400);
  };
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();
  on(toTop, 'click', scrollToTop);
})();

/* Year */
(function () {
  const el = byId('year');
  if (el) el.textContent = String(new Date().getFullYear());
})();

/* Typing animation */
(function () {
  const el = byId('typewriterText');
  if (!el) return;
  const phrases = [
    'Full Stack Python & Django Developer',
    'I build fast, modern web apps',
    'AI-powered tools & dashboards'
  ];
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
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('in-view');
      });
    },
    { threshold: 0.14 }
  );
  $$('.project, .section .card').forEach(el => observer.observe(el));
})();

/* Smooth anchor scrolling */
(function () {
  $$('a[href^="#"]').forEach(a => {
    on(a, 'click', e => {
      const id = a.getAttribute('href')?.slice(1);
      const target = id ? byId(id) : null;
      if (target) {
        e.preventDefault();
        scrollToElement(target);
        toggleClass($('.nav-links'), 'open', false);
      }
    });
  });
})();

/* Project filters */
(function () {
  const chips = $$('.filters .chip');
  const cards = $$('.projects-grid .project');
  chips.forEach(chip => {
    on(chip, 'click', () => {
      setActive(chips, chip);
      const filter = chip.getAttribute('data-filter') || '';
      cards.forEach(card => {
        const tech = (card.getAttribute('data-tech') || '').toLowerCase();
        const matches = filter === 'all' || tech.split(/\s+/).includes(filter) || tech.includes(filter);
        card.style.display = matches ? '' : 'none';
      });
    });
  });
})();

/* Contact form: validate and mailto */
(function () {
  const form = byId('contactForm');
  const status = byId('formStatus');
  if (!form) return;
  on(form, 'submit', e => {
    e.preventDefault();
    const name = trimmedValue('name');
    const email = trimmedValue('email');
    const subject = trimmedValue('subject');
    const phone = trimmedValue('phone');
    const message = trimmedValue('message');
    if (!name || !email || !message) {
      status.textContent = 'Please fill in all fields.';
      return;
    }
    const body = [`From: ${name} (${email})`, phone ? `Phone: ${phone}` : '', '', message]
      .filter(Boolean)
      .join('\n');
    status.textContent = 'Opening your email app...';
    window.location.href = mailtoLink({
      to: CONTACT.email,
      subject: subject || `Portfolio Contact from ${name}`,
      body
    });
    setTimeout(() => (status.textContent = 'If your email app did not open, please copy and email manually.'), 1200);
  });
})();
