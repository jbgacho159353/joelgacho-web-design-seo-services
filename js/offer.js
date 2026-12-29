/* ═══════════════════════════════════════════════════════
   JG DIGITALHUB — offer.js (homepage only)
   LAUNCH OFFER SETTINGS. Edit the three lines below, then raise
   offer.js?v=N in index.html so visitors get the new version.

   on:       true shows the offer, false hides it
   slots:    how many client slots are left. 0 also hides the offer
   discount: pesos taken off every setup fee

   With the offer hidden, the page shows the regular setup prices from
   the data-setup numbers in index.html. The banner text is there too.
═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var OFFER = {
    on: true,
    slots: 3,
    discount: 7500
  };

  var banner = document.getElementById('launchOffer');
  if (!banner || !OFFER.on || OFFER.slots < 1) return;

  function peso(n) { return '₱' + n.toLocaleString('en-US'); }

  banner.querySelector('[data-offer-amount]').textContent = peso(OFFER.discount);
  banner.querySelector('[data-offer-slots]').textContent = OFFER.slots + (OFFER.slots === 1 ? ' slot left' : ' slots left');
  banner.hidden = false;

  document.querySelectorAll('[data-setup]').forEach(function (price) {
    var regular = Number(price.dataset.setup);
    price.querySelector('b').textContent = peso(regular - OFFER.discount);

    var was = document.createElement('s');
    was.className = 'price__was';
    was.innerHTML = '<span class="sr-only">Regular setup price </span>';
    was.append(peso(regular));
    price.prepend(was);
  });
})();
