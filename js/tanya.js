/* ═══════════════════════════════════════════════════════
   TANYA — the AI chatbot (Voiceflow)
   Loaded once on every page except demo/. Voiceflow shows its own chat button.

   - CalendlyBooking shows the Calendly calendar inside the chat.
   - Any element with the attribute data-open-chat opens the chat. If Voiceflow
     is still loading, the click waits for it.
   - Voiceflow and Calendly addresses must stay in the CSP in netlify.toml.
   - After editing, raise tanya.js?v=N in every page.
═══════════════════════════════════════════════════════ */
  var CalendlyBooking = {
    name: 'CalendlyBooking',
    type: 'response',
    match: function (ctx) { return ctx.trace.type === 'calendly_booking'; },
    render: function (ctx) {
      var payload = ctx.trace.payload || {};
      if (typeof payload === 'string') {
        try { payload = JSON.parse(payload); } catch (e) { payload = {}; }
      }
      var url = payload.url || '';
      if (url.indexOf('https://calendly.com/') !== 0) return;

      var wrap = document.createElement('div');
      wrap.style.cssText = 'width:100%;min-width:280px;';
      var box = document.createElement('div');
      box.style.cssText = 'width:100%;height:620px;border-radius:12px;overflow:hidden;background:#fff;';
      wrap.appendChild(box);

      var link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Open calendar in a new tab';
      link.style.cssText = 'display:block;margin-top:8px;font-size:13px;text-align:center;';
      wrap.appendChild(link);
      ctx.element.appendChild(wrap);

      function showCalendar() {
        window.Calendly.initInlineWidget({ url: url, parentElement: box });
        var frame = box.querySelector('iframe');
        if (frame) frame.style.cssText = 'width:100%;height:100%;border:0;';
      }
      if (window.Calendly) {
        showCalendar();
      } else {
        var s = document.createElement('script');
        s.src = 'https://assets.calendly.com/assets/external/widget.js';
        s.onload = showCalendar;
        s.onerror = function () { box.style.display = 'none'; };
        document.head.appendChild(s);
      }

      function onMessage(e) {
        if (e.origin !== 'https://calendly.com') return;
        if (!e.data || e.data.event !== 'calendly.event_scheduled') return;
        var frame = box.querySelector('iframe');
        if (!frame || e.source !== frame.contentWindow) return;
        link.style.display = 'none';
        if (!wrap.querySelector('[data-done]')) {
          var done = document.createElement('div');
          done.setAttribute('data-done', '1');
          done.textContent = '✅ Booked! Please check your email for the confirmation.';
          done.style.cssText = 'margin-top:8px;font-weight:600;text-align:center;';
          wrap.appendChild(done);
        }
      }
      window.addEventListener('message', onMessage);
      return function () { window.removeEventListener('message', onMessage); };
    }
  };

  (function (d, t) {
    var v = d.createElement(t), s = d.getElementsByTagName(t)[0];
    v.onload = function () {
      window.voiceflow.chat.load({
        verify: { projectID: '6b22fa952a4a2190846c7535' },
        url: 'https://general-runtime.voiceflow.com',
        voice: { url: 'https://runtime-api.voiceflow.com' },
        assistant: { extensions: [CalendlyBooking] }
      });
    };
    v.src = 'https://cdn.voiceflow.com/widget-next/bundle.mjs';
    v.type = 'text/javascript';
    s.parentNode.insertBefore(v, s);
  })(document, 'script');

/* ─── Buttons on the page that open the chat ─── */
(function () {
  'use strict';

  var waiting = null;

  // Voiceflow ignores open() until its own chat button is on the page
  function isReady() {
    var host = document.getElementById('voiceflow-chat');
    return !!(window.voiceflow && window.voiceflow.chat && host && host.shadowRoot &&
      host.shadowRoot.querySelector('.vfrc-launcher'));
  }

  function openChat() {
    if (isReady()) { window.voiceflow.chat.open(); return; }
    if (waiting) return;
    var tries = 0;
    waiting = setInterval(function () {
      tries += 1;
      if (!isReady() && tries < 60) return;
      clearInterval(waiting);
      waiting = null;
      // After 15 seconds without Voiceflow, go to the contact form instead
      if (isReady()) window.voiceflow.chat.open();
      else location.hash = 'contact';
    }, 250);
  }

  document.querySelectorAll('[data-open-chat]').forEach(function (el) {
    el.addEventListener('click', openChat);
  });
})();
