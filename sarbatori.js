/* Decor de sărbători: ninsoare fină, lumini calde estompate în hero + scroll la #mic-dejun din link.
   Rulează doar unde există elemente .xs-snow / .xs-bokeh (randate doar când flag-ul SARBATORI e true).
   Ca să scoți decorul: pune SARBATORI = false în acasa.dc.html și Meniu.dc.html. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var started = new WeakSet();

  function makeSnow(host) {
    if (started.has(host)) return;
    started.add(host);
    var density = parseFloat(host.getAttribute('data-density') || '1');
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    host.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, flakes = [], visible = true, raf = null, last = 0;

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function flake(anyY) {
      var depth = Math.random();             // 0 = departe, 1 = aproape
      return {
        x: Math.random() * W,
        y: anyY ? Math.random() * H : -10,
        r: 0.6 + depth * 1.9,
        a: 0.25 + depth * 0.55,
        vy: 12 + depth * 30,                  // px / s
        sway: rnd(6, 18),
        ph: Math.random() * Math.PI * 2,
        f: rnd(0.25, 0.6)
      };
    }
    function size() {
      var r = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var target = Math.min(50, Math.round((W * H) / 24000 * density));
      while (flakes.length < target) flakes.push(flake(true));
      flakes.length = target;
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var p = flakes[i];
        var x = p.x + Math.sin(p.ph + t * p.f) * p.sway;
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function tick(now) {
      raf = null;
      if (!visible) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      for (var i = 0; i < flakes.length; i++) {
        var p = flakes[i];
        p.y += p.vy * dt;
        if (p.y - p.r > H) { flakes[i] = flake(false); }
      }
      draw(now / 1000);
      raf = requestAnimationFrame(tick);
    }
    size();
    if (reduce) { draw(0); }
    else { raf = requestAnimationFrame(tick); }

    if (window.ResizeObserver) new ResizeObserver(function () { size(); if (reduce) draw(0); }).observe(host);
    if (window.IntersectionObserver && !reduce) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); }
      }).observe(host);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible && !raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); }
    });
  }

  /* ---------- Lumini calde estompate (bokeh), ca beculețele văzute prin geam, fără fir ---------- */
  function makeBokeh(host) {
    if (started.has(host)) return;
    started.add(host);
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    host.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, orbs = [], sprites = {}, raf = null, last = 0, visible = true;
    var COLORS = [[255, 196, 120], [255, 214, 160], [255, 170, 90], [255, 228, 190]];

    function sprite(ci, r) {
      var key = ci + ':' + r;
      if (sprites[key]) return sprites[key];
      var s = document.createElement('canvas'), d = Math.ceil(r * 2 + 4);
      s.width = s.height = d;
      var c = s.getContext('2d'), col = COLORS[ci], m = d / 2;
      var g = c.createRadialGradient(m, m, 0, m, m, r);
      var rgb = col[0] + ',' + col[1] + ',' + col[2];
      g.addColorStop(0, 'rgba(' + rgb + ',.6)');
      g.addColorStop(0.55, 'rgba(' + rgb + ',.42)');
      g.addColorStop(0.85, 'rgba(' + rgb + ',.3)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      c.fillStyle = g; c.beginPath(); c.arc(m, m, r, 0, Math.PI * 2); c.fill();
      sprites[key] = s;
      return s;
    }
    function size() {
      var b = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, b.width); H = Math.max(1, b.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var mobile = W < 700, n = mobile ? 11 : 16;
      orbs = [];
      for (var i = 0; i < n; i++) {
        // mai multe spre margini și sus, ca să nu acopere titlul
        var edge = Math.random() < 0.7;
        var x = edge ? (Math.random() < 0.5 ? Math.random() * W * 0.28 : W - Math.random() * W * 0.28) : Math.random() * W;
        var y = Math.random() * H * (edge ? 1 : 0.35);
        var r = Math.round((mobile ? 14 : 20) + Math.random() * (mobile ? 30 : 46));
        orbs.push({ x: x, y: y, r: r, ci: i % COLORS.length,
          a: 0.16 + Math.random() * 0.26, vx: (Math.random() - 0.5) * 5, vy: -2 - Math.random() * 5,
          ph: Math.random() * 6.28, f: 0.15 + Math.random() * 0.3 });
      }
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < orbs.length; i++) {
        var o = orbs[i], s = sprite(o.ci, o.r);
        ctx.globalAlpha = o.a * (0.75 + 0.25 * Math.sin(o.ph + t * o.f));
        ctx.drawImage(s, o.x - s.width / 2, o.y - s.height / 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    function tick(now) {
      raf = null;
      if (!visible) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      for (var i = 0; i < orbs.length; i++) {
        var o = orbs[i];
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.y < -o.r) { o.y = H + o.r; }
        if (o.x < -o.r) o.x = W + o.r; else if (o.x > W + o.r) o.x = -o.r;
      }
      draw(now / 1000);
      raf = requestAnimationFrame(tick);
    }
    size();
    if (reduce) draw(0); else raf = requestAnimationFrame(tick);
    var lw = W;
    if (window.ResizeObserver) new ResizeObserver(function () {
      var w = host.getBoundingClientRect().width;
      if (Math.abs(w - lw) > 1) { lw = w; size(); if (reduce) draw(0); }
    }).observe(host);
    if (window.IntersectionObserver && !reduce) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); }
      }).observe(host);
    }
  }

  // Variante de comparat în preview: ?decor=lumini (implicit) | zapada | nimic
  var DECOR = (function () {
    var m = /[?&]decor=([a-z]+)/.exec(location.search);
    return m ? m[1] : 'lumini';
  })();

  function scan() {
    if (DECOR !== 'nimic') {
      var els = document.querySelectorAll('.xs-snow');
      for (var i = 0; i < els.length; i++) makeSnow(els[i]);
    }
    if (DECOR === 'lumini') {
      var bs = document.querySelectorAll('.xs-bokeh');
      for (var j = 0; j < bs.length; j++) makeBokeh(bs[j]);
    }
  }

  // Link din pagina de meniu: /#mic-dejun -> derulează după ce pagina s-a randat
  function hashScroll() {
    if (location.hash !== '#mic-dejun') return;
    var tries = 0;
    (function go() {
      var el = document.getElementById('mic-dejun');
      if (el) {
        var y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 140);
        window.scrollTo(0, y);
      } else if (tries++ < 60) setTimeout(go, 100);
    })();
  }

  function init() {
    scan();
    if (window.MutationObserver) new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    hashScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
