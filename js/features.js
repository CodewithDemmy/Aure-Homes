// ===== AURE HOMES: budget dial, listing notes, WhatsApp requests =====
(function () {
  var WHATSAPP = '2348166446928';

  // CONFIRM THESE with your partner. Shown on the site as estimates.
  var FEES = {
    rent: { Agency: 0.10, Legal: 0.10, 'Caution deposit': 0.10 },
    sale: { Agency: 0.05, Legal: 0.05 }
  };
  var RANGE = { rent: [500000, 10000000], sale: [20000000, 600000000] };

  var cards = [].slice.call(document.querySelectorAll('.prop-card'));
  var search = document.querySelector('.filter-search input');
  var slider = document.getElementById('budget');
  var needle = document.getElementById('needle');
  var arc = document.getElementById('arc');
  var amount = document.getElementById('amount');
  var filter = 'all', mode = 'rent', budget = null, shown = 0, frame;

  function naira(n) { return '₦' + Math.round(n).toLocaleString('en-NG'); }
  function send(text) {
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  cards.forEach(function (card) {
    var type = card.dataset.category.indexOf('rent') > -1 ? 'rent' : 'sale';
    var price = Number(card.querySelector('.prop-price').firstChild.textContent.replace(/\D/g, ''));
    var fees = Object.keys(FEES[type]).reduce(function (s, k) { return s + price * FEES[type][k]; }, 0);
    card.info = {
      type: type, price: price, total: price + fees,
      title: card.querySelector('h3').textContent.trim(),
      place: card.querySelector('.prop-location').textContent.trim()
    };
    card.querySelector('.prop-footer').insertAdjacentHTML('beforebegin',
      '<p class="total">Est. total with fees: <strong>' + naira(card.info.total) + '</strong></p>');
    var button = card.querySelector('.prop-footer a');
    button.addEventListener('click', function (e) { e.preventDefault(); openModal(card); });
  });

  function apply() {
    var q = search.value.toLowerCase(), count = 0;
    cards.forEach(function (card) {
      var ok = (filter === 'all' || card.dataset.category.indexOf(filter) > -1) &&
        card.textContent.toLowerCase().indexOf(q) > -1 &&
        (budget === null || (card.info.type === mode && card.info.total <= budget));
      card.style.display = ok ? '' : 'none';
      if (ok) count++;
    });
    document.querySelector('.listings-count span').textContent = count + (count === 1 ? ' property' : ' properties');
    document.getElementById('empty').hidden = count > 0;
  }

  // Slider runs 0-1000 on a log scale so small budgets stay easy to pick
  function value() {
    var r = RANGE[mode];
    var raw = r[0] * Math.pow(r[1] / r[0], slider.value / 1000);
    var step = mode === 'rent' ? 50000 : 1000000;
    return Math.round(raw / step) * step;
  }

  function roll(to) {
    cancelAnimationFrame(frame);
    var from = shown, start = performance.now();
    (function tick(now) {
      var t = Math.min(1, Math.max(0, (now - start) / 350));
      shown = from + (to - from) * t;
      amount.textContent = naira(shown);
      if (t < 1) frame = requestAnimationFrame(tick);
    })(start);
  }

  function draw() {
    var p = slider.value / 1000;
    needle.style.transform = 'rotate(' + (p * 180 - 90) + 'deg)';
    arc.style.strokeDasharray = (p * 100) + ' 100';
    slider.setAttribute('aria-valuetext', naira(value()));
    roll(value());
  }

  slider.addEventListener('input', function () { budget = value(); draw(); apply(); });

  // Drag the needle itself
  var dial = document.getElementById('dial');
  function drag(e) {
    var b = dial.getBoundingClientRect();
    var x = e.clientX - (b.left + b.width / 2), y = (b.top + b.height * (100 / 120)) - e.clientY;
    var deg = Math.atan2(Math.max(y, 0), x) * 180 / Math.PI;
    slider.value = Math.round((180 - deg) / 180 * 1000);
    slider.dispatchEvent(new Event('input'));
  }
  dial.addEventListener('pointerdown', function (e) { dial.setPointerCapture(e.pointerId); drag(e); });
  dial.addEventListener('pointermove', function (e) { if (dial.hasPointerCapture(e.pointerId)) drag(e); });

  document.querySelectorAll('[data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      mode = btn.dataset.mode;
      document.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      budget = value(); draw(); apply();
    });
  });

  document.querySelectorAll('.filter-btn[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-btn[data-filter]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      filter = btn.dataset.filter;
      if (filter === 'all') { budget = null; }
      apply();
    });
  });
  search.addEventListener('input', apply);

  document.getElementById('ask').addEventListener('click', function () {
    send('Hi Aure Homes, I am looking to ' + (mode === 'rent' ? 'rent' : 'buy') +
      ' with a total budget of ' + naira(value()) + '. What do you have?');
  });

  // ---- Listing modal ----
  var modal = document.getElementById('modal'), form = document.getElementById('request'), current;

  function openModal(card) {
    current = card.info;
    form.reset();
    document.getElementById('m-title').textContent = current.title;
    document.getElementById('m-place').textContent = current.place;
    var rows = '<li><span>' + (current.type === 'rent' ? 'Rent per year' : 'Price') + '</span><b>' + naira(current.price) + '</b></li>';
    Object.keys(FEES[current.type]).forEach(function (k) {
      rows += '<li><span>' + k + ' (est.)</span><b>' + naira(current.price * FEES[current.type][k]) + '</b></li>';
    });
    rows += '<li class="sum"><span>Estimated total</span><b>' + naira(current.total) + '</b></li>';
    document.getElementById('m-costs').innerHTML = rows;
    // Add data-light, data-water, data-road, data-flood to a card to fill these in
    document.getElementById('m-notes').innerHTML = ['Light', 'Water', 'Road', 'Flood'].map(function (k) {
      return '<div><small>' + k + '</small>' + (card.dataset[k.toLowerCase()] || 'Ask us') + '</div>';
    }).join('');
    sync();
    modal.showModal();
  }

  function sync() {
    var kind = form.kind.value;
    ['offer', 'date', 'question'].forEach(function (name) {
      var on = (name === 'offer' && kind === 'offer') || (name === 'date' && kind === 'inspect') ||
        (name === 'question' && kind === 'ask');
      form[name].closest('label').hidden = !on;
      form[name].required = on;
    });
  }
  form.addEventListener('change', sync);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var what = current.title + ' in ' + current.place + ' (listed at ' + naira(current.price) + ')';
    var kind = form.kind.value, msg = 'Hi Aure Homes, I am ' + form.who.value.trim() + '. ';
    if (kind === 'inspect') msg += 'I would like to inspect the ' + what + ' on ' + form.date.value + '.';
    if (kind === 'offer') msg += 'I would like to offer ' + naira(form.offer.value) + ' for the ' + what + '.';
    if (kind === 'ask') msg += 'About the ' + what + ': ' + form.question.value.trim();
    send(msg);
    modal.close();
  });
  document.getElementById('close').addEventListener('click', function () { modal.close(); });

  slider.value = 500;
  draw();
})();
