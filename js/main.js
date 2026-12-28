/* ═══════════════════════════════════════════════════════
   JG DIGITALHUB — main.js (loaded on every page)
   1. Theme toggle (dark / light), defaults to dark each session
   2. Mobile hamburger menu
   3. Active nav link on scroll
   4. Scroll-reveal animations
   5. Header shadow on scroll
   6. Footer year
   7. FAQ accordion
   8. Contact form
   The chatbot lives in js/tanya.js
═══════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────
   1. THEME TOGGLE
───────────────────────────────────────────────────── */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const THEME_KEY   = 'pixlurk-theme';

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  // sessionStorage clears when the browser/tab is closed, so every fresh
  // visit starts in dark mode. The toggle still persists within a session.
  sessionStorage.setItem(THEME_KEY, theme);
}

(function initTheme() {
  const saved = sessionStorage.getItem(THEME_KEY);
  setTheme(saved || 'dark');
})();

themeToggle.addEventListener('click', () => {
  setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});


/* ─────────────────────────────────────────────────────
   2. MOBILE HAMBURGER MENU
───────────────────────────────────────────────────── */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function setMenu(open) {
  hamburger.classList.toggle('is-open', open);
  mobileMenu.classList.toggle('is-open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Close mobile menu' : 'Open mobile menu');
}

hamburger.addEventListener('click', () => setMenu(!hamburger.classList.contains('is-open')));

mobileMenu.querySelectorAll('.mobile-menu__link').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});

// Close on outside click or Escape
document.addEventListener('click', e => {
  if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && hamburger.classList.contains('is-open')) {
    setMenu(false);
    hamburger.focus();
  }
});


/* ─────────────────────────────────────────────────────
   3. ACTIVE NAV LINK ON SCROLL
───────────────────────────────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav__link');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => sectionObserver.observe(s));


/* ─────────────────────────────────────────────────────
   4. SCROLL-REVEAL ANIMATIONS
   Elements with [data-animate] fade/slide in when visible
───────────────────────────────────────────────────── */
const animEls = document.querySelectorAll('[data-animate]');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger siblings within the same parent
      const siblings = [...entry.target.parentElement.querySelectorAll('[data-animate]')];
      const idx = siblings.indexOf(entry.target);
      const delay = (idx % 4) * 80;

      setTimeout(() => {
        entry.target.classList.add('is-visible');
      }, delay);

      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

animEls.forEach(el => revealObserver.observe(el));


/* ─────────────────────────────────────────────────────
   5. HEADER SHADOW ON SCROLL
───────────────────────────────────────────────────── */
const siteHeader = document.getElementById('siteHeader');

window.addEventListener('scroll', () => {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 20);
}, { passive: true });


/* ─────────────────────────────────────────────────────
   6. FOOTER YEAR
───────────────────────────────────────────────────── */
const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ─────────────────────────────────────────────────────
   7. FAQ ACCORDION
───────────────────────────────────────────────────── */
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
  const btn    = item.querySelector('.faq-item__question');
  const answer = item.querySelector('.faq-item__answer');

  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('is-open');
    // Read scrollHeight before the "close all" writes below force a reflow to answer it.
    const targetHeight = isOpen ? null : answer.scrollHeight + 20 + 'px';

    // Close all
    faqItems.forEach(i => {
      i.classList.remove('is-open');
      i.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
      i.querySelector('.faq-item__answer').style.maxHeight = null;
    });

    // Open clicked (toggle off if already open)
    if (!isOpen) {
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = targetHeight;
    }
  });
});


/* ─────────────────────────────────────────────────────
   8. CONTACT FORM — sends through web3forms.com
   Without JavaScript the browser still validates and posts the form.
───────────────────────────────────────────────────── */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.noValidate = true; // our own inline messages replace the browser's

  const btn     = document.getElementById('submitBtn');
  const result  = document.getElementById('formResult');
  const website = document.getElementById('c-website');
  const noSite  = document.getElementById('c-nosite');

  // Each rule returns an error message, or '' when the field is fine
  const rules = {
    'c-name':    v => v ? '' : 'Please enter your name.',
    'c-email':   v => !v ? 'Please enter your email address.'
                   : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email looks incomplete. Example: name@business.com',
    'c-website': v => !v || noSite.checked || /^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(v)
                   ? '' : 'Please enter a web address like yourbusiness.com, or leave it blank.',
    'c-message': v => v ? '' : 'Please tell us what you need help with.'
  };

  function check(id) {
    const field = document.getElementById(id);
    const msg   = rules[id](field.value.trim());
    document.getElementById(id + '-error').textContent = msg;
    if (msg) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !msg;
  }

  Object.keys(rules).forEach(id => {
    const field = document.getElementById(id);
    // Check when leaving a filled-in field, then clear the error as soon as it is fixed
    field.addEventListener('blur',  () => { if (field.value.trim()) check(id); });
    field.addEventListener('input', () => { if (field.hasAttribute('aria-invalid')) check(id); });
  });

  function syncNoSite() {
    website.disabled = noSite.checked;
    check('c-website');
  }
  noSite.addEventListener('change', syncNoSite);

  // "Get a Free Quote" (no website yet) ticks the box for the visitor
  document.querySelectorAll('[data-no-website]').forEach(el => {
    el.addEventListener('click', () => { noSite.checked = true; syncNoSite(); });
  });

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    result.className = 'form__result';
    result.textContent = '';

    const bad = Object.keys(rules).filter(id => !check(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); return; }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const res  = await fetch(contactForm.action, { method: 'POST', body: new FormData(contactForm) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Submission failed');
      result.textContent = 'Thank you! Your message is on its way. We\'ll reply within 24 hours.';
      result.classList.add('form__result--success');
      contactForm.reset();
      syncNoSite();
    } catch (err) {
      console.error('Contact form:', err);
      result.textContent = 'Your message didn\'t send. Please try again, or email joelgacho.ffseo@gmail.com.';
      result.classList.add('form__result--error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send Message';
    }
  });
}

/* ─── 9. Hero phone: replays the chat and turns with the mouse ─── */
(() => {
  const stage = document.getElementById('phoneStage');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Length of one round, in milliseconds. Phones hide the pop-up cards that
  // appear last, so their round is shorter.
  const LOOP = matchMedia('(max-width: 600px)').matches ? 10500 : 16000;
  const canHover = matchMedia('(hover: hover)').matches; // a tap on a touch screen leaves :hover stuck
  const chat = stage.getAnimations({ subtree: true });
  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);

  setInterval(() => {
    // Wait while the visitor is pointing at the phone or can't see it
    if (!onScreen || document.hidden || (canHover && stage.matches(':hover'))) return;
    stage.classList.add('is-resetting');
    setTimeout(() => {
      chat.forEach(a => { a.currentTime = 0; a.play(); });
      stage.classList.remove('is-resetting');
    }, 500);
  }, LOOP);

  // Mouse only: the phone leans a few degrees toward the pointer
  if (!matchMedia('(hover: hover) and (min-width: 1025px)').matches) return;
  const hero = document.getElementById('hero');
  hero.addEventListener('pointermove', e => {
    stage.style.setProperty('--ry', `${-15 + (e.clientX / innerWidth - 0.5) * 18}deg`);
    stage.style.setProperty('--rx', `${5 - (e.clientY / innerHeight - 0.5) * 10}deg`);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    stage.style.removeProperty('--ry');
    stage.style.removeProperty('--rx');
  });
})();

/* ─── 10. Demo section: example questions and answers ─── */
(() => {
  const demo = document.getElementById('demoChat');
  if (!demo) return;
  const q = demo.querySelector('[data-demo-q]');
  const a = demo.querySelector('[data-demo-a]');
  const asks = demo.querySelectorAll('[data-answer]');

  asks.forEach(btn => btn.addEventListener('click', () => {
    asks.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    q.textContent = btn.textContent;
    a.textContent = btn.dataset.answer;
    // Restart the pop-in animation
    [q, a].forEach(el => { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); });
  }));
})();


/* ─────────────────────────────────────────────────────
   11. HERO BACKGROUND VIDEO
   Loads after the page, on larger screens only. Skipped for
   visitors who prefer less motion or are saving data.
───────────────────────────────────────────────────── */
(function () {
  const video = document.getElementById('heroVideo');
  const button = document.getElementById('heroPause');
  if (!video || !button) return;
  if (!matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;

  let userPaused = false;
  const play = () => video.play().catch(() => {});

  video.addEventListener('playing', () => {
    video.classList.add('is-playing');
    button.hidden = false;
  });

  button.addEventListener('click', () => {
    userPaused = !userPaused;
    if (userPaused) video.pause(); else play();
    button.classList.toggle('is-paused', userPaused);
    button.setAttribute('aria-label', userPaused ? 'Play background video' : 'Pause background video');
  });

  const start = () => {
    video.muted = true;
    video.src = video.dataset.src;
    // Rest while the hero is off screen
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!userPaused) play();
    }).observe(video);
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
