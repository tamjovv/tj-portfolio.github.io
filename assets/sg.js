/* Supergraphics: striped bands drawn to each section's real size, so stripes line up across section edges. */
(function () {
  var NAVY = '#213843', TEAL = '#468D8B', SEA = '#74B3A8', SAND = '#F6DAC0', PEACH = '#FEAF76', CORAL = '#DA6D58', PAPER = '#fbf3ea';
  var SETS = {
    main: [CORAL, PEACH, SAND, SEA, TEAL],      // the house band: hero → intro
    reveal: [NAVY, TEAL, SEA, SAND, PAPER],     // the same band seen through the liquid reveal (on coral)
    sunBase: [CORAL, PEACH, SAND, SEA, TEAL, NAVY],
    sunReveal: [CORAL, NAVY, TEAL, SEA, SAND, PEACH],
    about: [TEAL, SEA, SAND, PEACH, CORAL]
  };

  function bandPaths(pts, R, colors, pitch) {
    var N = colors.length, out = '';
    var dirs = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], L = Math.hypot(dx, dy);
      dirs.push([dx / L, dy / L]);
    }
    colors.forEach(function (col, s) {
      var o = (s - (N - 1) / 2) * pitch;
      var n0 = [-dirs[0][1], dirs[0][0]];
      var d = 'M' + f(pts[0][0] + n0[0] * o) + ' ' + f(pts[0][1] + n0[1] * o);
      for (var j = 1; j < pts.length - 1; j++) {
        var d1 = dirs[j - 1], d2 = dirs[j], n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
        var cross = d1[0] * d2[1] - d1[1] * d2[0], sg = cross > 0 ? 1 : -1, r = cross > 0 ? R - o : R + o, P = pts[j];
        var C = [P[0] + sg * (n1[0] + n2[0]) * R, P[1] + sg * (n1[1] + n2[1]) * R];
        d += ' L' + f(C[0] - sg * n1[0] * r) + ' ' + f(C[1] - sg * n1[1] * r) +
             ' A' + f(r) + ' ' + f(r) + ' 0 0 ' + (cross > 0 ? 1 : 0) + ' ' + f(C[0] - sg * n2[0] * r) + ' ' + f(C[1] - sg * n2[1] * r);
      }
      var nl = [-dirs[dirs.length - 1][1], dirs[dirs.length - 1][0]], last = pts[pts.length - 1];
      d += ' L' + f(last[0] + nl[0] * o) + ' ' + f(last[1] + nl[1] * o);
      out += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + f(pitch + 0.6) + '"/>';
    });
    return out;
  }
  function f(v) { return Math.round(v * 10) / 10; }
  function rings(cx, cy, r0, pitch, colors) {
    return colors.map(function (c, i) { return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(Math.max(0, r0 - i * pitch)) + '" fill="' + c + '"/>'; }).join('');
  }

  function heroCols() {
    var hot = (getComputedStyle(document.body).getPropertyValue('--hot') || '').trim().toUpperCase();
    var base = SETS.main.filter(function (c) { return c.toUpperCase() !== hot; });
    if (!hot || hot === NAVY.toUpperCase()) return SETS.main;
    return [hot].concat(base).slice(0, 5);
  }
  function pitchFor(W) { return Math.max(15, Math.min(40, W * 0.024)); }
  function bandX(W) { return W < 760 ? W - pitchFor(W) * 3.4 : W * 0.83; }

  var draw = {
    hero: function (W, H, set) {
      var p = pitchFor(W), B = p * 5, R = p * 3.6, x = bandX(W);
      var y = H - B * 0.5 - (W < 760 ? p * 4.2 : p * 2.6);
      return bandPaths([[-40, y], [x, y], [x, H + 40]], R, set === 'reveal' ? SETS.reveal : SETS.main, p);
    },
    intro: function (W, H) {
      var p = pitchFor(W), R = p * 3.6, x = bandX(W);
      var turn = W < 760 ? p * 6 : H * 0.62;
      return bandPaths([[x, -40], [x, turn], [W + 40, turn]], R, SETS.main, p);
    },
    about: function (W, H) {
      var p = pitchFor(W) * (W < 760 ? .8 : 1.15), r0 = W < 760 ? W * 0.27 : Math.min(W * 0.34, 460);
      return rings(W + (W < 760 ? 12 : 0), W < 760 ? -12 : 0, r0, p, SETS.about.concat([PAPER]));
    },
    dhero: function (W, H, set) {
      var p = pitchFor(W), R = p * 3.6, x = bandX(W);
      var cols = set === 'reveal' ? SETS.reveal : heroCols();
      if (W < 760) { var y = 200; return bandPaths([[W + 40, y], [-40, y]], R, cols, p * 0.8); }
      var y0 = Math.max(H * 0.2, 150 + p * 2.5);
      return bandPaths([[W + 40, y0], [x, y0], [x, H + 40]], R, cols, p);
    },
    dintro: function (W, H) {
      if (W < 760) return '';
      var p = pitchFor(W), R = p * 3.6, x = bandX(W);
      return bandPaths([[x, -40], [x, H * 0.55], [W + 40, H * 0.55]], R, heroCols(), p);
    },
    sun: function (W, H, set) {
      var p = pitchFor(W) * (set === 'foot' ? 0.9 : 1.1), cx = W < 760 ? W * 0.5 : W * 0.8;
      var r0 = W < 760 ? W * 0.42 : Math.min(W * 0.24, 380);
      var cols = set === 'reveal' ? SETS.sunReveal : SETS.sunBase;
      if (set === 'foot') r0 = W < 760 ? W * 0.3 : Math.min(W * 0.16, 240);
      return rings(cx, H + p * 0.5, r0, p, cols.concat([set === 'reveal' ? PEACH : NAVY]));
    }
  };

  var svgs = Array.prototype.slice.call(document.querySelectorAll('svg[data-sg]'));
  function paint() {
    svgs.forEach(function (svg) {
      var box = svg.parentNode.getBoundingClientRect(), W = Math.round(box.width), H = Math.round(box.height);
      if (!W || !H) return;
      if (svg._w === W && svg._h === H) return;
      svg._w = W; svg._h = H;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = draw[svg.dataset.sg](W, H, svg.dataset.set);
    });
  }
  paint();
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(paint, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
  window.addEventListener('load', paint);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { paint(); }); svgs.forEach(function (s) { ro.observe(s.parentNode); }); }
})();
