/* ============================================================
   The Beaumont Portfolio — scroll effects + enquiry form
   No dependencies. Everything degrades gracefully.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     CONFIG — the only bit you normally need to touch
     --------------------------------------------------------- */
  var CONFIG = {
    // Where enquiries go.
    EMAIL: 'thebeaumontportfolio@gmail.com',

    // Leave EMPTY and the form opens the visitor's email app with
    // everything filled in (works anywhere, zero setup).
    //
    // To have enquiries land in the inbox WITHOUT the visitor needing
    // an email app, paste a form endpoint here, e.g.
    //   https://formspree.io/f/xxxxxxxx        (formspree.io — free tier)
    //   https://formsubmit.co/ajax/thebeaumontportfolio@gmail.com
    ENDPOINT: ''
  };

  var doc = document;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------------------------------------------------------
     current year
     --------------------------------------------------------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------------------------------------------------------
     hero headline — split into words so they can rise in
     --------------------------------------------------------- */
  (function splitHeadline() {
    var el = $('[data-split]');
    if (!el) return;
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var span = doc.createElement('span');
      span.className = 'word';
      var inner = doc.createElement('i');
      inner.textContent = w;
      inner.style.transitionDelay = (0.12 + i * 0.085) + 's';
      span.appendChild(inner);
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(doc.createTextNode(' '));
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add('is-in'); });
    });
  })();

  /* ---------------------------------------------------------
     reveal on scroll
     --------------------------------------------------------- */
  (function reveals() {
    var items = $$('[data-reveal]');
    items.forEach(function (el) {
      if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay);
    });

    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------------------------------------------------------
     navigation: condense on scroll, hide when scrolling down,
     plus the mobile drawer
     --------------------------------------------------------- */
  var nav = $('[data-nav]');
  var menu = $('[data-menu]');
  var burger = $('[data-burger]');

  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------------------------------------------------------
     pinned, horizontally-scrolling services strip
     --------------------------------------------------------- */
  var pin = $('[data-pin]');
  var track = $('[data-track]');
  var pinActive = false;

  function measurePin() {
    pinActive = !!(pin && track) && window.innerWidth > 820 && !reduced;
    if (pin && track && !pinActive) track.style.transform = '';
  }

  /* ---------------------------------------------------------
     velocity-driven marquee
     --------------------------------------------------------- */
  var marqueeTrack = $('[data-marquee-track]');
  var marqueeX = 0;
  var marqueeSpanW = 0;

  function measureMarquee() {
    if (!marqueeTrack) return;
    var first = marqueeTrack.firstElementChild;
    marqueeSpanW = first ? first.getBoundingClientRect().width : 0;
  }

  /* ---------------------------------------------------------
     the scroll loop — read everything, then write everything
     --------------------------------------------------------- */
  var parallaxItems = $$('[data-parallax]');
  var bar = $('[data-progress]');
  var lastY = window.pageYOffset;
  var velocity = 0;
  var ticking = false;

  function frame() {
    ticking = false;

    var y  = window.pageYOffset;
    var vh = window.innerHeight;

    /* ---- reads ---- */
    var reads = parallaxItems.map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, top: r.top, h: r.height };
    });
    var pinRect = pinActive ? pin.getBoundingClientRect() : null;
    var trackW = pinActive ? track.scrollWidth : 0;

    /* ---- writes ---- */
    if (bar) {
      var max = doc.documentElement.scrollHeight - vh;
      bar.style.width = (max > 0 ? clamp(y / max, 0, 1) * 100 : 0).toFixed(2) + '%';
    }

    if (nav) {
      nav.classList.toggle('is-stuck', y > 24);
      var hide = y > 480 && y > lastY + 2 && (!menu || menu.hidden);
      nav.classList.toggle('is-hidden', hide);
      if (hide) closeMenu();
    }

    if (!reduced) {
      reads.forEach(function (o) {
        if (o.top > vh || o.top + o.h < 0) return;       // off screen, skip
        var speed = parseFloat(o.el.dataset.speed || '0.1');
        var scale = parseFloat(o.el.dataset.scale || '0');
        // -1 (entering from below) → 0 (centred) → 1 (leaving at the top)
        var p = clamp(((vh / 2) - (o.top + o.h / 2)) / ((vh + o.h) / 2), -1, 1);
        var basis = scale ? o.h : vh;
        var shift = p * speed * basis * 0.5;
        o.el.style.transform =
          'translate3d(0,' + shift.toFixed(2) + 'px,0)' + (scale ? ' scale(' + scale + ')' : '');
      });
    }

    if (pinActive && pinRect) {
      var span = pin.offsetHeight - vh;
      var prog = clamp(-pinRect.top / (span || 1), 0, 1);
      var travel = Math.max(0, trackW - window.innerWidth);
      track.style.transform = 'translate3d(' + (-prog * travel).toFixed(2) + 'px,0,0)';
    }

    lastY = y;
  }

  function onScroll() {
    // velocity feeds the marquee; cheap enough to do on every scroll event
    var y = window.pageYOffset;
    velocity = velocity * 0.7 + (y - lastY) * 0.3;
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  function onResize() {
    measurePin();
    measureMarquee();
    onScroll();
  }

  measurePin();
  measureMarquee();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', onResize);
  frame();

  /* ---------------------------------------------------------
     the marquee drifts on its own and speeds up with the scroll.
     Its own loop, so it never forces a full parallax pass — and it
     parks itself the moment it leaves the screen.
     --------------------------------------------------------- */
  if (marqueeTrack && !reduced) {
    var marqueeOn = true;
    var marqueeT = performance.now();

    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (entries) {
        marqueeOn = entries[0].isIntersecting;
        if (marqueeOn) { marqueeT = performance.now(); requestAnimationFrame(drift); }
      });
      mo.observe($('[data-marquee]'));
    }

    function drift(now) {
      if (!marqueeOn || !marqueeSpanW) return;
      var dt = Math.min(64, now - marqueeT) / 16.67;
      marqueeT = now;

      velocity *= 0.9;
      marqueeX -= (0.55 + Math.abs(velocity) * 0.16) * dt;
      if (marqueeX <= -marqueeSpanW) marqueeX += marqueeSpanW;
      if (marqueeX > 0) marqueeX -= marqueeSpanW;

      marqueeTrack.style.transform =
        'translate3d(' + marqueeX.toFixed(2) + 'px,0,0) skewX(' +
        clamp(velocity * 0.05, -5, 5).toFixed(2) + 'deg)';

      requestAnimationFrame(drift);
    }
    requestAnimationFrame(drift);
  }

  /* ---------------------------------------------------------
     gently magnetic primary button
     --------------------------------------------------------- */
  if (!reduced && window.matchMedia('(hover:hover)').matches) {
    $$('[data-magnet]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.32;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     enquiry form
     --------------------------------------------------------- */
  (function enquiry() {
    var form = $('#quote-form');
    if (!form) return;

    var status = $('[data-status]', form);
    var button = $('[data-submit]', form);
    var note = $('[data-note]', form);
    var buttonText = button.textContent;

    var LABELS = {
      name: 'Name', business: 'Business', email: 'Email', phone: 'Phone',
      services: 'Interested in', timing: 'Timescale', message: 'About the business'
    };

    function fieldOf(el) { return el.closest('.field'); }

    function setError(el, msg) {
      var field = fieldOf(el);
      if (!field) return;
      field.classList.toggle('is-bad', !!msg);
      var slot = $('[data-err]', field);
      if (slot) slot.textContent = msg || '';
    }

    function values() {
      var data = new FormData(form);
      return {
        trap:     (data.get('_website') || '').toString().trim(),
        name:     (data.get('name') || '').toString().trim(),
        business: (data.get('business') || '').toString().trim(),
        email:    (data.get('email') || '').toString().trim(),
        phone:    (data.get('phone') || '').toString().trim(),
        timing:   (data.get('timing') || '').toString().trim(),
        message:  (data.get('message') || '').toString().trim(),
        services: data.getAll('services').map(String)
      };
    }

    function validate(v) {
      var bad = null;
      var name = form.elements.name;
      var email = form.elements.email;
      var message = form.elements.message;
      var firstChip = $('.chip input', form);

      setError(name, ''); setError(email, ''); setError(message, ''); setError(firstChip, '');

      if (!v.name) { setError(name, 'Please tell us your name.'); bad = bad || name; }

      if (!v.email) {
        setError(email, 'We need an email address to reply to.');
        bad = bad || email;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) {
        setError(email, 'That email address doesn’t look right.');
        bad = bad || email;
      }

      if (!v.services.length) {
        setError(firstChip, 'Pick at least one — or choose “Not sure yet”.');
        bad = bad || firstChip;
      }

      if (v.message.length < 10) {
        setError(message, 'A sentence or two is plenty — just so we can quote properly.');
        bad = bad || message;
      }

      return bad;
    }

    function plainText(v) {
      var lines = [
        'New enquiry from thebeaumontportfolio.com', '',
        LABELS.name + ': ' + v.name,
        LABELS.business + ': ' + (v.business || '—'),
        LABELS.email + ': ' + v.email,
        LABELS.phone + ': ' + (v.phone || '—'),
        LABELS.services + ': ' + v.services.join(', '),
        LABELS.timing + ': ' + (v.timing || '—'),
        '', LABELS.message + ':', v.message
      ];
      return lines.join('\n');
    }

    function show(kind, html) {
      status.hidden = false;
      status.className = 'form__status ' + (kind === 'ok' ? 'is-ok' : 'is-bad');
      status.innerHTML = html;
      status.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    }

    function done(v) {
      form.reset();
      $$('.field', form).forEach(function (f) { f.classList.remove('is-bad'); });
      show('ok',
        '<b>Thank you, ' + escapeHtml(v.name.split(' ')[0]) + '.</b><br>' +
        'Your enquiry is on its way to us. We normally reply within one working day — ' +
        'if you don’t hear back, check your junk folder or email us directly at ' +
        '<a href="mailto:' + CONFIG.EMAIL + '">' + CONFIG.EMAIL + '</a>.');
    }

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function mailtoFallback(v) {
      var subject = 'Website enquiry — ' + (v.business || v.name);
      var href = 'mailto:' + CONFIG.EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(plainText(v));

      window.location.href = href;

      show('ok',
        '<b>Almost there — your email app should be opening.</b><br>' +
        'Everything is filled in, just press send. Nothing happened? ' +
        '<button type="button" class="again" data-copy>Copy the details</button> and send them to ' +
        '<a href="mailto:' + CONFIG.EMAIL + '">' + CONFIG.EMAIL + '</a>.');

      var copy = $('[data-copy]', status);
      if (copy) {
        copy.addEventListener('click', function () {
          var text = plainText(v);
          var write = navigator.clipboard && navigator.clipboard.writeText
            ? navigator.clipboard.writeText(text)
            : Promise.reject();
          write.then(function () { copy.textContent = 'Copied ✓'; })
               .catch(function () { window.prompt('Copy your enquiry:', text); });
        });
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var v = values();
      if (v.trap) { done(v); return; }              // bot: pretend it worked

      var bad = validate(v);
      if (bad) { bad.focus(); return; }

      if (!CONFIG.ENDPOINT) { mailtoFallback(v); return; }

      button.setAttribute('data-busy', '');
      button.textContent = 'Sending…';
      if (note) note.style.opacity = '.4';

      fetch(CONFIG.ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: v.name, business: v.business, email: v.email, phone: v.phone,
          services: v.services.join(', '), timing: v.timing, message: v.message,
          _subject: 'Website enquiry — ' + (v.business || v.name)
        })
      })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          done(v);
        })
        .catch(function () {
          show('bad',
            '<b>That didn’t send.</b><br>' +
            'Something went wrong our end — please email your details straight to ' +
            '<a href="mailto:' + CONFIG.EMAIL + '">' + CONFIG.EMAIL + '</a> instead.');
        })
        .then(function () {
          button.removeAttribute('data-busy');
          button.textContent = buttonText;
          if (note) note.style.opacity = '';
        });
    });

    // clear an error as soon as the visitor starts fixing it
    form.addEventListener('input', function (e) {
      var field = fieldOf(e.target);
      if (field && field.classList.contains('is-bad')) setError(e.target, '');
    });
    form.addEventListener('change', function (e) {
      if (e.target.type === 'checkbox') setError(e.target, '');
    });
  })();
})();
