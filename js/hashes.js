/* Hasła w bazach danych: podgląd hashy, łamanie wyciekłej bazy, brute-force MD5 na żywo. */
(function (root) {
  'use strict';
  const { $ } = SO;
  const D = root.STREFA_DATA;
  const enc = new TextEncoder();
  const subtle = root.crypto && root.crypto.subtle;
  const SLOW_ITER = 600000; // zalecenie OWASP dla PBKDF2-SHA256

  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  async function sha(alg, s) { return subtle ? hex(await subtle.digest(alg, enc.encode(s))) : '(niedostępne w tej przeglądarce)'; }
  async function pbkdf2(pw, saltHex, iter = SLOW_ITER) {
    const key = await subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
    return hex(await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
  }
  SO.sha1 = (s) => sha('SHA-1', s);

  /* ---------- podgląd hashy ---------- */
  let salt = SO.randHex(8);
  let hTimer = null;
  function updateHashes() {
    const v = $('#h-in').value;
    $('#h-md5').textContent = MD5.hex(v);
    sha('SHA-1', v).then((h) => { $('#h-sha1').textContent = h; });
    sha('SHA-256', v).then((h) => { $('#h-sha256').textContent = h; });
    clearTimeout(hTimer);
    hTimer = setTimeout(async () => {
      if (!subtle) { $('#h-slow').textContent = '(WebCrypto niedostępne)'; return; }
      const t0 = performance.now();
      const h = await pbkdf2(v, salt);
      const ms = performance.now() - t0;
      $('#h-slow').innerHTML = `<span class="cyan">pbkdf2_sha256$${SLOW_ITER}$${salt}$</span>${h}`;
      $('#h-slow-info').textContent = `jedno wyliczenie: ${ms.toFixed(0)} ms (MD5: ok. 0,0003 ms) – ${SO.fmtNum(SLOW_ITER)} powtórzeń z solą ${salt}`;
    }, 250);
  }

  /* ---------- fikcyjna wyciekła baza ---------- */
  const USERS = [
    ['babcia_halina', '123456'],
    ['anna.k', 'kochanie'],
    ['kasia.n', 'zaq12wsx'],
    ['student01', 'qwerty123'],
    ['gamer_pro', 'minecraft1'],
    ['tomek88', 'Tomek1988'],
    ['dyrektor', 'Haslo2024!'],
    ['ostrozny_jan', 'koala-ołówek-tramwaj-kubek-wiatr'],
  ];
  let rows = [];       // {login, pw, md5, salt, slow, cracked}
  let mode = null;     // 'md5' | 'slow'
  let running = false;
  let stopFlag = false;

  function buildRows() {
    rows = USERS.map(([login, pw]) => ({ login, pw, md5: MD5.hex(pw), md5w: MD5.fromHex(MD5.hex(pw)), salt: SO.randHex(8), slow: null, cracked: null }));
  }
  async function ensureSlow() {
    if (!subtle) return false;
    for (const r of rows) if (!r.slow) r.slow = await pbkdf2(r.pw, r.salt);
    return true;
  }
  function renderTable() {
    $('#db-table tbody').innerHTML = rows.map((r) => {
      const h = mode === 'slow'
        ? (r.slow ? `<span class="cyan">$${SLOW_ITER}$${r.salt}$</span>${r.slow.slice(0, 24)}…` : 'liczę…')
        : r.md5;
      const pw = r.cracked ? SO.esc(r.cracked) : '<span class="dim">????????</span>';
      return `<tr class="${r.cracked ? 'cracked' : ''}"><td>${SO.esc(r.login)}</td><td class="mono">${h}</td><td class="pw">${pw}</td></tr>`;
    }).join('');
    const c = rows.filter((r) => r.cracked).length;
    $('#db-cracked').textContent = `${c} / ${rows.length}`;
  }

  // Generator kandydatów: od najpopularniejszych do coraz dziwniejszych przeróbek.
  const stripPL = (s) => s.replace(/[ąćęłńóśźż]/g, (c) => 'acelnoszz'['ąćęłńóśźż'.indexOf(c)]);
  function* candidates() {
    const seen = new Set();
    const bases = [];
    for (const w of [...D.COMMON, ...D.NAMES, ...D.WORDS]) {
      for (const v of [w, stripPL(w)]) if (!seen.has(v)) { seen.add(v); bases.push(v); }
    }
    const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
    for (const w of D.COMMON) yield w;
    for (const w of bases) { yield w; yield cap(w); }
    const suf = ['1', '12', '123', '1234', '!', '1!', '01', '2', '7', '69', '00', '11', '13', '22', '99'];
    for (let d = 0; d <= 9; d++) if (!suf.includes(String(d))) suf.push(String(d));
    for (let d = 0; d <= 99; d++) { const s = String(d).padStart(2, '0'); if (!suf.includes(s)) suf.push(s); }
    for (const w of bases) for (const s of suf) { yield w + s; yield cap(w) + s; }
    for (let y = 2026; y >= 1950; y--) for (const w of bases) { yield w + y; yield cap(w) + y; yield cap(w) + y + '!'; }
  }
  let candTotal = null;
  function countCandidates() { if (candTotal === null) { let n = 0; for (const _ of candidates()) n++; candTotal = n; } return candTotal; }

  async function runAttack(m) {
    if (running) return;
    mode = m; running = true; stopFlag = false;
    rows.forEach((r) => { r.cracked = null; });
    $('#db-msg').textContent = '';
    if (m === 'slow') {
      $('#db-msg').textContent = 'Liczę wolne hashe dla bazy…';
      renderTable();
      if (!(await ensureSlow())) { $('#db-msg').textContent = 'Ta przeglądarka nie udostępnia WebCrypto – otwórz stronę w Chrome/Edge/Firefox.'; running = false; return; }
      $('#db-msg').textContent = '';
    }
    renderTable();
    const total = countCandidates();
    const gen = candidates();
    let n = 0;
    const t0 = performance.now();
    const buf = new Uint8Array(64);
    let done = false;
    const left = () => rows.filter((r) => !r.cracked);

    if (m === 'md5') {
      await new Promise((resolve) => {
        (function chunk() {
          if (stopFlag) return resolve();
          const until = performance.now() + 30;
          while (performance.now() < until) {
            for (let k = 0; k < 2000; k++) {
              const it = gen.next();
              if (it.done) { done = true; break; }
              const s = it.value;
              const bytes = enc.encode(s);
              buf.set(bytes);
              const h = MD5.short(buf, bytes.length);
              n++;
              for (const r of rows) {
                if (!r.cracked && r.md5w[0] === h[0] && r.md5w[1] === h[1] && r.md5w[2] === h[2] && r.md5w[3] === h[3]) { r.cracked = s; renderTable(); }
              }
            }
            if (done) break;
          }
          const sec = (performance.now() - t0) / 1000;
          $('#db-count').textContent = SO.fmtNum(n);
          $('#db-speed').textContent = SO.fmtNum(n / Math.max(sec, 0.001)) + '/s';
          if (done || !left().length) return resolve();
          requestAnimationFrame(chunk);
        })();
      });
      const sec = (performance.now() - t0) / 1000;
      const c = rows.filter((r) => r.cracked).length;
      $('#db-msg').innerHTML = stopFlag ? 'Zatrzymano.' :
        `Złamano ${c} z ${rows.length} kont w <b>${sec.toLocaleString('pl-PL', { maximumFractionDigits: 2 })} s</b> na zwykłym laptopie (${SO.fmtNum(n)} kandydatów). Jedna karta graficzna jest ok. ${SO.fmtNum(1.6e11 / (n / Math.max(sec, 0.001)))}× szybsza. Przetrwała tylko długa fraza z przypadkowych słów.`;
    } else {
      // Wolny hash z solą: każde konto osobno.
      const deadline = performance.now() + 20000;
      while (!stopFlag && performance.now() < deadline) {
        const it = gen.next();
        if (it.done) { done = true; break; }
        const s = it.value;
        n++;
        for (const r of left()) {
          if (stopFlag) break;
          if ((await pbkdf2(s, r.salt)) === r.slow) { r.cracked = s; renderTable(); }
        }
        const sec = (performance.now() - t0) / 1000;
        $('#db-count').textContent = SO.fmtNum(n);
        $('#db-speed').textContent = (n / Math.max(sec, 0.001)).toFixed(1).replace('.', ',') + '/s';
        if (!left().length) break;
      }
      const sec = (performance.now() - t0) / 1000;
      const perSec = n / Math.max(sec, 0.001);
      const eta = total / Math.max(perSec, 0.0001);
      const c = rows.filter((r) => r.cracked).length;
      $('#db-msg').innerHTML = `Po ${sec.toFixed(0)} s: ${SO.fmtNum(n)} kandydatów, złamane konta: ${c}. ` +
        `Cały słownik (${SO.fmtNum(total)} kandydatów) zająłby tu ok. <b>${SO.fmtDuration(eta)}</b> – a sól sprawia, że każde kolejne konto to kolejna taka praca. ` +
        (c ? 'Zauważ jednak: najpopularniejsze hasła i tak padły od razu – <b>wolny hash nie uratuje hasła „123456”</b>.' : '');
    }
    running = false;
  }

  /* ---------- brute-force na żywo ---------- */
  const CS = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let bfStop = false, bfRunning = false;
  function bruteForce() {
    const target = $('#bf-in').value.toLowerCase();
    const term = $('#bf-term');
    if (!/^[a-z0-9]{1,5}$/.test(target)) { term.innerHTML = '<span class="err">Podaj 1–5 znaków: małe litery a–z i cyfry 0–9.</span>'; return; }
    if (bfRunning) return;
    bfRunning = true; bfStop = false;
    const th = MD5.hex(target);
    $('#bf-hash').textContent = 'MD5: ' + th;
    const tw = MD5.fromHex(th);
    const total = [1, 2, 3, 4, 5].reduce((a, l) => a + Math.pow(36, l), 0);
    const buf = new Uint8Array(8);
    const idx = new Int8Array(5);
    let len = 1, n = 0;
    const t0 = performance.now();
    for (let i = 0; i < len; i++) buf[i] = CS.charCodeAt(0);
    term.innerHTML = `<span class="info">$ łamanie MD5 ${th}\n  przestrzeń: ${SO.fmtNum(total)} kombinacji (a-z, 0-9, długość 1–5)</span>`;
    let found = null;
    (function chunk() {
      if (bfStop) { bfRunning = false; term.innerHTML += '\n<span class="err">przerwano</span>'; return; }
      const until = performance.now() + 40;
      outer: while (performance.now() < until) {
        for (let k = 0; k < 5000; k++) {
          const h = MD5.short(buf, len);
          n++;
          if (h[0] === tw[0] && h[1] === tw[1] && h[2] === tw[2] && h[3] === tw[3]) { found = String.fromCharCode(...buf.slice(0, len)); break outer; }
          // następna kombinacja
          let p = len - 1;
          while (p >= 0) {
            idx[p]++;
            if (idx[p] < 36) { buf[p] = CS.charCodeAt(idx[p]); break; }
            idx[p] = 0; buf[p] = CS.charCodeAt(0); p--;
          }
          if (p < 0) {
            len++;
            if (len > 5) break outer;
            for (let i = 0; i < len; i++) { idx[i] = 0; buf[i] = CS.charCodeAt(0); }
          }
        }
      }
      const sec = (performance.now() - t0) / 1000;
      const cur = String.fromCharCode(...buf.slice(0, len));
      const speed = n / Math.max(sec, 0.001);
      const lines = term.innerHTML.split('\n').slice(0, 2);
      lines.push(`  próba: <span class="miss">${SO.esc(cur.padEnd(5))}</span>  ${SO.bar(n / total, 24)} ${(n / total * 100).toFixed(1).replace('.', ',')}%`);
      lines.push(`  sprawdzono: ${SO.fmtNum(n)}   prędkość: ${SO.fmtNum(speed)}/s   czas: ${sec.toFixed(1).replace('.', ',')} s`);
      if (found) {
        lines.push(`<span class="hit"> ZNALEZIONE: ${SO.esc(found)} </span> <span class="info">po ${sec.toFixed(2).replace('.', ',')} s.</span>`);
        lines.push(`<span class="info">  Cała ta przestrzeń na karcie graficznej (~160 mld/s): ${SO.fmtDuration(total / 1.6e11)}.\n  Każdy dodatkowy znak = ×36 pracy (a z wielkimi literami i symbolami ×95).</span>`);
        term.innerHTML = lines.join('\n');
        bfRunning = false; return;
      }
      term.innerHTML = lines.join('\n');
      if (len > 5) { bfRunning = false; return; }
      requestAnimationFrame(chunk);
    })();
  }

  function resetDb() {
    stopFlag = true;
    setTimeout(() => {
      mode = null; buildRows(); renderTable();
      $('#db-count').textContent = '0'; $('#db-speed').textContent = '–'; $('#db-msg').textContent = '';
    }, 50);
  }

  SO.onReset(() => { bfStop = true; $('#bf-term').innerHTML = ''; $('#bf-hash').textContent = ''; salt = SO.randHex(8); resetDb(); });

  document.addEventListener('DOMContentLoaded', () => {
    buildRows(); renderTable();
    $('#h-in').addEventListener('input', updateHashes);
    $('#h-resalt').onclick = () => { salt = SO.randHex(8); updateHashes(); };
    $('#db-md5').onclick = () => runAttack('md5');
    $('#db-slow').onclick = () => runAttack('slow');
    $('#db-stop').onclick = () => { stopFlag = true; };
    $('#db-reset').onclick = resetDb;
    $('#bf-go').onclick = bruteForce;
    $('#bf-stop').onclick = () => { bfStop = true; };
    $('#bf-in').addEventListener('keydown', (e) => { if (e.key === 'Enter') bruteForce(); });
    updateHashes();
  });
})(window);
