/* Szacowanie siły hasła, generator fraz, „łamanie na czas”. */
(function (root) {
  'use strict';
  const { $, $$ } = SO;
  const D = root.STREFA_DATA;

  const stripPL = (s) => s.replace(/[ąćęłńóśźż]/g, (c) => 'acelnoszz'['ąćęłńóśźż'.indexOf(c)]);
  const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' };

  const COMMON_RANK = new Map();
  D.COMMON.forEach((w, i) => { if (!COMMON_RANK.has(w)) COMMON_RANK.set(w, i); });
  const NAMESET = new Set(D.NAMES.map(stripPL));
  const WORDSET = new Set(D.WORDS.map(stripPL).filter((w) => w.length >= 3));
  const DICT_BITS = Math.log2(30000); // słownik języka, którym dysponuje atakujący
  const SEQS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz', 'qazwsxedc', '1qaz2wsx3edc', 'zaq12wsx'];

  function charsetSize(pw) {
    let n = 0;
    if (/[a-z]/.test(pw)) n += 26;
    if (/[A-Z]/.test(pw)) n += 26;
    if (/[0-9]/.test(pw)) n += 10;
    if (/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(pw)) n += 18;
    if (/[^a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(pw)) n += 33;
    return Math.max(n, 10);
  }

  function caseBits(seg) {
    if (seg === seg.toLowerCase()) return 0;
    if (seg === seg.toUpperCase()) return 1;
    if (seg[0] === seg[0].toUpperCase() && seg.slice(1) === seg.slice(1).toLowerCase()) return 1;
    return 1 + (seg.match(/[A-ZĄĆĘŁŃÓŚŹŻ]/g) || []).length;
  }

  function isSeq(s) {
    if (s.length < 3) return false;
    const r = s.split('').reverse().join('');
    return SEQS.some((q) => q.includes(s) || q.includes(r));
  }

  // Zwraca listę możliwych dopasowań wzorca dla fragmentu pw[j..i)
  // plain = małe litery bez polskich znaków, norm = dodatkowo odwrócone zamiany leet (0→o, @→a…)
  function lookup(set, plain, norm, leetCount) {
    if (set.has(plain)) return { key: plain, extra: 0 };
    if (norm !== plain && set.has(norm)) return { key: norm, extra: leetCount };
    return null;
  }
  function patternCost(orig, lower, plain, norm) {
    const len = orig.length;
    const opts = [];
    const leetCount = [...lower].filter((c, k) => c !== norm[k] && LEET[c]).length;
    const cb = caseBits(orig);
    if (len >= 3) {
      let m = lookup(COMMON_RANK, plain, norm, leetCount);
      if (m) opts.push({ kind: 'common', bits: Math.log2(COMMON_RANK.get(m.key) + 1) + cb + m.extra, label: 'popularne hasło' });
      m = lookup(NAMESET, plain, norm, leetCount);
      if (m) opts.push({ kind: 'name', bits: Math.log2(5000) + cb + m.extra, label: 'imię' });
      m = lookup(WORDSET, plain, norm, leetCount);
      if (m) opts.push({ kind: 'word', bits: DICT_BITS + cb + m.extra, label: 'słowo ze słownika' });
    }
    if (len >= 3 && isSeq(lower)) opts.push({ kind: 'seq', bits: Math.log2(200), label: 'sekwencja klawiszy' });
    if (len >= 3 && /^(.)\1+$/.test(orig)) opts.push({ kind: 'repeat', bits: Math.log2(95 * len), label: 'powtórzenie' });
    if (/^\d+$/.test(orig)) {
      if (len === 4 && /^(19|20)\d\d$/.test(orig)) opts.push({ kind: 'year', bits: Math.log2(150), label: 'rok' });
      else if (len === 2) opts.push({ kind: 'year', bits: Math.log2(100), label: 'rok / liczba' });
      if ((len === 4 || len === 6 || len === 8) && /^(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])/.test(orig)) opts.push({ kind: 'date', bits: Math.log2(366 * (len === 4 ? 1 : 100)), label: 'data' });
      if (len >= 2) opts.push({ kind: 'digits', bits: len * Math.log2(10), label: 'cyfry' });
    }
    return opts;
  }

  SO.estimate = function (pw) {
    if (!pw) return null;
    const n = pw.length;
    const C = charsetSize(pw);
    const cb = Math.log2(C);
    const lower = pw.toLowerCase();
    const norm = stripPL([...lower].map((c) => LEET[c] || c).join(''));
    const lowerPL = stripPL(lower);
    // programowanie dynamiczne: najtańszy (dla atakującego) podział hasła
    const best = new Array(n + 1).fill(Infinity);
    const back = new Array(n + 1);
    best[0] = 0;
    for (let i = 1; i <= n; i++) {
      // pojedynczy znak – brute-force
      if (best[i - 1] + cb < best[i]) { best[i] = best[i - 1] + cb; back[i] = { j: i - 1, kind: 'brute', bits: cb, label: 'losowe znaki' }; }
      for (let j = Math.max(0, i - 24); j < i - 1; j++) {
        const o = pw.slice(j, i);
        for (const opt of patternCost(o, lower.slice(j, i), lowerPL.slice(j, i), norm.slice(j, i))) {
          const cost = best[j] + opt.bits + 1; // +1 bit: atakujący musi zgadnąć układ
          if (cost < best[i]) { best[i] = cost; back[i] = { j, ...opt }; }
        }
      }
    }
    let bits = best[n];
    let segs = [];
    let i = n;
    while (i > 0) { const b = back[i]; segs.unshift({ text: pw.slice(b.j, i), kind: b.kind, label: b.label, bits: b.bits }); i = b.j; }
    // całe hasło na liście popularnych?
    if (COMMON_RANK.has(lower) || COMMON_RANK.has(lowerPL)) {
      const r = COMMON_RANK.has(lower) ? COMMON_RANK.get(lower) : COMMON_RANK.get(lowerPL);
      const b = Math.log2(r + 1) + caseBits(pw);
      if (b < bits) { bits = b; segs = [{ text: pw, kind: 'common', label: `popularne hasło (#${r + 1} na liście)`, bits: b }]; }
    }
    const bruteBits = n * cb;
    if (bruteBits < bits) { bits = bruteBits; segs = [{ text: pw, kind: 'brute', label: 'losowe znaki', bits: bruteBits }]; }
    // scal sąsiednie losowe znaki
    const merged = [];
    for (const s of segs) {
      const last = merged[merged.length - 1];
      if (last && last.kind === 'brute' && s.kind === 'brute') { last.text += s.text; last.bits += s.bits; }
      else merged.push({ ...s });
    }
    bits = Math.max(bits, 1);
    const guesses = Math.pow(2, bits);
    const level = bits < 28 ? 0 : bits < 40 ? 1 : bits < 55 ? 2 : bits < 70 ? 3 : 4;
    return { bits, guesses, level, segs: merged, charset: C, length: n };
  };

  SO.LEVELS = ['BARDZO SŁABE', 'SŁABE', 'ŚREDNIE', 'MOCNE', 'BARDZO MOCNE'];
  // prędkości dla jednej mocnej karty graficznej (orientacyjnie, hashcat)
  SO.SPEEDS = [
    { id: 'online', label: 'zgadywanie na stronie logowania', rate: 10, perGpu: false },
    { id: 'md5', label: 'wyciek bazy · MD5', rate: 1.6e11, perGpu: true },
    { id: 'sha1', label: 'wyciek bazy · SHA-1', rate: 5e10, perGpu: true },
    { id: 'bcrypt', label: 'wyciek bazy · bcrypt (koszt 12)', rate: 1.5e3, perGpu: true },
  ];
  SO.crackTime = (est, rate) => (est.guesses / 2) / rate;

  /* ================= ZAKŁADKA: HASŁO CZY FRAZA ================= */
  const COMPARE = ['haslo123', 'Kasia1995!', 'P@ssw0rd!', 'Gornik1948!', 'xK9#qL2!', 'żyrafa-kalosz-tramwaj-mgła', 'pingwin.kakao.tuba.wiatrak.żubr'];
  function renderCompare() {
    const md5 = SO.SPEEDS[1].rate;
    $('#compare-table tbody').innerHTML = COMPARE.map((p) => {
      const e = SO.estimate(p);
      return `<tr><td style="color:var(--fg)">${SO.esc(p)}</td><td>${p.length}</td><td class="v${e.level}">${SO.LEVELS[e.level]}</td><td class="v${e.level}">${SO.fmtDuration(SO.crackTime(e, md5))}</td></tr>`;
    }).join('');
  }

  function genPassphrase() {
    const n = +$('#pp-count').value;
    const sep = $('#pp-sep').value;
    const ascii = $('#pp-ascii').checked;
    const words = [];
    for (let i = 0; i < n; i++) words.push(D.WORDS[SO.randInt(D.WORDS.length)]);
    let p = words.join(sep);
    if (ascii) p = stripPL(p);
    $('#pp-out').textContent = p;
    const bits = n * Math.log2(D.WORDS.length);
    const g = Math.pow(2, bits) / 2;
    $('#pp-info').innerHTML =
      `Lista ma ${D.WORDS.length} słów → ${n} ${SO.plural(n, 'słowo', 'słowa', 'słów')} = ${D.WORDS.length}<sup>${n}</sup> ≈ ${SO.fmtNum(Math.pow(D.WORDS.length, n))} kombinacji (${bits.toFixed(0)} bitów).<br>` +
      `Nawet jeśli atakujący zna naszą listę: MD5 · 1 GPU <b>${SO.fmtDuration(g / SO.SPEEDS[1].rate)}</b>, bcrypt · 1 GPU <b>${SO.fmtDuration(g / SO.SPEEDS[3].rate)}</b>.`;
  }

  /* ================= ZAKŁADKA: ŁAMANIE NA CZAS ================= */
  const EXAMPLES = ['123456', 'zaq12wsx', 'Kasia1995', 'P@ssw0rd!', 'Słoneczko2024!', 'Gornik1948', 'xK9#qL2!', 'kalosz-tramwaj-ogórek-mgła'];
  function renderExamples() {
    $('#pw-examples').innerHTML = '<span class="dim">przykłady:</span>' +
      EXAMPLES.map((e) => `<button class="chip" data-ex="${SO.esc(e)}">${SO.esc(e)}</button>`).join('') +
      '<button class="chip" data-ex="__rand">🎲 losowe 16 znaków</button>';
    $$('#pw-examples [data-ex]').forEach((b) => b.onclick = () => {
      let v = b.dataset.ex;
      if (v === '__rand') {
        const cs = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?';
        v = Array.from({ length: 16 }, () => cs[SO.randInt(cs.length)]).join('');
      }
      $('#pw-in').value = v; updatePw();
    });
  }

  function updatePw() {
    const pw = $('#pw-in').value;
    const e = SO.estimate(pw);
    stopAttack();
    if (!e) {
      $('#pw-verdict').textContent = '—'; $('#pw-verdict').className = 'verdict';
      $('#pw-meter').textContent = SO.bar(0, 30); $('#pw-bits').textContent = '';
      $('#pw-segs').innerHTML = '<span class="dim">wpisz hasło powyżej…</span>'; $('#pw-advice').textContent = '';
      $('#pw-times tbody').innerHTML = SO.SPEEDS.map((s) => `<tr><td>${s.label}</td><td class="dim">–</td></tr>`).join('');
      $('#pw-term').innerHTML = '';
      return;
    }
    $('#pw-verdict').textContent = SO.LEVELS[e.level];
    $('#pw-verdict').className = 'verdict v' + e.level;
    $('#pw-meter').textContent = SO.bar(Math.min(1, e.bits / 90), 30);
    $('#pw-meter').className = 'meter v' + e.level;
    $('#pw-bits').textContent = `długość: ${e.length} · zestaw znaków: ${e.charset} · ok. ${SO.fmtNum(e.guesses)} prób (${e.bits.toFixed(0)} bitów)`;
    $('#pw-segs').innerHTML = e.segs.map((s) =>
      `<span class="seg ${s.kind}"><span class="sv">${SO.esc(s.text)}</span><span class="sl">${SO.esc(s.label)}</span></span>`).join('');
    $('#pw-advice').innerHTML = advice(e, pw);
    renderTimes(e);
  }

  function renderTimes(e) {
    const g = +$('#pw-gpus').value;
    $('#pw-times tbody').innerHTML = SO.SPEEDS.map((s) => {
      const t = SO.crackTime(e, s.rate * (s.perGpu ? g : 1));
      const cls = t < 3600 ? 'bad' : t < 86400 * 365 ? 'warn' : 'good';
      return `<tr><td>${s.label}</td><td class="${cls}"><b class="${cls}">${SO.fmtDuration(t)}</b></td></tr>`;
    }).join('');
  }

  function advice(e, pw) {
    const kinds = new Set(e.segs.map((s) => s.kind));
    const tips = [];
    if (kinds.has('common')) tips.push('To hasło jest na listach najpopularniejszych haseł – pada w pierwszych sekundach.');
    if (kinds.has('name') || kinds.has('word')) tips.push('Słowa i imiona są w słownikach atakujących. Pomagają dopiero wtedy, gdy jest ich kilka i są przypadkowe.');
    if (kinds.has('year') || kinds.has('date')) tips.push('Rok lub data na końcu to najczęstsza „przeróbka” – atakujący sprawdza ją od razu.');
    if (/[@$!0-9]/.test(pw) && e.level < 3 && (kinds.has('word') || kinds.has('common') || kinds.has('name'))) tips.push('Zamiany liter na cyfry i symbole niewiele dają.');
    if (pw.length < 12) tips.push('Za krótkie: celuj w co najmniej 12–15 znaków.');
    if (e.level >= 3 && !tips.length) tips.push('Dobrze! Pamiętaj tylko: osobne hasło do każdego serwisu + MFA.');
    return tips.map((t) => '› ' + SO.esc(t)).join('<br>');
  }

  /* --- symulacja ataku (wizualizacja) --- */
  let atkTimer = null;
  function stopAttack() { if (atkTimer) { clearInterval(atkTimer); atkTimer = null; } $('#pw-attack').disabled = false; }
  function attack() {
    const pw = $('#pw-in').value;
    const e = SO.estimate(pw);
    const term = $('#pw-term');
    if (!e) { term.innerHTML = '<span class="err">brak celu – wpisz przykładowe hasło</span>'; return; }
    stopAttack();
    $('#pw-attack').disabled = true;
    const lines = [];
    const push = (html) => { lines.push(html); if (lines.length > 14) lines.shift(); term.innerHTML = lines.join('\n'); };
    const rate = SO.SPEEDS[1].rate * +$('#pw-gpus').value;
    const total = e.guesses / 2;
    const dict = D.COMMON.concat(D.NAMES, D.WORDS.slice(0, 200));
    const dictHit = e.segs.length === 1 && e.segs[0].kind === 'common';
    push(`<span class="info">$ hashcat -m 0 -a 0 wyciek.txt slownik.txt   # MD5, ${SO.fmtNum(rate)} prób/s</span>`);
    let step = 0;
    const phases = [
      { name: 'słownik popularnych haseł', n: 40 },
      { name: 'słowa + imiona + przeróbki (Kasia → K@sia1995!)', n: 40 },
      { name: 'brute-force: wszystkie kombinacje', n: 60 },
    ];
    const t = SO.crackTime(e, rate);
    let phase = 0, inPhase = 0;
    push(`<span class="info">[*] faza 1: ${phases[0].name}</span>`);
    atkTimer = setInterval(() => {
      step++; inPhase++;
      const guessed = Math.min(1, step / 120) * total;
      let cand;
      if (phase === 0) cand = dict[(step * 7) % D.COMMON.length];
      else if (phase === 1) { const w = dict[(step * 13) % dict.length]; cand = (step % 2 ? w[0].toUpperCase() + w.slice(1) : w) + (step % 3 ? 1950 + (step * 17) % 76 : '!'); }
      else { const cs = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$'; cand = Array.from({ length: pw.length }, () => cs[Math.floor(Math.random() * cs.length)]).join(''); }
      // trafienie?
      const doneByTime = (phase === 0 && dictHit && inPhase > 6) ||
        (phase === 1 && !dictHit && e.segs.some((s) => s.kind !== 'brute') && e.level <= 2 && inPhase > 10) ||
        (phase === 2 && t < 5 && inPhase > 12);
      if (doneByTime) {
        push(`<span class="hit"> ${SO.esc(pw)} </span> <span class="info">← ZNALEZIONE! (${phases[phase].name})</span>`);
        push(`<span class="info">[+] szacowany czas na prawdziwym sprzęcie: ${SO.fmtDuration(t)}</span>`);
        stopAttack(); return;
      }
      push(`<span class="miss">${SO.esc(cand)}</span>`);
      if (inPhase >= phases[phase].n) {
        phase++; inPhase = 0;
        if (phase >= phases.length) {
          push(`<span class="info">[!] w czasie pokazu nie trafiliśmy. Na karcie graficznej: ${SO.fmtDuration(t)}</span>`);
          push(`<span class="info">    postęp: ${SO.bar(Math.min(1, 60 / Math.max(t, 1)), 20)} ${t > 1e9 ? '≈ 0%' : ''}</span>`);
          stopAttack(); return;
        }
        push(`<span class="info">[*] faza ${phase + 1}: ${phases[phase].name}</span>`);
      }
      void guessed;
    }, 70);
  }

  SO.onReset(() => { stopAttack(); $('#pp-out').textContent = '…'; genPassphrase(); });

  document.addEventListener('DOMContentLoaded', () => {
    renderCompare();
    renderExamples();
    $('#pw-in').addEventListener('input', updatePw);
    $('#pw-gpus').addEventListener('change', () => { const e = SO.estimate($('#pw-in').value); if (e) renderTimes(e); });
    $('#pw-attack').onclick = attack;
    $('#pp-gen').onclick = genPassphrase;
    ['#pp-count', '#pp-sep', '#pp-ascii'].forEach((s) => $(s).addEventListener('change', genPassphrase));
    genPassphrase();
    updatePw();
  });
})(window);
