/* =============================================================
   Lumina Dental Studio — 3D & motion layer
   Pointer-driven perspective tilt, layered depth parallax and
   magnetic buttons. Every effect is lerped on a single rAF loop
   so motion eases instead of snapping, and the whole module
   no-ops under prefers-reduced-motion or on touch-only devices.
   ============================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduced || !fine) return;

  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };

  /* Every animated element registers a tick function on one shared loop,
     so we never run competing rAF chains. */
  var items = [];
  var running = false;

  function loop() {
    var alive = false;
    for (var i = 0; i < items.length; i++) {
      if (items[i]()) alive = true;
    }
    if (alive) {
      window.requestAnimationFrame(loop);
    } else {
      running = false;
    }
  }

  function kick() {
    if (running) return;
    running = true;
    window.requestAnimationFrame(loop);
  }

  /* ---------- perspective tilt ---------- */
  /* [data-tilt] tilts toward the cursor. Children marked [data-depth="n"]
     are pushed out along Z so the card gains real parallax, and a
     [data-glare] child tracks the light source across the surface. */
  function initTilt(el) {
    var max = parseFloat(el.dataset.tilt) || 9;      // degrees
    var scale = parseFloat(el.dataset.tiltScale) || 1.015;
    var layers = $$('[data-depth]', el);
    var glare = el.querySelector('[data-glare]');

    var target = { rx: 0, ry: 0, s: 1, gx: 50, gy: 50, on: 0 };
    var cur = { rx: 0, ry: 0, s: 1, gx: 50, gy: 50, on: 0 };

    el.style.transformStyle = 'preserve-3d';
    el.style.willChange = 'transform';

    layers.forEach(function (layer) {
      layer.style.transformStyle = 'preserve-3d';
    });

    function onMove(e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;   // 0..1
      var py = (e.clientY - r.top) / r.height;
      target.ry = (px - 0.5) * max * 2;
      target.rx = -(py - 0.5) * max * 2;
      target.s = scale;
      target.gx = px * 100;
      target.gy = py * 100;
      target.on = 1;
      kick();
    }

    function onLeave() {
      target.rx = 0; target.ry = 0; target.s = 1;
      target.gx = 50; target.gy = 50; target.on = 0;
      kick();
    }

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    items.push(function tick() {
      var e = 0.12;
      cur.rx = lerp(cur.rx, target.rx, e);
      cur.ry = lerp(cur.ry, target.ry, e);
      cur.s  = lerp(cur.s,  target.s,  e);
      cur.gx = lerp(cur.gx, target.gx, e);
      cur.gy = lerp(cur.gy, target.gy, e);
      cur.on = lerp(cur.on, target.on, e);

      el.style.transform =
        'perspective(1100px) rotateX(' + cur.rx.toFixed(3) + 'deg) rotateY(' +
        cur.ry.toFixed(3) + 'deg) scale(' + cur.s.toFixed(4) + ')';

      for (var i = 0; i < layers.length; i++) {
        var d = parseFloat(layers[i].dataset.depth) || 0;
        layers[i].style.transform =
          'translate3d(' + (cur.ry * d * 0.55).toFixed(2) + 'px,' +
          (-cur.rx * d * 0.55).toFixed(2) + 'px,' + (d * 8).toFixed(1) + 'px)';
      }

      if (glare) {
        glare.style.opacity = (cur.on * 0.5).toFixed(3);
        glare.style.background =
          'radial-gradient(circle at ' + cur.gx.toFixed(1) + '% ' + cur.gy.toFixed(1) +
          '%, rgba(255,255,255,.55), rgba(255,255,255,0) 55%)';
      }

      // keep ticking until everything has settled
      return Math.abs(cur.rx - target.rx) > 0.01 ||
             Math.abs(cur.ry - target.ry) > 0.01 ||
             Math.abs(cur.s - target.s) > 0.0005 ||
             Math.abs(cur.on - target.on) > 0.01;
    });
  }

  /* ---------- magnetic buttons ---------- */
  function initMagnet(el) {
    var pull = parseFloat(el.dataset.magnet) || 10;
    var target = { x: 0, y: 0 };
    var cur = { x: 0, y: 0 };

    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      target.x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * pull;
      target.y = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * pull * 0.6;
      kick();
    });
    el.addEventListener('pointerleave', function () {
      target.x = 0; target.y = 0;
      kick();
    });

    items.push(function tick() {
      cur.x = lerp(cur.x, target.x, 0.16);
      cur.y = lerp(cur.y, target.y, 0.16);
      el.style.translate = cur.x.toFixed(2) + 'px ' + cur.y.toFixed(2) + 'px';
      return Math.abs(cur.x - target.x) > 0.05 || Math.abs(cur.y - target.y) > 0.05;
    });
  }

  /* ---------- scroll-linked depth ---------- */
  /* Gives sections a subtle "rise out of the page" as they scroll through,
     driven by the element's own position rather than a global scroll value. */
  function initScrollDepth() {
    var els = $$('[data-depth-scroll]');
    if (!els.length) return;

    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        // -1 (below fold) .. 0 (centred) .. 1 (above fold)
        var p = clamp(((vh - r.top) / (vh + r.height)) * 2 - 1, -1, 1);
        var amt = parseFloat(els[i].dataset.depthScroll) || 1;
        els[i].style.transform =
          'perspective(1400px) rotateX(' + (-p * 2.2 * amt).toFixed(3) + 'deg) translateY(' +
          (p * -10 * amt).toFixed(2) + 'px)';
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- hero pointer drift ---------- */
  /* The whole hero visual leans gently toward the cursor anywhere on screen. */
  function initHeroDrift() {
    var stage = document.querySelector('[data-hero-stage]');
    if (!stage) return;
    var target = { x: 0, y: 0 };
    var cur = { x: 0, y: 0 };

    window.addEventListener('pointermove', function (e) {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      kick();
    }, { passive: true });

    items.push(function tick() {
      cur.x = lerp(cur.x, target.x, 0.055);
      cur.y = lerp(cur.y, target.y, 0.055);
      stage.style.transform =
        'perspective(1300px) rotateY(' + (cur.x * 4).toFixed(3) + 'deg) rotateX(' +
        (-cur.y * 3).toFixed(3) + 'deg)';
      return Math.abs(cur.x - target.x) > 0.001 || Math.abs(cur.y - target.y) > 0.001;
    });
    kick();
  }

  $$('[data-tilt]').forEach(initTilt);
  $$('[data-magnet]').forEach(initMagnet);
  initScrollDepth();
  initHeroDrift();
}());
