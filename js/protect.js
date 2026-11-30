/* Wycieki (przykładowy zrzut, Pwned Passwords) oraz MFA (pokaz TOTP). */
(function (root) {
  'use strict';
  const { $ } = SO;
  const subtle = root.crypto && root.crypto.subtle;

  /* ---------- przykładowy wyciek (fikcyjny) ---------- */
  const LEAK = [
    '-- sklep-z-butami-przyklad.pl  dump 2024-03  (rekordów: 1 284 552)',
    'id     | email                    | imie    | telefon     | md5(haslo)                       | ost_zamowienie',
    '-------+--------------------------+---------+-------------+----------------------------------+---------------',
  ];
  const PEOPLE = [
    ['10231', 'anna.kowal@example.com', 'Anna', '600 *** 123', 'kochanie', 'trampki 39'],
    ['10232', 'j.nowak77@example.com', 'Jan', '512 *** 908', 'Nowak1977', 'kalosze 44'],
    ['10233', 'zuzia.w@example.com', 'Zuzanna', '698 *** 441', 'qwerty123', 'sandały 37'],
    ['10234', 'marek.slask@example.com', 'Marek', '733 *** 017', 'Gornik1948', 'buty trekkingowe 43'],
    ['10235', 'ola.pe@example.com', 'Aleksandra', '501 *** 662', 'mgła-kot-rower-zupa-dzwon', 'kozaki 38'],
  ];
  function renderLeak() {
    const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
    const lines = LEAK.concat(PEOPLE.map((p) =>
      `${pad(p[0], 6)} | ${pad(p[1], 24)} | ${pad(p[2], 7)} | ${pad(p[3], 11)} | ${MD5.hex(p[4])} | ${p[5]}`));
    lines.push('...');
    $('#leak-sample').textContent = lines.join('\n');
  }

  /* ---------- Pwned Passwords (k-anonimowość) ---------- */
  async function pwnedCheck() {
    const pw = $('#pp-check-in').value;
    const out = $('#pp-check-out');
    if (!pw) { out.innerHTML = '<span class="err">wpisz przykładowe hasło</span>'; return; }
    if (!subtle) { out.innerHTML = '<span class="err">brak WebCrypto w tej przeglądarce</span>'; return; }
    const h = (await SO.sha1(pw)).toUpperCase();
    const pre = h.slice(0, 5), suf = h.slice(5);
    out.innerHTML = `<span class="info">SHA-1 hasła: <b>${pre}</b>${suf}\nwysyłam tylko: ${pre}  →  api.pwnedpasswords.com/range/${pre}</span>\n`;
    try {
      const r = await fetch('https://api.pwnedpasswords.com/range/' + pre);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const txt = await r.text();
      const lines = txt.split('\n');
      const hit = lines.find((l) => l.startsWith(suf));
      out.innerHTML += `<span class="dim">serwer odesłał ${lines.length} pasujących końcówek – porównujemy je tutaj, lokalnie.</span>\n`;
      if (hit) {
        const n = parseInt(hit.split(':')[1], 10);
        out.innerHTML += `<span class="hit"> ZNALEZIONE w wyciekach: ${SO.fmtNum(n)} ${SO.plural(n, 'raz', 'razy', 'razy')} </span>\n<span class="err">To hasło jest na listach atakujących. Nie używaj go nigdzie.</span>`;
      } else {
        out.innerHTML += `<span class="good">Nie ma go w znanych wyciekach.</span> <span class="dim">To nie znaczy, że jest mocne – sprawdź je w zakładce 2.</span>`;
      }
    } catch (e) {
      out.innerHTML += `<span class="err">Brak połączenia z serwisem (${SO.esc(e.message)}). Sprawdź internet.</span>`;
    }
  }

  /* ---------- TOTP (RFC 6238) ---------- */
  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  function base32(bytes) {
    let bits = 0, val = 0, out = '';
    for (const b of bytes) {
      val = (val << 8) | b; bits += 8;
      while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += B32[(val << (5 - bits)) & 31];
    return out;
  }
  let secret = null, key = null, lastCounter = -1;
  async function newSecret() {
    secret = crypto.getRandomValues(new Uint8Array(20));
    lastCounter = -1;
    if (subtle) key = await subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const b32 = base32(secret);
    $('#totp-secret').textContent = 'wspólny sekret: ' + b32.replace(/(.{4})/g, '$1 ').trim();
    $('#totp-qr-box').classList.add('hidden');
    const url = `otpauth://totp/Strefa%20odpornosci:pokaz?secret=${b32}&issuer=Strefa%20odpornosci&digits=6&period=30`;
    SO.renderQR($('#totp-qr-el'), url, 'otpauth://… (pokaz)');
    tick();
  }
  async function tick() {
    if (!key) { $('#totp-code').textContent = 'brak WebCrypto'; return; }
    const now = Date.now() / 1000;
    const counter = Math.floor(now / 30);
    const left = 30 - (now % 30);
    $('#totp-bar').textContent = SO.bar(left / 30, 30) + ' ' + Math.ceil(left) + ' s';
    if (counter === lastCounter) return;
    lastCounter = counter;
    const msg = new ArrayBuffer(8);
    const dv = new DataView(msg);
    dv.setUint32(0, Math.floor(counter / 0x100000000));
    dv.setUint32(4, counter >>> 0);
    const sig = new Uint8Array(await subtle.sign('HMAC', key, msg));
    const off = sig[19] & 15;
    const code = (((sig[off] & 0x7f) << 24) | (sig[off + 1] << 16) | (sig[off + 2] << 8) | sig[off + 3]) % 1e6;
    const s = String(code).padStart(6, '0');
    $('#totp-code').textContent = s.slice(0, 3) + ' ' + s.slice(3);
  }

  SO.onReset(() => { $('#pp-check-out').innerHTML = ''; newSecret(); });

  document.addEventListener('DOMContentLoaded', () => {
    renderLeak();
    $('#pp-check').onclick = pwnedCheck;
    $('#pp-check-in').addEventListener('keydown', (e) => { if (e.key === 'Enter') pwnedCheck(); });
    $('#totp-new').onclick = newSecret;
    $('#totp-qr').onclick = () => $('#totp-qr-box').classList.toggle('hidden');
    newSecret();
    setInterval(() => { if (SO.current === 'mfa') tick(); }, 500);
  });
})(window);
