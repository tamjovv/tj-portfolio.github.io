/* Cylinder carousel: cards sit on a 3D ring; drag, wheel, arrows, keys or autoplay rotate it. */
(function () {
  var stage = document.querySelector('[data-carousel]');
  if (!stage) return;
  var ring = stage.querySelector('.ring');
  var cards = Array.prototype.slice.call(ring.querySelectorAll('.card'));
  var n = cards.length, step = 360 / n;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cap = {
    num: document.querySelector('[data-cap-num]'),
    t: document.querySelector('[data-cap-title]'),
    s: document.querySelector('[data-cap-sub]'),
    count: document.querySelector('[data-cap-count]')
  };

  cards.forEach(function (c, i) { c.style.setProperty('--a', (i * step) + 'deg'); });

  var angle = 0, target = 0, velocity = 0;
  var hovering = false, dragging = false, moved = 0, lastX = 0, lastT = 0, idleUntil = 0;
  var current = -1;

  function norm(a) { a = a % 360; return a < 0 ? a + 360 : a; }
  function frontIndex() { return Math.round(norm(-angle) / step) % n; }

  function render() {
    ring.style.transform = 'translateZ(calc(var(--radius) * -1)) rotateY(' + angle + 'deg)';
    for (var i = 0; i < n; i++) {
      var rel = norm(i * step + angle);           // 0 = facing viewer
      var f = Math.cos(rel * Math.PI / 180);       // 1 front, -1 back
      cards[i].style.setProperty('--f', Math.max(0, f).toFixed(3));
      cards[i].setAttribute('tabindex', '-1');
    }
    var fi = frontIndex();
    cards[fi].setAttribute('tabindex', '0');
    if (fi !== current) {
      current = fi;
      var d = cards[fi].dataset;
      if (cap.num) cap.num.textContent = d.num;
      if (cap.t) cap.t.textContent = d.title;
      if (cap.s) cap.s.textContent = d.sub;
      if (cap.count) cap.count.textContent = d.num + ' / ' + String(n).padStart(2, '0');
    }
  }

  function goTo(i) {
    // rotate the shortest way so card i faces front
    var want = -i * step;
    var diff = ((want - target) % 360 + 540) % 360 - 180;
    target += diff;
    idleUntil = performance.now() + 4000;
  }
  function nudge(dir) { goTo((frontIndex() + dir + n) % n); }

  function tick(now) {
    if (!dragging) {
      if (!reduce && !hovering && now > idleUntil) target -= 0.06; // slow autoplay
      if (Math.abs(velocity) > 0.01) { target += velocity; velocity *= 0.92; if (Math.abs(velocity) < 0.05) { velocity = 0; goTo(Math.round(-target / step)); } }
      angle += (target - angle) * (reduce ? 1 : 0.09);
    }
    render();
    requestAnimationFrame(tick);
  }

  // Pointer drag
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); velocity = 0;
    stage.classList.add('dragging');
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX, now = performance.now();
    moved += Math.abs(dx);
    var deg = dx * 0.28;
    angle += deg; target = angle;
    velocity = deg / Math.max(1, now - lastT) * 16;
    lastX = e.clientX; lastT = now;
  });
  window.addEventListener('pointerup', function () {
    if (!dragging) return;
    dragging = false; stage.classList.remove('dragging');
    idleUntil = performance.now() + 4000;
    if (Math.abs(velocity) < 0.4) { velocity = 0; goTo(Math.round(-target / step)); }
  });
  // Suppress the click that ends a drag
  ring.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);

  // Horizontal wheel / trackpad swipe
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    target -= e.deltaX * 0.12; angle = target;
    clearTimeout(stage._snap);
    stage._snap = setTimeout(function () { goTo(Math.round(-target / step)); }, 160);
    idleUntil = performance.now() + 4000;
  }, { passive: false });

  stage.addEventListener('mouseenter', function () { hovering = true; });
  stage.addEventListener('mouseleave', function () { hovering = false; });
  stage.addEventListener('focusin', function () { hovering = true; });
  stage.addEventListener('focusout', function () { hovering = false; });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { nudge(1); e.preventDefault(); focusFront(); }
    if (e.key === 'ArrowLeft') { nudge(-1); e.preventDefault(); focusFront(); }
  });
  function focusFront() { setTimeout(function () { cards[frontIndex()].focus({ preventScroll: true }); }, 30); }

  var prev = document.querySelector('[data-prev]'), next = document.querySelector('[data-next]');
  if (prev) prev.addEventListener('click', function () { nudge(-1); });
  if (next) next.addEventListener('click', function () { nudge(1); });

  // Index links hover → spin to that card
  document.querySelectorAll('[data-spin-to]').forEach(function (a) {
    a.addEventListener('mouseenter', function () { goTo(+a.dataset.spinTo); });
    a.addEventListener('focus', function () { goTo(+a.dataset.spinTo); });
  });

  // Pause when off-screen (saves battery)
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (!visible) idleUntil = Infinity; else idleUntil = performance.now(); }).observe(stage);
  }

  render();
  requestAnimationFrame(tick);
})();
