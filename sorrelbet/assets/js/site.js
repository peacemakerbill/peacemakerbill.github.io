'use strict';
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var top = $('.top'), menu = $('.menu'), nav = $('#nav');
  addEventListener('scroll', function () { top.classList.toggle('stuck', scrollY > 10); }, { passive: true });
  function setMenu(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });

  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
    }, { threshold: 0.12 });
    all('.reveal').forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + 'ms'; seen.observe(el); });
  } else {
    all('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Sweeps and gold balls climbing behind the opening section.
  var sky = $('#sky');
  if (sky) {
    var ctx = sky.getContext('2d'), w = 0, h = 0, visible = true;
    var size = function () {
      var d = Math.min(devicePixelRatio || 1, 2);
      w = sky.clientWidth; h = sky.clientHeight;
      sky.width = w * d; sky.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    var draw = function (ms) {
      var t = ms / 1000;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < 9; i++) {
        var p = (t * (0.045 + (i % 3) * 0.012) + i * 0.217) % 1;
        var x = ((i * 0.618) % 1) * w - 120 + p * 260, y = h + 160 - p * (h + 320);
        ctx.globalAlpha = 0.5 * Math.sin(Math.PI * p);
        ctx.strokeStyle = i % 2 ? '#2F7DD1' : '#3b5078';
        ctx.lineWidth = 3 + (i % 3) * 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y + 90); ctx.quadraticCurveTo(x + 80, y + 72, x + 130, y); ctx.stroke();
        ctx.fillStyle = '#F2B134';
        ctx.beginPath(); ctx.arc(x + 143, y - 20, 4 + (i % 3) * 2, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!still && visible) requestAnimationFrame(draw);
    };
    size();
    addEventListener('resize', function () { size(); if (still) draw(4000); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        var now = e[0].isIntersecting;
        if (now && !visible && !still) { visible = true; requestAnimationFrame(draw); } else { visible = now; }
      }).observe(sky);
    }
    requestAnimationFrame(still ? function () { draw(4000); } : draw);
  }

  // The demonstration phone: prices, bet slip, styles and odds formats. No money is involved.
  var phone = $('.phone');
  if (phone) {
    var format = 'decimal', chosen = null, stake = $('.stake');
    var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
    var write = function (o) {
      var p = o - 100;
      if (format === 'fractional') { var g = gcd(p, 100); return p / g + '/' + 100 / g; }
      if (format === 'american') return p >= 100 ? '+' + p : '-' + Math.round(10000 / p);
      return (o / 100).toFixed(2);
    };
    var refresh = function () {
      all('.odds button').forEach(function (b) { b.textContent = write(+b.dataset.odds); b.classList.toggle('on', b === chosen); });
      var amount = Math.max(0, +stake.value || 0);
      $('.pick').textContent = chosen ? chosen.dataset.pick : 'Tap a price';
      $('.price').textContent = chosen ? write(+chosen.dataset.odds) : '';
      $('.returns').textContent = 'KES ' + (chosen ? amount * +chosen.dataset.odds / 100 : 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };
    all('.odds button').forEach(function (b) { b.addEventListener('click', function () { chosen = b; refresh(); }); });
    stake.addEventListener('input', refresh);
    all('.formats button').forEach(function (b) {
      b.addEventListener('click', function () {
        format = b.dataset.format;
        all('.formats button').forEach(function (x) { x.classList.toggle('on', x === b); });
        refresh();
      });
    });
    all('.swatch').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = b.dataset;
        [['--a', d.accent], ['--o', d.on], ['--s', d.second], ['--n', d.night], ['--p', d.panel]].forEach(function (v) { phone.style.setProperty(v[0], v[1]); });
        $('.mini').style.setProperty('--a', d.accent);
        all('.swatch').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }

  // Download buttons switch on from assets/downloads.json, which the release script writes.
  if ($('.gets')) {
    var ua = navigator.userAgent;
    var os = /Android/.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
      : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'macos' : /Linux/.test(ua) ? 'linux' : 'web';
    var mine = $('.get[data-os="' + os + '"]');
    if (mine) mine.classList.add('mine');
    fetch('assets/downloads.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (data) {
      var files = data.files || {};
      if (!Object.keys(files).length) return;
      $('#release').textContent = 'Version ' + data.version + ', published ' + data.published + (data.preview ? '. Preview: needs the SorrelBet server on the same computer.' : '.');
      Object.keys(files).forEach(function (key) {
        var card = $('.get[data-os="' + key + '"]'), file = files[key];
        if (!card || !/^(app\/|https:\/\/github\.com\/peacemakerbill\/)/.test(file.url)) return;
        var link = $('.dl', card);
        link.href = file.url;
        link.removeAttribute('aria-disabled');
        link.textContent = key === 'web' ? 'Open the web app' : 'Download';
        if (file.size) {
          var meta = $('.meta', card);
          meta.textContent = (file.size / 1048576).toFixed(1) + ' MB, SHA-256 ' + file.sha256.slice(0, 12);
          meta.title = file.sha256;
        }
      });
    }).catch(function () {});
  }

  all('.count').forEach(function (el) {
    var to = +el.dataset.to, start = null;
    if (still) return;
    requestAnimationFrame(function step(ms) {
      start = start || ms;
      var p = Math.min(1, (ms - start) / 1600);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-KE');
      if (p < 1) requestAnimationFrame(step);
    });
  });

  // The same sum as the games service: HMAC-SHA256, the first 52 bits, a 3% edge.
  var out = $('#result');
  if (out) {
    var text = new TextEncoder();
    var hex = function (buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); };
    var turn = 0;
    var work = function () {
      if (!window.crypto || !crypto.subtle) { out.textContent = 'Needs https'; return; }
      var mine = ++turn, server = $('#server').value || ' ';
      var message = $('#client').value + ':' + Math.max(0, Math.floor(+$('#nonce').value || 0));
      Promise.all([
        crypto.subtle.importKey('raw', text.encode(server), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
          .then(function (k) { return crypto.subtle.sign('HMAC', k, text.encode(message)); }),
        crypto.subtle.digest('SHA-256', text.encode(server))
      ]).then(function (r) {
        if (mine !== turn) return;
        var fraction = parseInt(hex(r[0]).slice(0, 13), 16) / Math.pow(2, 52);
        var point = Math.max(100, Math.floor(100 * 0.97 / (1 - fraction)));
        out.textContent = (point / 100).toFixed(2) + 'x';
        $('#commit').textContent = hex(r[1]);
      });
    };
    all('.fair input').forEach(function (i) { i.addEventListener('input', work); });
    work();
  }
})();
