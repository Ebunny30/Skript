/* =============================================================
   Lumina Dental Studio — demo interactions
   No dependencies. Everything degrades gracefully without JS,
   and every animation is disabled under prefers-reduced-motion.
   ============================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- loader ---------- */
  window.addEventListener('load', function () {
    var loader = $('#loader');
    if (!loader) return;
    setTimeout(function () { loader.classList.add('is-done'); }, reduced ? 0 : 320);
  });

  /* ---------- hero headline: split into animated words ---------- */
  (function splitHeadline() {
    var el = $('[data-split]');
    if (!el) return;
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (word, i) {
      var outer = document.createElement('span');
      outer.className = 'word';
      outer.style.setProperty('--i', i);
      var inner = document.createElement('span');
      inner.textContent = word;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }());

  /* ---------- scroll reveal ---------- */
  (function reveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;

    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    // Stagger siblings inside a [data-stagger] container automatically.
    $$('[data-stagger]').forEach(function (group) {
      $$('[data-reveal]', group).forEach(function (el, i) {
        if (!el.dataset.delay) el.dataset.delay = String(i * 90);
      });
    });

    items.forEach(function (el) {
      if (el.dataset.delay) el.style.setProperty('--delay', el.dataset.delay + 'ms');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el) { io.observe(el); });
  }());

  /* ---------- nav: stuck state, progress bar, scroll spy ---------- */
  (function navigation() {
    var nav      = $('#nav');
    var progress = $('#navProgress');
    var links    = $$('.nav__link');
    var sections = links
      .map(function (a) { return a.hash ? $(a.hash) : null; })
      .filter(Boolean);

    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;

      if (nav) nav.classList.toggle('is-stuck', y > 24);

      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      }

      var toTop = $('#toTop');
      if (toTop) toTop.classList.toggle('is-shown', y > window.innerHeight * 0.7);

      // active link = last section whose top has passed the nav
      var current = null;
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= 140) current = sec;
      });
      links.forEach(function (a) {
        a.classList.toggle('is-active', !!current && a.hash === '#' + current.id);
      });

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }, { passive: true });

    onScroll();
  }());

  /* ---------- mobile menu ---------- */
  (function menu() {
    var burger = $('#burger');
    var panel  = $('#navLinks');
    if (!burger || !panel) return;

    function setOpen(open) {
      burger.classList.toggle('is-open', open);
      panel.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    burger.addEventListener('click', function () {
      setOpen(!panel.classList.contains('is-open'));
    });

    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setOpen(false);
    });
  }());

  /* ---------- hero parallax ---------- */
  (function parallax() {
    var layers = $$('[data-parallax]');
    if (!layers.length || reduced) return;

    var ticking = false;
    function update() {
      var y = window.scrollY || window.pageYOffset;
      layers.forEach(function (el) {
        var rate = parseFloat(el.dataset.parallax) || 0;
        el.style.translate = '0 ' + (y * rate).toFixed(1) + 'px';
      });
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
  }());

  /* ---------- animated counters ---------- */
  (function counters() {
    var nums = $$('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target   = parseFloat(el.dataset.count);
      var decimals = parseInt(el.dataset.decimals || '0', 10);
      var suffix   = el.dataset.suffix || '';

      if (reduced) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }

      var duration = 1600;
      var startTime = null;

      function frame(now) {
        if (startTime === null) startTime = now;
        var p = Math.min((now - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) {
      nums.forEach(run);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    nums.forEach(function (el) { io.observe(el); });
  }());

  /* ---------- before / after comparison ---------- */
  (function compare() {
    var frame  = $('#compare');
    var before = $('#compareBefore');
    var handle = $('#compareHandle');
    if (!frame || !before || !handle) return;

    var pct = 50;
    var dragging = false;

    function paint() {
      before.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
      handle.style.left = pct + '%';
      frame.setAttribute('aria-valuenow', Math.round(pct));
    }

    function setFromEvent(e) {
      var rect = frame.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
      paint();
    }

    frame.addEventListener('pointerdown', function (e) {
      dragging = true;
      frame.setPointerCapture(e.pointerId);
      setFromEvent(e);
    });
    frame.addEventListener('pointermove', function (e) {
      if (dragging) setFromEvent(e);
    });
    ['pointerup', 'pointercancel'].forEach(function (evt) {
      frame.addEventListener(evt, function () { dragging = false; });
    });

    frame.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 4;
      if (e.key === 'ArrowLeft')       { pct = Math.max(0, pct - step); paint(); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { pct = Math.min(100, pct + step); paint(); e.preventDefault(); }
      else if (e.key === 'Home')       { pct = 0;   paint(); e.preventDefault(); }
      else if (e.key === 'End')        { pct = 100; paint(); e.preventDefault(); }
    });

    paint();

    // Small invitation to interact the first time it scrolls into view.
    if (!reduced && 'IntersectionObserver' in window) {
      var teased = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || teased) return;
          teased = true;
          io.disconnect();
          var t0 = null;
          (function sweep(now) {
            if (t0 === null) t0 = now;
            var p = Math.min((now - t0) / 1500, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            // 50 -> 24 -> 62 -> 50
            pct = 50 + Math.sin(eased * Math.PI * 2) * 26;
            paint();
            if (p < 1) window.requestAnimationFrame(sweep);
            else { pct = 50; paint(); }
          })(performance.now());
        });
      }, { threshold: 0.5 });
      io.observe(frame);
    }
  }());

  /* ---------- testimonial carousel ---------- */
  (function quotes() {
    var track = $('#quoteTrack');
    var dots  = $('#quoteDots');
    var prev  = $('#quotePrev');
    var next  = $('#quoteNext');
    if (!track || !dots) return;

    var slides = $$('[data-quote]', track);
    var index = 0;
    var timer = null;

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'qdot' + (i === 0 ? ' is-active' : '');
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Review ' + (i + 1) + ' of ' + slides.length);
      dot.addEventListener('click', function () { go(i); restart(); });
      dots.appendChild(dot);
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      $$('.qdot', dots).forEach(function (d, n) {
        d.classList.toggle('is-active', n === index);
        d.setAttribute('aria-selected', String(n === index));
      });
      slides.forEach(function (s, n) {
        s.setAttribute('aria-hidden', String(n !== index));
      });
    }

    function restart() {
      if (timer) clearInterval(timer);
      if (reduced) return;
      timer = setInterval(function () { go(index + 1); }, 7000);
    }

    if (prev) prev.addEventListener('click', function () { go(index - 1); restart(); });
    if (next) next.addEventListener('click', function () { go(index + 1); restart(); });

    // pause while hovered or off-screen
    track.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
    track.addEventListener('mouseleave', restart);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) clearInterval(timer); } else { restart(); }
    });

    // swipe
    var startX = null;
    track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) { go(index + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    }, { passive: true });

    go(0);
    restart();
  }());

  /* ---------- pricing toggle ---------- */
  (function pricing() {
    var opts = $$('[data-cycle]');
    var pill = $('.toggle__pill');
    if (!opts.length) return;

    function movePill(el) {
      if (!pill) return;
      pill.style.width = el.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + (el.offsetLeft - 5) + 'px)';
    }

    function setCycle(cycle) {
      $$('[data-per]').forEach(function (el) {
        el.textContent = cycle === 'year' ? '/year' : '/month';
      });
      $$('.plan__amt').forEach(function (el) {
        var value = cycle === 'year' ? el.dataset.year : el.dataset.month;
        if (reduced) { el.textContent = value; return; }
        el.classList.add('is-swapping');
        setTimeout(function () {
          el.textContent = value;
          el.classList.remove('is-swapping');
        }, 180);
      });
    }

    opts.forEach(function (opt) {
      opt.addEventListener('click', function () {
        opts.forEach(function (o) { o.classList.remove('is-active'); });
        opt.classList.add('is-active');
        movePill(opt);
        setCycle(opt.dataset.cycle);
      });
    });

    var active = $('.toggle__opt.is-active') || opts[0];
    // Wait for webfonts so the pill matches the settled button width.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { movePill(active); });
    }
    movePill(active);
    window.addEventListener('resize', function () {
      movePill($('.toggle__opt.is-active') || opts[0]);
    });
  }());

  /* ---------- FAQ: one open at a time ---------- */
  (function faq() {
    var items = $$('.faq__item');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  }());

  /* ---------- booking form ---------- */
  (function bookingForm() {
    var form = $('#bookForm');
    if (!form) return;

    var done   = $('#formDone');
    var submit = $('#submitBtn');

    // preferred-time chips
    $$('[data-chip]', form).forEach(function (chip) {
      chip.addEventListener('click', function () {
        $$('[data-chip]', form).forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
      });
    });

    // keep the floating label up once a select has a value
    var select = $('#fService');
    if (select) {
      select.addEventListener('change', function () {
        select.classList.toggle('has-value', !!select.value);
      });
    }

    function messageFor(input) {
      if (!input.value.trim()) return 'This one is required.';
      if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value)) {
        return 'That email address looks incomplete.';
      }
      if (input.type === 'tel' && input.value.replace(/\D/g, '').length < 7) {
        return 'Please enter a contactable phone number.';
      }
      return '';
    }

    function validate(input) {
      var field = input.closest('.field');
      var err = messageFor(input);
      if (field) {
        field.classList.toggle('is-invalid', !!err);
        var slot = $('[data-err]', field);
        if (slot) slot.textContent = err;
      }
      return !err;
    }

    $$('input[required], select[required]', form).forEach(function (input) {
      input.addEventListener('blur', function () { validate(input); });
      input.addEventListener('input', function () {
        var field = input.closest('.field');
        if (field && field.classList.contains('is-invalid')) validate(input);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var fields = $$('input[required], select[required]', form);
      var ok = fields.map(validate).every(Boolean);

      if (!ok) {
        var firstBad = $('.field.is-invalid input, .field.is-invalid select', form);
        if (firstBad) firstBad.focus();
        return;
      }

      submit.classList.add('is-loading');
      submit.disabled = true;

      // Demo only — no network request is made.
      setTimeout(function () {
        submit.classList.remove('is-loading');
        submit.disabled = false;
        if (done) {
          done.hidden = false;
          done.querySelector('h3').setAttribute('tabindex', '-1');
          done.querySelector('h3').focus();
        }
      }, reduced ? 0 : 1100);
    });

    var reset = $('#formReset');
    if (reset) {
      reset.addEventListener('click', function () {
        form.reset();
        if (select) select.classList.remove('has-value');
        $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); });
        if (done) done.hidden = true;
        var first = $('#fName');
        if (first) first.focus();
      });
    }
  }());

  /* ---------- back to top ---------- */
  (function backToTop() {
    var btn = $('#toTop');
    if (!btn) return;
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }());

  /* ---------- footer year ---------- */
  (function year() {
    var el = $('#year');
    if (el) el.textContent = String(new Date().getFullYear());
  }());
}());
