/* Liquid cursor reveal + scroll-in. A gooey trail of circles masks a contrasting layer that sits on top of the base layer. */
(function () {
  document.documentElement.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ua = navigator.userAgent;
  var safari = /^((?!chrome|android|crios|fxios).)*safari/i.test(ua) || /iP(hone|ad|od)/.test(ua);
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  document.querySelectorAll('[data-liquid]').forEach(function (root) {
    var reveal = root.querySelector('.reveal');
    if (!reveal) return;
    var id = 'lq' + (uid++);
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'liquid-svg'); svg.setAttribute('aria-hidden', 'true');
    var N = 14, circles = [];
    var defs = '<defs><filter id="' + id + 'g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 36 -15"/></filter>';
    var holder = safari ? '<clipPath id="' + id + '"><g></g></clipPath>' : '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-500" y="-500" width="6000" height="6000"><g filter="url(#' + id + 'g)"></g></mask>';
    svg.innerHTML = defs + holder + '</defs>';
    root.appendChild(svg);
    var g = svg.querySelector(safari ? 'clipPath g' : 'mask g');
    for (var i = 0; i < N; i++) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('fill', '#fff'); c.setAttribute('r', 0);
      g.appendChild(c); circles.push({ el: c, x: 0, y: 0 });
    }
    var drop = document.createElementNS(NS, 'circle'); drop.setAttribute('fill', '#fff'); drop.setAttribute('r', 0); g.appendChild(drop);
    if (safari) { reveal.style.clipPath = 'url(#' + id + ')'; reveal.style.webkitClipPath = 'url(#' + id + ')'; }
    else { reveal.style.mask = 'url(#' + id + ')'; reveal.style.webkitMask = 'url(#' + id + ')'; }

    var w = 0, h = 0, R = 0, px = 0, py = 0, active = false, lastMove = 0, visible = true, t0 = performance.now(), burst = 0;
    function size() { var r = root.getBoundingClientRect(); w = r.width; h = r.height; R = Math.max(70, Math.min(170, w * 0.095)); }
    size(); window.addEventListener('resize', size);
    circles.forEach(function (c) { c.x = w * 0.62; c.y = h * 0.45; });

    function setPoint(e) {
      var r = root.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top; active = true; lastMove = performance.now();
    }
    root.addEventListener('pointermove', setPoint);
    root.addEventListener('pointerdown', setPoint);
    root.addEventListener('pointerleave', function () { active = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(root);

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) return;
      var tx, ty;
      if (active && now - lastMove < 3500) { tx = px; ty = py; }
      else { // idle: drift on a slow loop so the effect is visible on touch screens too
        var t = (now - t0) / 1000;
        tx = w * (0.5 + 0.34 * Math.sin(t * 0.45)); ty = h * (0.5 + 0.26 * Math.sin(t * 0.8 + 1));
      }
      var lead = reduce ? 1 : 0.2;
      circles[0].x += (tx - circles[0].x) * lead; circles[0].y += (ty - circles[0].y) * lead;
      for (var i = 1; i < N; i++) {
        var k = reduce ? 1 : 0.42;
        circles[i].x += (circles[i - 1].x - circles[i].x) * k; circles[i].y += (circles[i - 1].y - circles[i].y) * k;
      }
      var wob = Math.sin(now / 380) * 0.06;
      for (var j = 0; j < N; j++) {
        var rr = R * (1 + wob) * Math.pow(0.86, j);
        circles[j].el.setAttribute('cx', circles[j].x.toFixed(1)); circles[j].el.setAttribute('cy', circles[j].y.toFixed(1)); circles[j].el.setAttribute('r', rr.toFixed(1));
      }
      if (burst > 0) { burst *= 0.94; if (burst < 0.02) burst = 0; }
      drop.setAttribute('cx', circles[0].x); drop.setAttribute('cy', circles[0].y); drop.setAttribute('r', (R * 3.2 * (1 - burst) * (burst > 0 ? 1 : 0)).toFixed(1));
    }
    requestAnimationFrame(frame);
  });

  // scroll-in
  var ups = document.querySelectorAll('.up, .statement');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    ups.forEach(function (el) { io.observe(el); });
  } else ups.forEach(function (el) { el.classList.add('in'); });
})();

/* Intro hover swap: hover on desktop, tap or Enter elsewhere */
(function () {
  var el = document.getElementById('swap');
  if (!el) return;
  function toggle() { var on = el.classList.toggle('on'); el.setAttribute('aria-pressed', on); }
  el.addEventListener('click', function () { if (!window.matchMedia('(hover: hover)').matches) toggle(); });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
})();
