/* ═══════════════════════════════════════════════════════
   TANYA — the AI chatbot (Voiceflow)
   Loaded on the homepage, the blog page and every blog post.

   ▼▼▼ CONNECT YOUR VOICEFLOW CHATBOT HERE ▼▼▼
   1. In Voiceflow, publish your agent.
   2. Open its web chat install page and find projectID in the code it gives you.
   3. Paste that ID between the quotes of PROJECT_ID below. Nothing else is needed.
   If the code Voiceflow gives you has a different script address or runtime url,
   copy those into SCRIPT_URL and RUNTIME_URL too.
   ▲▲▲ ─────────────────────────────────── ▲▲▲

   How it behaves
   - PROJECT_ID empty: the buttons open a small "not online yet" panel with a link
     to the contact form, so visitors never hit a dead button.
   - PROJECT_ID filled: the first click loads Voiceflow and opens the chat. Loading
     it on click keeps the page fast. Voiceflow's own button then takes over.
   - Any element with the attribute data-open-chat opens the chat.
═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var PROJECT_ID  = '';
  var VERSION_ID  = 'production';
  var SCRIPT_URL  = 'https://cdn.voiceflow.com/widget/bundle.mjs';
  var RUNTIME_URL = 'https://general-runtime.voiceflow.com';

  var state = 'idle'; // idle → loading → ready
  var opener = null;

  /* ─── Floating button ─── */
  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'tanya-fab';
  fab.setAttribute('aria-label', 'Chat with Tanya');
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    '<span>Chat with Tanya</span>';

  /* ─── Panel shown when the chat can't open ─── */
  var panel = document.createElement('div');
  panel.className = 'tanya-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'tanya-panel-title');
  panel.innerHTML =
    '<h2 id="tanya-panel-title">Tanya isn\'t online right now</h2>' +
    '<p>Send us a message instead and we\'ll reply within 24 hours.</p>' +
    '<a class="btn btn--primary btn--full" href="' + (document.getElementById('contact') ? '' : '/') + '#contact">Send a message</a>' +
    '<button type="button" class="tanya-panel__close" aria-label="Close">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>';

  document.body.appendChild(fab);

  // The hero and demo sections have their own Tanya button, so the floating one
  // steps aside while either is on screen and never covers the phone or the chat.
  var spots = document.querySelectorAll('#hero, #demo');
  if (spots.length && 'IntersectionObserver' in window) {
    var showing = new Set([spots[0]]);
    fab.classList.add('is-away');
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) showing.add(e.target); else showing.delete(e.target);
      });
      fab.classList.toggle('is-away', showing.size > 0);
    });
    spots.forEach(function (el) { watcher.observe(el); });
  }
  document.body.appendChild(panel);

  function showPanel() {
    panel.hidden = false;
    panel.querySelector('a').focus();
  }
  function hidePanel(returnFocus) {
    panel.hidden = true;
    if (returnFocus && opener) opener.focus();
  }
  panel.querySelector('a').addEventListener('click', function () { hidePanel(false); });
  panel.querySelector('.tanya-panel__close').addEventListener('click', function () { hidePanel(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) hidePanel(true);
  });

  /* ─── Voiceflow ─── */
  function fail() {
    state = 'idle';
    fab.removeAttribute('aria-busy');
    showPanel();
  }

  function loadVoiceflow() {
    state = 'loading';
    fab.setAttribute('aria-busy', 'true');
    var s = document.createElement('script');
    s.type = 'text/javascript';
    s.src = SCRIPT_URL;
    s.onerror = function () { s.remove(); fail(); };
    s.onload = function () {
      Promise.resolve()
        .then(function () {
          return window.voiceflow.chat.load({
            verify: { projectID: PROJECT_ID },
            url: RUNTIME_URL,
            versionID: VERSION_ID
          });
        })
        .then(function () {
          state = 'ready';
          fab.hidden = true; // Voiceflow shows its own button from here on
          window.voiceflow.chat.open();
        })
        .catch(function (err) { console.error('Tanya could not load:', err); fail(); });
    };
    document.body.appendChild(s);
  }

  function openChat(e) {
    opener = e.currentTarget;
    if (!PROJECT_ID) { showPanel(); return; }
    if (state === 'ready') { window.voiceflow.chat.open(); return; }
    if (state === 'idle') loadVoiceflow();
  }

  fab.addEventListener('click', openChat);
  document.querySelectorAll('[data-open-chat]').forEach(function (el) {
    el.addEventListener('click', openChat);
  });
})();
