/* Decor de sărbători: ninsoare fină, instalație de beculețe pe margini + scroll la #mic-dejun din link.
   Rulează doar unde există elemente .xs-snow / .xs-lights (randate doar când flag-ul SARBATORI e true).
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
      var target = Math.min(90, Math.round((W * H) / 16000 * density));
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

  /* ---------- Instalație de beculețe (lumină caldă) pe marginile ecranului ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function makeLights(host) {
    if (started.has(host)) return;
    started.add(host);
    var svg = el('svg', { width: '100%', height: '100%', style: 'position:absolute;inset:0;overflow:visible' }, host);
    var seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    function topEdge() {
      var strip = document.querySelector('.xs-strip');
      var hdr = document.querySelector('header');
      var b = strip ? strip.getBoundingClientRect().bottom : (hdr ? hdr.getBoundingClientRect().bottom : 0);
      return Math.max(0, Math.round(b));
    }

    function bulb(g, x, y, rot) {
      var d = (2.6 + rand() * 3.2).toFixed(2), dl = (-rand() * 6).toFixed(2);
      var b = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ')' }, g);
      var tw = el('g', { 'class': 'xs-bulb', style: 'animation-duration:' + d + 's;animation-delay:' + dl + 's' }, b);
      el('circle', { cx: 0, cy: 5, r: 19, fill: 'url(#xsGlow)' }, tw);
      el('rect', { x: -1.3, y: -0.5, width: 2.6, height: 2.6, rx: 0.6, fill: '#2b2520' }, tw);
      el('ellipse', { cx: 0, cy: 5, rx: 2.5, ry: 3.6, fill: 'url(#xsBulb)' }, tw);
    }

    function build() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      seed = 7;
      var W = host.clientWidth, H = host.clientHeight;
      if (!W || !H) return;
      var mobile = W < 700;
      var defs = el('defs', {}, svg);
      var st = el('style', {}, defs);
      st.textContent = '@keyframes xsTw{0%,100%{opacity:1}50%{opacity:.5}}' +
        '.xs-bulb{animation:xsTw 3s ease-in-out infinite}' +
        '@media (prefers-reduced-motion:reduce){.xs-bulb{animation:none}}';
      var gl = el('radialGradient', { id: 'xsGlow' }, defs);
      el('stop', { offset: '0', 'stop-color': '#FFD08A', 'stop-opacity': '.85' }, gl);
      el('stop', { offset: '.35', 'stop-color': '#FFB55E', 'stop-opacity': '.32' }, gl);
      el('stop', { offset: '1', 'stop-color': '#FF9A3C', 'stop-opacity': '0' }, gl);
      var bl = el('radialGradient', { id: 'xsBulb', cx: '.4', cy: '.35', r: '.7' }, defs);
      el('stop', { offset: '0', 'stop-color': '#FFFDF4' }, bl);
      el('stop', { offset: '.45', 'stop-color': '#FFE3A8' }, bl);
      el('stop', { offset: '1', 'stop-color': '#F0A64A' }, bl);

      var wireCol = 'rgba(52,44,36,.95)';
      var g = el('g', {}, svg);
      var top = topEdge();

      // ghirlandă sus: arcade (catenare) agățate sub bandă
      var swags = Math.max(2, Math.min(6, Math.round(W / (mobile ? 190 : 300))));
      var sw = W / swags, sag = mobile ? 20 : 30, y0 = top + 1;
      var d = 'M0 ' + y0;
      for (var i = 0; i < swags; i++) {
        var x1 = i * sw, x2 = (i + 1) * sw;
        d += ' Q' + (x1 + sw / 2).toFixed(1) + ' ' + (y0 + sag * 2).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y0;
      }
      el('path', { d: d, stroke: wireCol, 'stroke-width': 1.3, fill: 'none' }, g);
      var per = mobile ? 5 : 7;
      for (i = 0; i < swags; i++) {
        for (var k = 1; k < per; k++) {
          var t = k / per, xa = i * sw, xm = xa + sw / 2, xb = xa + sw;
          var x = (1 - t) * (1 - t) * xa + 2 * (1 - t) * t * xm + t * t * xb;
          var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
          bulb(g, x, y, (rand() - 0.5) * 30);
        }
      }

      // laterale: șiraguri care coboară pe marginile stânga / dreapta
      var inset = mobile ? 5 : 9, step = mobile ? 54 : 62;
      [inset, W - inset].forEach(function (xBase, side) {
        var pts = [], yy;
        for (yy = y0; yy <= H + 180; yy += 6) pts.push([xBase + Math.sin(yy / 47 + side * 2) * 2.5, yy]);
        el('path', { d: 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'), stroke: wireCol, 'stroke-width': 1.2, fill: 'none' }, g);
        var n = 0;
        for (yy = y0 + step * 0.6; yy <= H + 170; yy += step) {
          var xw = xBase + Math.sin(yy / 47 + side * 2) * 2.5;
          var off = (n++ % 2 ? 1 : -1) * 3;
          bulb(g, xw + off, yy, (side ? -1 : 1) * (n % 2 ? 18 : -18) + (rand() - 0.5) * 16);
        }
      });
    }

    var lastW = 0, lastH = 0, lastTop = -1;
    var _build = build;
    build = function (force) {
      var W = host.clientWidth, H = host.clientHeight, T = topEdge();
      // pe telefon bara de adresă schimbă înălțimea la scroll: nu redesenăm pentru asta
      if (force !== true && W === lastW && T === lastTop && H <= lastH + 150) return;
      lastW = W; lastH = H; lastTop = T;
      _build();
    };
    build(true);
    var tmr;
    function rebuild() { clearTimeout(tmr); tmr = setTimeout(build, 120); }
    window.addEventListener('resize', rebuild, { passive: true });
    // banda de sus poate apărea după ce fonturile se încarcă
    setTimeout(build, 600);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  }

  function scan() {
    var els = document.querySelectorAll('.xs-snow');
    for (var i = 0; i < els.length; i++) makeSnow(els[i]);
    var ls = document.querySelectorAll('.xs-lights');
    for (var j = 0; j < ls.length; j++) makeLights(ls[j]);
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
