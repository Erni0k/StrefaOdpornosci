/* Rdzeń: nawigacja, baner ASCII, logo, QR, reset po bezczynności, drobiazgi. */
(function (root) {
  'use strict';
  const CFG = root.STREFA_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const resetFns = [];
  const viewFns = {};

  const SO = root.SO = {
    $, $$, CFG,
    onReset(fn) { resetFns.push(fn); },
    onView(id, fn) { (viewFns[id] = viewFns[id] || []).push(fn); },
    esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    randInt(n) { // kryptograficznie bezpieczne 0..n-1
      const buf = new Uint32Array(1);
      const lim = Math.floor(0x100000000 / n) * n;
      do { crypto.getRandomValues(buf); } while (buf[0] >= lim);
      return buf[0] % n;
    },
    randHex(nBytes) {
      const b = crypto.getRandomValues(new Uint8Array(nBytes));
      return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    },
    plural(n, one, few, many) {
      n = Math.abs(Math.floor(n));
      if (n === 1) return one;
      const d = n % 10, h = n % 100;
      if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return few;
      return many;
    },
    fmtNum(n) {
      if (n < 1e6) return Math.round(n).toLocaleString('pl-PL');
      const units = [[1e18, 'trln'], [1e15, 'bld'], [1e12, 'bln'], [1e9, 'mld'], [1e6, 'mln']];
      for (const [v, u] of units) if (n >= v) return (n / v).toLocaleString('pl-PL', { maximumFractionDigits: 1 }) + ' ' + u;
      return String(n);
    },
    fmtDuration(sec) {
      const P = SO.plural;
      if (!isFinite(sec)) return 'dłużej niż istnieje Wszechświat';
      if (sec < 0.001) return 'natychmiast';
      if (sec < 1) return 'ułamek sekundy';
      if (sec < 60) { const n = Math.round(sec); return n + ' ' + P(n, 'sekunda', 'sekundy', 'sekund'); }
      if (sec < 3600) { const n = Math.round(sec / 60); return n + ' ' + P(n, 'minuta', 'minuty', 'minut'); }
      if (sec < 86400) { const n = Math.round(sec / 3600); return n + ' ' + P(n, 'godzina', 'godziny', 'godzin'); }
      const days = sec / 86400;
      if (days < 365.25) { const n = Math.round(days); return n + ' ' + P(n, 'dzień', 'dni', 'dni'); }
      const y = days / 365.25;
      if (y < 1000) { const n = Math.round(y); return n + ' ' + P(n, 'rok', 'lata', 'lat'); }
      if (y < 1e6) return Math.round(y / 1e3) + ' tys. lat';
      if (y < 1e9) return Math.round(y / 1e6) + ' mln lat';
      if (y < 1.38e10) return Math.round(y / 1e9) + ' mld lat';
      return 'dłużej niż istnieje Wszechświat';
    },
    bar(frac, width = 24) {
      frac = Math.max(0, Math.min(1, frac));
      const full = Math.round(frac * width);
      return '[' + '█'.repeat(full) + '░'.repeat(width - full) + ']';
    },
    toast(msg) {
      const t = $('#toast');
      t.textContent = msg; t.style.display = 'block';
      clearTimeout(t._h); t._h = setTimeout(() => { t.style.display = 'none'; }, 2200);
    },
  };

  /* ---------- czcionka pikselowa do banera ---------- */
  const FONT = {
    A: ['.###.', '#...#', '#####', '#...#', '#...#'], B: ['####.', '#...#', '####.', '#...#', '####.'],
    C: ['.####', '#....', '#....', '#....', '.####'], D: ['####.', '#...#', '#...#', '#...#', '####.'],
    E: ['#####', '#....', '####.', '#....', '#####'], F: ['#####', '#....', '####.', '#....', '#....'],
    G: ['.####', '#....', '#..##', '#...#', '.###.'], H: ['#...#', '#...#', '#####', '#...#', '#...#'],
    I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..###', '...#.', '...#.', '#..#.', '.##..'],
    K: ['#...#', '#..#.', '###..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#####'],
    Ł: ['#....', '#.#..', '##...', '#....', '#####'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
    N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
    P: ['####.', '#...#', '####.', '#....', '#....'], Q: ['.###.', '#...#', '#.#.#', '#..#.', '.##.#'],
    R: ['####.', '#...#', '####.', '#..#.', '#...#'], S: ['.####', '#....', '.###.', '....#', '####.'],
    T: ['#####', '..#..', '..#..', '..#..', '..#..'], U: ['#...#', '#...#', '#...#', '#...#', '.###.'],
    V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
    X: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'],
    Z: ['#####', '...#.', '..#..', '.#...', '#####'], '?': ['.###.', '#...#', '..##.', '.....', '..#..'],
    '!': ['#', '#', '#', '.', '#'], ' ': ['...', '...', '...', '...', '...'], '-': ['....', '....', '####', '....', '....'],
  };
  const ACUTE = { Ś: 'S', Ć: 'C', Ó: 'O', Ń: 'N', Ź: 'Z' };
  const OGONEK = { Ą: 'A', Ę: 'E' };

  function glyph(ch) {
    let rows, accent = false, ogonek = false;
    if (ACUTE[ch]) { rows = FONT[ACUTE[ch]]; accent = true; }
    else if (OGONEK[ch]) { rows = FONT[OGONEK[ch]]; ogonek = true; }
    else if (ch === 'Ż') { rows = FONT.Z; accent = 'dot'; }
    else rows = FONT[ch] || FONT['?'];
    const w = rows[0].length;
    const blank = '.'.repeat(w);
    const top = accent ? (blank.slice(0, w - 2) + '#' + blank.slice(w - 1)).slice(0, w) : blank;
    const fixedTop = accent === 'dot' ? (blank.slice(0, w >> 1) + '#' + blank.slice((w >> 1) + 1)) : top;
    const bot = ogonek ? blank.slice(0, w - 1) + '#' : blank;
    return [fixedTop, ...rows, bot];
  }

  SO.bannerHTML = function (text) {
    const lines = text.toUpperCase().split('\n');
    const out = [];
    for (const line of lines) {
      const grid = Array.from({ length: 7 }, () => []);
      for (const ch of line) {
        const g = glyph(ch);
        for (let r = 0; r < 7; r++) grid[r].push(...g[r].split(''), '.');
      }
      // usuń puste wiersze akcentów
      let rows = grid;
      while (rows.length && rows[0].every((c) => c !== '#')) rows = rows.slice(1);
      while (rows.length && rows[rows.length - 1].every((c) => c !== '#')) rows = rows.slice(0, -1);
      const H = rows.length + 1, W = (rows[0] || []).length + 1;
      for (let r = 0; r < H; r++) {
        let s = '';
        for (let c = 0; c < W; c++) {
          const on = rows[r] && rows[r][c] === '#';
          const shadow = r > 0 && c > 0 && rows[r - 1] && rows[r - 1][c - 1] === '#';
          s += on ? '█' : shadow ? '<span class="sh">░</span>' : ' ';
        }
        out.push(s.replace(/\s+$/, ''));
      }
    }
    return out.join('\n');
  };

  /* ---------- logo koła ---------- */
  function setupLogo() {
    $$('[data-logo]').forEach((slot) => {
      const big = slot.dataset.logo === 'big';
      const img = new Image();
      img.alt = CFG.logoAlt;
      img.onload = () => { slot.innerHTML = ''; slot.appendChild(img); };
      img.onerror = () => {
        slot.innerHTML = big
          ? '<div class="logo-fallback">┌──────────────┐\n│  LOGO KOŁA   │\n│  assets/     │\n│  logo.png    │\n└──────────────┘</div>'
          : '<span class="logo-fallback">[ LOGO ]</span>';
      };
      img.src = big ? CFG.logo : (CFG.logoSmall || CFG.logo);
    });
  }

  /* ---------- QR ---------- */
  SO.qrSVG = function (text, cell = 4) {
    if (typeof root.qrcode !== 'function') return null;
    try {
      const qr = root.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
    } catch (e) { return null; }
  };
  SO.renderQR = function (el, url, cap) {
    const svg = SO.qrSVG(url);
    el.innerHTML = (svg ? '<div class="qr-img">' + svg + '</div>' : '<div class="logo-fallback">QR offline</div>') +
      '<div class="qr-cap">' + SO.esc(cap || url) + '</div>';
  };

  function fillConfig() {
    // Puste lub niewypełnione pola (np. „[jednostka]”) chowamy razem z ich otoczką [data-opt].
    $$('[data-cfg]').forEach((el) => {
      const v = String(CFG[el.dataset.cfg] ?? '').trim();
      const filled = v && !/^\[.*\]$/.test(v);
      el.textContent = filled ? v : '';
      const wrap = el.closest('[data-opt]');
      if (wrap) wrap.hidden = !filled;
    });
    $$('[data-link]').forEach((el) => { el.href = CFG.links[el.dataset.link]; });
    $$('[data-qr-link]').forEach((el) => SO.renderQR(el, CFG.links[el.dataset.qrLink], el.dataset.cap));
    $('#start-sub').textContent = `${CFG.eventName} · „${CFG.standMotto}” · ${CFG.clubName}`;
  }

  /* ---------- nawigacja ---------- */
  const ROUTES = ['start', 'fraza', 'lamanie', 'hashe', 'wycieki', 'mfa', 'phishing', 'rozpoznaj', 'quiz', 'virustotal'];
  SO.current = null;
  function show(id) {
    if (!$('#v-' + id)) id = 'start';
    if (SO.current === id) return;
    SO.current = id;
    $$('section.view').forEach((s) => s.classList.toggle('active', s.id === 'v-' + id));
    $$('#tabs a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    $('#sb-path').textContent = $('#v-' + id).dataset.title;
    window.scrollTo(0, 0);
    (viewFns[id] || []).forEach((fn) => fn());
  }
  SO.go = (id) => { if (location.hash !== '#' + id) location.hash = id; else show(id); };
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));

  /* ---------- reset / bezczynność ---------- */
  let lastAct = Date.now();
  let lastEsc = 0;
  SO.resetAll = function () {
    $$('input[type=text], input[type=search], input[type=url]').forEach((i) => {
      i.value = i.defaultValue;
      i.dispatchEvent(new Event('input'));
    });
    resetFns.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    SO.current = null;
    SO.go('start');
  };
  function idleTick() {
    if (Date.now() - lastAct > CFG.idleSeconds * 1000 && $('#attract').classList.contains('hidden')) {
      SO.resetAll();
      $('#attract').classList.remove('hidden');
    }
  }
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach((ev) =>
    window.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
  $('#attract').addEventListener('click', () => { $('#attract').classList.add('hidden'); lastAct = Date.now(); });

  /* ---------- klawiatura ---------- */
  window.addEventListener('keydown', (e) => {
    if (!$('#attract').classList.contains('hidden')) { $('#attract').classList.add('hidden'); return; }
    if (e.key === 'Escape') {
      if (Date.now() - lastEsc < 600) { SO.resetAll(); SO.toast('Reset – gotowe dla kolejnego gościa'); lastEsc = 0; }
      else { lastEsc = Date.now(); if (document.activeElement) document.activeElement.blur(); }
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) { SO.go(ROUTES[+e.key]); e.preventDefault(); }
    else if (e.key === 'p' || e.key === 'P') SO.go('prowadzacy');
    else if (e.key === 'f' || e.key === 'F') toggleFull();
    else if (e.key === '+' || e.key === '=') scaleFont(0.1);
    else if (e.key === '-') scaleFont(-0.1);
  });

  let scale = 1;
  function scaleFont(d) {
    scale = Math.max(0.7, Math.min(2, Math.round((scale + d) * 10) / 10));
    document.documentElement.style.setProperty('--scale', scale);
  }
  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  }
  $('#btn-font-up').onclick = () => scaleFont(0.1);
  $('#btn-font-down').onclick = () => scaleFont(-0.1);
  $('#btn-full').onclick = toggleFull;
  $('#btn-fx').onclick = () => document.body.classList.toggle('no-fx');

  /* ---------- zegar + stan sieci ---------- */
  function clock() {
    $('#sb-clock').textContent = new Date().toLocaleTimeString('pl-PL');
    const net = $('#sb-net');
    net.textContent = navigator.onLine ? '[ NET: ONLINE ]' : '[ NET: OFFLINE ]';
    net.className = navigator.onLine ? 'good' : 'bad';
  }

  /* ---------- deszcz znaków w tle ---------- */
  function matrix() {
    const c = $('#matrix'), ctx = c.getContext('2d');
    const chars = '01アイウエオカキクケコ#$%&@<>/\\|{}[]ąęółżźćńś0x';
    let cols, drops, fs = 16;
    function size() {
      c.width = innerWidth; c.height = innerHeight;
      cols = Math.ceil(c.width / fs); drops = Array.from({ length: cols }, () => Math.random() * -50);
    }
    size(); addEventListener('resize', size);
    setInterval(() => {
      if (document.body.classList.contains('no-fx') || document.hidden) return;
      ctx.fillStyle = 'rgba(3,11,10,0.12)'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#69f7c7'; ctx.font = fs + 'px monospace';
      for (let i = 0; i < cols; i++) {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, drops[i] * fs);
        if (drops[i] * fs > c.height && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 0.5;
      }
    }, 60);
  }

  /* ---------- efekt pisania na starcie ---------- */
  const TYPED = [
    'Hasło to klucz do poczty, banku i zdjęć – a zbyt proste da się złamać w ułamku sekundy.',
    'Zobacz na żywo, jak komputer zgaduje hasła, i naucz się układać takie, które wytrzymają.',
    'Sprawdź, czy Twój e-mail był w wycieku, i przetestuj się w rozpoznawaniu phishingu.',
    'Kilka minut – i wiesz, co poprawić w swoich kontach.',
  ];
  let typedTimer = null;
  function startTyped() {
    clearTimeout(typedTimer);
    const el = $('#typed');
    let li = 0, ci = 0;
    (function step() {
      if (SO.current !== 'start') return;
      const line = TYPED[li];
      el.textContent = line.slice(0, ci);
      if (ci < line.length) { ci++; typedTimer = setTimeout(step, 28); }
      else { typedTimer = setTimeout(() => { li = (li + 1) % TYPED.length; ci = 0; step(); }, 2600); }
    })();
  }
  SO.onView('start', startTyped);

  /* ---------- checklista prowadzącego ---------- */
  const CHECK = [
    'Stół ok. 2 m + plakat / roll-up ustawione',
    '2–3 laptopy podłączone do zasilania (230 V, przedłużacz)',
    'Duży monitor / TV podłączony, strona w pełnym ekranie (F)',
    'Internet działa (HIBP, HSIMP, VirusTotal, quiz) – hotspot w zapasie',
    'Laptop do HIBP: otwarta strona haveibeenpwned.com, pusta historia',
    'Plik testowy EICAR pobrany na laptop pokazowy (antywirus może go zablokować – sprawdź wcześniej!)',
    'Ulotki z kodami QR wydrukowane',
    'Każdy prowadzący zna zasadę: żadnych prawdziwych haseł gości',
  ];
  const CK = 'strefa-checklist';
  function renderChecklist() {
    let state = {};
    try { state = JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { /* brak dostępu */ }
    $('#checklist').innerHTML = CHECK.map((t, i) =>
      `<label class="check"><input type="checkbox" data-i="${i}" ${state[i] ? 'checked' : ''}> <span>${SO.esc(t)}</span></label>`).join('');
    $$('#checklist input').forEach((cb) => cb.addEventListener('change', () => {
      state[cb.dataset.i] = cb.checked;
      try { localStorage.setItem(CK, JSON.stringify(state)); } catch (e) { /* ignoruj */ }
    }));
  }
  $('#check-reset').onclick = () => { try { localStorage.removeItem(CK); } catch (e) { /* */ } renderChecklist(); };

  /* ---------- ulotka do druku ---------- */
  function buildLeaflet() {
    const L = CFG.links;
    const q = (url, cap) => `<div>${SO.qrSVG(url, 3) || ''}${SO.esc(cap)}</div>`;
    const unit = !CFG.unit || /^\[/.test(CFG.unit) ? '' : SO.esc(CFG.unit);
    const logo = `<div class="club"><img src="${SO.esc(CFG.logoPrint || CFG.logo)}" onerror="this.remove()" alt="">${unit}</div>`;
    const leaf = `<div class="leaf">${logo}
      <h1>Strefa odporności</h1>
      <div class="sub">„${SO.esc(CFG.standMotto)}” · ${SO.esc(CFG.eventName)}</div>
      <b>Zrób w domu – choć jedną rzecz:</b>
      <ol>
        <li><b>Zmień najczęściej powtarzane hasło</b> na frazę z 4–6 przypadkowych słów, np. kalosz-tramwaj-mgła-ogórek-zegar.</li>
        <li><b>Każdy serwis = osobne hasło.</b> Wyciek jednego nie może otwierać innych.</li>
        <li><b>Włącz MFA</b> (kod z aplikacji / klucz) – zacznij od poczty e-mail.</li>
        <li><b>Zainstaluj menedżer haseł</b> – pamiętasz jedno hasło główne, resztę on.</li>
        <li><b>Sprawdź, czy Twoje dane wyciekły</b> – haveibeenpwned.com.</li>
        <li><b>Phishing:</b> presja czasu + link + prośba o dane = STOP. Wejdź na stronę sam. SMS przekaż na <b>8080</b>.</li>
      </ol>
      <div class="qrs">${q(L.hibp, 'Czy wyciekło?')}${q(L.twofaDirectory, 'Gdzie włączyć MFA')}${q(L.bitwarden, 'Menedżer haseł')}${q(L.virustotal, 'Sprawdź link')}${q(L.certIncident, 'Zgłoś oszustwo')}</div>
    </div>`;
    $('#ulotka-print').innerHTML = leaf + leaf;
  }
  $('#btn-print').onclick = () => { buildLeaflet(); setTimeout(() => window.print(), 100); };
  $('#btn-reset-now').onclick = () => { SO.resetAll(); SO.toast('Reset wykonany'); };

  /* ---------- start ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    $('#banner-main').innerHTML = SO.bannerHTML('STREFA\nODPORNOŚCI');
    $('#banner-attract').innerHTML = SO.bannerHTML('STREFA\nODPORNOŚCI');
    const al = $('#attract-logo'); al.onerror = () => al.remove(); al.src = CFG.logo;
    setupLogo();
    fillConfig();
    renderChecklist();
    matrix();
    clock(); setInterval(clock, 1000);
    setInterval(idleTick, 2000);
    show(location.hash.slice(1) || 'start');
  });
})(window);
