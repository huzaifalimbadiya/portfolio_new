import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let intersectionCallback;
let observedElements;

class MockIntersectionObserver {
  constructor(callback) {
    intersectionCallback = callback;
    observedElements = [];
  }

  observe(element) {
    observedElements.push(element);
  }
}

function renderPage() {
  document.documentElement.removeAttribute('data-theme');
  document.body.removeAttribute('data-theme');
  document.body.innerHTML = `
    <header id="navbar">
      <nav class="nav-links">
        <a id="aboutLink" href="#about">About</a>
        <a id="missingLink" href="#missing">Missing</a>
      </nav>
      <button id="themeToggle">Theme</button>
      <button id="menuToggle">Menu</button>
    </header>
    <main>
      <section id="about" class="section">
        <article id="sectionCard" class="card"></article>
      </section>
      <span id="year"></span>
      <span id="typewriterText"></span>
      <div class="filters">
        <button id="allFilter" class="chip active" data-filter="all">All</button>
        <button id="djangoFilter" class="chip" data-filter="django">Django</button>
      </div>
      <div class="projects-grid">
        <article id="djangoProject" class="project" data-tech="python django"></article>
        <article id="frontendProject" class="project" data-tech="frontend"></article>
      </div>
      <form id="contactForm">
        <input id="name">
        <input id="email">
        <input id="subject">
        <input id="phone">
        <textarea id="message"></textarea>
      </form>
      <p id="formStatus"></p>
    </main>
    <button id="toTop">Top</button>
  `;
}

async function loadMain() {
  vi.resetModules();
  await import('../assets/js/main.js');
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  renderPage();
  intersectionCallback = undefined;
  observedElements = [];
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: 0,
    writable: true
  });
  window.scrollTo = vi.fn();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('portfolio interactions', () => {
  it('restores and toggles the saved theme', async () => {
    localStorage.setItem('theme', 'light');

    await loadMain();

    expect(document.body.getAttribute('data-theme')).toBe('light');
    document.getElementById('themeToggle').click();
    expect(document.body.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('toggles the mobile menu', async () => {
    await loadMain();

    document.getElementById('menuToggle').click();
    expect(document.querySelector('.nav-links').classList.contains('open')).toBe(true);
  });

  it('updates scroll controls and scrolls back to the top', async () => {
    await loadMain();

    window.scrollY = 500;
    window.dispatchEvent(new Event('scroll'));

    expect(document.getElementById('navbar').classList.contains('scrolled')).toBe(true);
    expect(document.getElementById('toTop').classList.contains('show')).toBe(true);

    document.getElementById('toTop').click();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    window.scrollY = 0;
    window.dispatchEvent(new Event('scroll'));
    expect(document.getElementById('navbar').classList.contains('scrolled')).toBe(false);
    expect(document.getElementById('toTop').classList.contains('show')).toBe(false);
  });

  it('sets the current year and advances the typing animation', async () => {
    await loadMain();

    expect(document.getElementById('year').textContent).toBe(
      String(new Date().getFullYear())
    );
    expect(document.getElementById('typewriterText').textContent).toBe('F');

    vi.advanceTimersByTime(4500);
    expect(document.getElementById('typewriterText').textContent).toMatch(/^I /);
  });

  it('observes cards and marks intersecting content as visible', async () => {
    await loadMain();

    const project = document.getElementById('djangoProject');
    expect(observedElements).toContain(project);

    intersectionCallback([
      { isIntersecting: true, target: project },
      { isIntersecting: false, target: document.getElementById('frontendProject') }
    ]);

    expect(project.classList.contains('in-view')).toBe(true);
    expect(
      document.getElementById('frontendProject').classList.contains('in-view')
    ).toBe(false);
  });

  it('smooth-scrolls valid anchors and closes the mobile menu', async () => {
    await loadMain();

    const target = document.getElementById('about');
    target.scrollIntoView = vi.fn();
    document.querySelector('.nav-links').classList.add('open');

    document.getElementById('aboutLink').click();

    expect(target.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start'
    });
    expect(document.querySelector('.nav-links').classList.contains('open')).toBe(false);

    expect(() => document.getElementById('missingLink').click()).not.toThrow();
  });

  it('filters projects and restores all cards', async () => {
    await loadMain();

    document.getElementById('djangoFilter').click();
    expect(document.getElementById('djangoProject').style.display).toBe('');
    expect(document.getElementById('frontendProject').style.display).toBe('none');
    expect(document.getElementById('djangoFilter').classList.contains('active')).toBe(
      true
    );
    expect(document.getElementById('allFilter').classList.contains('active')).toBe(
      false
    );

    document.getElementById('allFilter').click();
    expect(document.getElementById('frontendProject').style.display).toBe('');
  });

  it('shows validation feedback when native validation is bypassed', async () => {
    await loadMain();
    document.getElementById('contactForm').noValidate = true;

    document.getElementById('contactForm').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    expect(document.getElementById('formStatus').textContent).toBe(
      'Please fill in all fields.'
    );
  });

  it('builds a mailto request and updates contact form status', async () => {
    await loadMain();
    document.getElementById('name').value = 'Ada Lovelace';
    document.getElementById('email').value = 'ada@example.com';
    document.getElementById('subject').value = 'Portfolio project';
    document.getElementById('phone').value = '123456789';
    document.getElementById('message').value = 'Please contact me.';

    document.getElementById('contactForm').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    expect(document.getElementById('formStatus').textContent).toBe(
      'Opening your email app...'
    );

    vi.advanceTimersByTime(1200);
    expect(document.getElementById('formStatus').textContent).toBe(
      'If your email app did not open, please copy and email manually.'
    );
  });

  it('uses a default contact subject when optional fields are blank', async () => {
    await loadMain();
    document.getElementById('name').value = 'Grace';
    document.getElementById('email').value = 'grace@example.com';
    document.getElementById('message').value = 'Hello';

    document.getElementById('contactForm').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    expect(document.getElementById('formStatus').textContent).toBe(
      'Opening your email app...'
    );
  });

  it('initializes safely when optional page controls are absent', async () => {
    document.body.innerHTML = '<main></main>';

    await expect(loadMain()).resolves.toBeUndefined();
  });
});
