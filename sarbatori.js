/* Decor de sărbători: ninsoare fină + scroll la #mic-dejun din link.
   Rulează doar unde există elemente .xs-snow (randate doar când sărbătorile sunt pornite: flag SARBATORI + data de start).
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

  function scan() {
    var els = document.querySelectorAll('.xs-snow');
    for (var i = 0; i < els.length; i++) makeSnow(els[i]);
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
