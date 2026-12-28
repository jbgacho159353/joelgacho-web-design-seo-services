/* ═══════════════════════════════════════════════════════
   JG DIGITALHUB — demo-chat.js (loaded on demo/*.html only)
   The chat on the sample websites. It gives prepared answers, sends nothing
   and saves nothing. Each page sets window.DEMO_CHAT before this file loads:

   name, greeting, fallback, chips   text and first suggestions
   topics  [{ label, words, boost, reply, cards, chips, flow }]
           label = exact chip text, words = word beginnings to look for,
           boost = higher wins when a message matches several topics
   flows   { name: { steps: [{ key, ask, options }], done(answers) } }
           done() returns { text, cards, chips }
   cards   [{ title, note, href }]

   Buttons: data-chat-open opens the chat, data-ask="…" also sends that message.
   A link ending in #chat opens the chat when the page loads.
═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var bot = window.DEMO_CHAT;
  if (!bot) return;

  var ICON = {
    chat:  '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    send:  '<path d="M5 12h14M12 5l7 7-7 7"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>'; }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  /* ─── Build the button and the chat window ─── */
  var fab = make('button', 'chat-fab');
  fab.type = 'button';
  fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = icon('chat');
  fab.appendChild(make('span', '', 'Chat with ' + bot.name));

  var win = make('section', 'chat');
  win.hidden = true;
  win.tabIndex = -1;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Chat with ' + bot.name);
  win.innerHTML =
    '<header class="chat__head"><span class="chat__avatar" aria-hidden="true"></span>' +
    '<p><strong></strong><small>Demo chatbot</small></p>' +
    '<button type="button" class="chat__close" aria-label="Close chat">' + icon('close') + '</button></header>' +
    '<div class="chat__log" role="log" aria-live="polite" tabindex="0" aria-label="Messages"></div>' +
    '<div class="chat__chips" role="group" aria-label="Suggested replies"></div>' +
    '<form class="chat__form"><input type="text" aria-label="Your message" placeholder="Type a message" autocomplete="off" maxlength="200">' +
    '<button type="submit" aria-label="Send">' + icon('send') + '</button></form>' +
    '<p class="chat__note">Demo with prepared answers. Nothing you type is sent or saved.</p>';
  win.querySelector('.chat__avatar').textContent = bot.name.charAt(0);
  win.querySelector('strong').textContent = bot.name;

  var log   = win.querySelector('.chat__log');
  var chips = win.querySelector('.chat__chips');
  var form  = win.querySelector('form');
  var input = win.querySelector('input');
  document.body.appendChild(fab);
  document.body.appendChild(win);

  var opener = fab;
  var started = false;
  var busy = false;
  var flow = null;    // { def, answers } while the bot is asking a set of questions

  /* ─── Messages ─── */
  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function addMessage(text, mine) {
    log.appendChild(make('p', 'msg' + (mine ? ' msg--me' : ''), text));
    scrollDown();
  }

  function addCards(cards) {
    var list = make('div', 'chat__cards');
    cards.forEach(function (c) {
      var a = make('a', 'chat__card');
      a.href = c.href;
      a.appendChild(make('strong', '', c.title));
      a.appendChild(make('span', '', c.note));
      a.addEventListener('click', function () { if (innerWidth <= 600) close(); });
      list.appendChild(a);
    });
    log.appendChild(list);
    scrollDown();
  }

  function setChips(labels) {
    chips.textContent = '';
    (labels || []).forEach(function (label) {
      var b = make('button', '', label);
      b.type = 'button';
      b.addEventListener('click', function () {
        // The chip is about to be removed, so keep keyboard focus inside the chat
        if (send(label)) focusChat();
      });
      chips.appendChild(b);
    });
    scrollDown();
  }

  function say(reply) {
    busy = true;
    setChips([]);
    var dots = make('p', 'msg msg--typing');
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(dots);
    scrollDown();
    setTimeout(function () {
      dots.remove();
      addMessage(reply.text);
      if (reply.cards && reply.cards.length) addCards(reply.cards);
      setChips(reply.chips);
      busy = false;
    }, 650);
  }

  /* ─── Understanding a message ─── */
  function clean(s) { return s.toLowerCase().replace(/[$,’'?!.]/g, '').replace(/[-\s]+/g, ' ').trim(); }

  function hasWord(text, word, whole) {
    var safe = clean(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (whole) safe = safe.replace(/s$/, '') + 's?($|[^a-z0-9])'; // "3 bedroom" and "3 bedrooms" both count
    return new RegExp('(^|[^a-z0-9])' + safe).test(text);
  }

  function findTopic(raw) {
    var text = clean(raw);
    var best = null, bestScore = 0;
    bot.topics.forEach(function (t) {
      var score = t.label && clean(t.label) === text ? 1000 : 0;
      t.words.forEach(function (w) { if (hasWord(text, w)) score += w.length; });
      if (score && t.boost) score += t.boost;
      if (score > bestScore) { best = t; bestScore = score; }
    });
    return best;
  }

  // An option counts when the message contains it, or when the message is a clear part of it
  function findOption(step, raw, strict) {
    var text = clean(raw);
    return step.options.find(function (o) { return hasWord(text, o, true); }) ||
      (!strict && text && step.options.find(function (o) { return hasWord(clean(o), text, text.length < 4); })) || null;
  }

  function nextStep(prefix) {
    var step = flow.def.steps.find(function (s) { return !(s.key in flow.answers); });
    var lead = prefix ? prefix + ' ' : '';
    if (step) {
      say({ text: lead + step.ask, chips: (step.options || []).concat('Cancel') });
      return;
    }
    var result = flow.def.done(flow.answers);
    flow = null;
    say(result);
  }

  function startFlow(topic, raw) {
    flow = { def: bot.flows[topic.flow], answers: {} };
    // "Book Thursday" already answers the day question
    flow.def.steps.forEach(function (s) {
      var given = s.options && findOption(s, raw, true);
      if (given) flow.answers[s.key] = given;
    });
    nextStep(topic.reply);
  }

  function answerStep(raw) {
    var step = flow.def.steps.find(function (s) { return !(s.key in flow.answers); });
    if (/^(cancel|stop|start over|never ?mind)$/.test(clean(raw))) {
      flow = null;
      say({ text: 'No problem, I\'ve cancelled that. What else can I help with?', chips: bot.chips });
      return;
    }
    if (!step.options) { flow.answers[step.key] = raw; nextStep(); return; }

    var picked = findOption(step, raw);
    if (picked) { flow.answers[step.key] = picked; nextStep(); return; }

    // A question in the middle of booking gets an answer, then we carry on
    var topic = findTopic(raw);
    nextStep(topic && !topic.flow ? topic.reply : 'Please pick one of the options below.');
  }

  function send(raw) {
    raw = raw.trim();
    if (!raw || busy) return false;
    addMessage(raw, true);
    if (flow) { answerStep(raw); return true; }
    var topic = findTopic(raw);
    if (!topic) say({ text: bot.fallback, chips: bot.chips });
    else if (topic.flow) startFlow(topic, raw);
    else say({ text: topic.reply, cards: topic.cards, chips: topic.chips || bot.chips });
    return true;
  }

  /* ─── Open and close ─── */
  // On touch screens, focusing the input would pop up the keyboard over the chat
  function focusChat() { (matchMedia('(hover: hover)').matches ? input : win).focus({ preventScroll: true }); }

  function open(ask) {
    win.hidden = false;
    fab.hidden = true;
    fab.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true;
      addMessage(bot.greeting);
      setChips(bot.chips);
    }
    if (ask) { if (!busy) flow = null; send(ask); }
    focusChat();
  }

  function close() {
    win.hidden = true;
    fab.hidden = false;
    fab.setAttribute('aria-expanded', 'false');
    opener.focus({ preventScroll: true });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (send(input.value)) input.value = '';
  });
  win.querySelector('.chat__close').addEventListener('click', close);
  win.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  fab.addEventListener('click', function () { opener = fab; open(); });
  document.querySelectorAll('[data-chat-open]').forEach(function (el) {
    el.addEventListener('click', function () { opener = el; open(el.dataset.ask); });
  });
  if (location.hash === '#chat') open();
})();
