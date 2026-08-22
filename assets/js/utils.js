/* Shared helpers used by the page scripts. Loaded before main.js. */
(function (global) {
  const CONTACT = {
    email: 'limbadiyahuzef1@gmail.com',
    phone: '910495338'
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const byId = id => document.getElementById(id);

  const on = (target, type, handler, options) => target?.addEventListener(type, handler, options);

  const toggleClass = (el, className, active) => el?.classList.toggle(className, active);

  const setActive = (elements, activeEl, className = 'active') =>
    elements.forEach(el => toggleClass(el, className, el === activeEl));

  const trimmedValue = id => (byId(id)?.value ?? '').trim();

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToElement = el => el?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const mailtoLink = ({ to, subject, body }) =>
    `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  global.PortfolioUtils = {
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
  };
})(window);
