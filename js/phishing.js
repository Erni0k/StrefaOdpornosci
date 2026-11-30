/* Phishing: slajdy, prześwietlanie linków, gra „Rozpoznaj phishing”. */
(function (root) {
  'use strict';
  const { $, $$ } = SO;
  const D = root.STREFA_DATA;

  /* ---------- slajdy ---------- */
  let si = 0;
  function renderSlide() {
    const s = D.SLIDES[si];
    $('#slide').innerHTML = `<h3>${s.title}</h3>${s.body}`;
    $('#slide-num').textContent = `slajd ${si + 1}/${D.SLIDES.length}`;
    $('#slide-prev').disabled = si === 0;
    $('#slide-next').disabled = si === D.SLIDES.length - 1;
  }
  const slideMove = (d) => { si = Math.max(0, Math.min(D.SLIDES.length - 1, si + d)); renderSlide(); };

  /* ---------- analizator linków ---------- */
  const SECOND_LEVEL = ['com.pl', 'net.pl', 'org.pl', 'edu.pl', 'gov.pl', 'info.pl', 'waw.pl', 'katowice.pl', 'gliwice.pl', 'slask.pl', 'co.uk', 'org.uk', 'ac.uk', 'com.au', 'co.jp', 'com.br'];
  const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'ow.ly', 'rebrand.ly', 'shorturl.at', 'tiny.cc', 'rb.gy'];
  const SUS_TLD = ['top', 'xyz', 'zip', 'click', 'link', 'icu', 'buzz', 'rest', 'monster', 'cfd', 'sbs', 'live', 'online', 'site', 'co'];
  const BRAND_WORDS = ['bank', 'login', 'logowanie', 'secure', 'bezpiecz', 'konto', 'paczk', 'kurier', 'poczta', 'platnos', 'doplat', 'verify', 'weryfik', 'blik', 'allegro', 'olx', 'inpost', 'facebook', 'apple', 'microsoft', 'google', 'mbank', 'pko', 'ing', 'santander', 'gov', 'mobywatel', 'podatk', 'zwrot'];
  const EXAMPLES = [
    'https://bank-pomyslny.pl.logowanie-bezpieczne.com/start',
    'http://bankpomys1ny-alert.com/login.php',
    'https://paczkaxpress-doplata.top/pl/pay',
    'https://kurier24.pl/s/62034415',
    'https://bit.ly/3xYz9Qa',
    'https://www.google.com@konto-weryfikacja.xyz/',
    'https://xn--bnk-pomyslny-vob.pl/',
  ];

  function analyze(raw) {
    raw = raw.trim();
    if (!raw) return '';
    let u;
    try { u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : 'https://' + raw); } catch (e) { return '<p class="err">To nie wygląda na poprawny adres.</p>'; }
    const host = u.hostname.toLowerCase();
    const flags = [];
    const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
    let reg = host, sub = '';
    if (!isIP) {
      const parts = host.split('.');
      const last2 = parts.slice(-2).join('.');
      const n = SECOND_LEVEL.includes(last2) ? 3 : 2;
      reg = parts.slice(-n).join('.');
      sub = parts.slice(0, -n).join('.');
    }
    const tld = host.split('.').pop();
    if (raw.includes('@') && /^[a-z]+:\/\/[^/]*@/i.test(raw)) flags.push(['bad', `Znak „@” w adresie: wszystko przed nim (${SO.esc(u.username)}…) jest ignorowane – naprawdę idziesz do <b>${SO.esc(host)}</b>.`]);
    if (u.protocol === 'http:') flags.push(['warn', 'Brak HTTPS – połączenie nieszyfrowane. Żadna prawdziwa strona logowania tak nie działa.']);
    if (isIP) flags.push(['bad', 'Zamiast nazwy jest adres IP – typowe dla stron „na chwilę”.']);
    if (host.includes('xn--')) flags.push(['bad', 'Punycode (xn--): w adresie są znaki udające zwykłe litery (np. cyrylickie „а” zamiast „a”).']);
    if (SHORTENERS.includes(host)) flags.push(['warn', 'Skracacz linków – nie widać, dokąd naprawdę prowadzi. Sprawdź go w VirusTotal.']);
    if (SUS_TLD.includes(tld)) flags.push(['warn', `Końcówka „.${SO.esc(tld)}” – tania i często używana przez oszustów (nie zawsze, ale uważaj).`]);
    if (/\d/.test(reg.replace(/\.[a-z]+$/, '')) && /[a-z]/.test(reg)) flags.push(['warn', 'Cyfry w nazwie domeny – sprawdź, czy nie udają liter (1 ↔ l, 0 ↔ o).']);
    const subBrand = BRAND_WORDS.find((w) => sub.includes(w));
    if (sub && (subBrand || /\.(pl|com)$/.test(sub) || sub.split('.').length >= 2)) flags.push(['bad', `Nazwa „${SO.esc(sub)}” to tylko <b>subdomena</b> – właściciel domeny ${SO.esc(reg)} może ją nazwać dowolnie, także jak bank.`]);
    const regBrand = BRAND_WORDS.find((w) => reg.includes(w));
    if (regBrand && /-/.test(reg)) flags.push(['warn', `Domena łączy „zaufane” słowo (${SO.esc(regBrand)}) z dopiskiem przez myślnik – częsta sztuczka.`]);
    if (raw.length > 90) flags.push(['warn', 'Bardzo długi adres – łatwo ukryć w nim prawdziwą domenę.']);
    const sus = flags.some((f) => f[0] === 'bad') || flags.filter((f) => f[0] === 'warn').length >= 2;

    const line = `<span class="proto">${SO.esc(u.protocol)}//</span>${sub ? `<span class="sub">${SO.esc(sub)}.</span>` : ''}<span class="reg ${sus ? 'sus' : ''}">${SO.esc(reg)}</span><span class="path">${SO.esc(u.pathname + u.search)}</span>`;
    let html = `<div class="url-break">${line}</div>`;
    html += `<p>Prawdziwy właściciel (domena): <b class="${sus ? 'bad' : 'good'}" style="font-size:1.2rem">${SO.esc(reg)}</b></p>`;
    if (flags.length) html += '<ul class="term-list">' + flags.map(([c, t]) => `<li class="${c}">${t}</li>`).join('') + '</ul>';
    else html += '<p class="good">Nie widać typowych sztuczek. Upewnij się jeszcze, że to dokładnie domena firmy, której się spodziewasz.</p>';
    html += '<p class="dim" style="font-size:.85rem">To prosta analiza wzorców – nie zastępuje VirusTotal ani zdrowego rozsądku.</p>';
    return html;
  }

  /* ---------- gra ---------- */
  let order = [], pos = 0, score = 0, answered = false;
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = SO.randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function startGame() {
    order = shuffle(D.PHISH.map((_, i) => i)); pos = 0; score = 0;
    $('#ph-restart').classList.add('hidden');
    renderMsg();
  }
  function renderMsg() {
    answered = false;
    const m = D.PHISH[order[pos]];
    let head = '';
    if (m.type === 'email') head = `<div class="mh"><span class="lbl">Od:</span> <b>${SO.esc(m.from)}</b> <span class="dim">&lt;${SO.esc(m.fromAddr)}&gt;</span><br><span class="lbl">Temat:</span> ${SO.esc(m.subject)}</div>`;
    else if (m.type === 'sms') head = `<div class="mh"><span class="lbl">SMS od:</span> <b>${SO.esc(m.from)}</b></div>`;
    else head = `<div class="mh"><span class="lbl">Czat:</span> <b>${SO.esc(m.from)}</b></div>`;
    $('#ph-msg').innerHTML = `<div class="msg ${m.type}">${head}<div class="mb">${m.body}</div></div>`;
    $('#ph-result').innerHTML = '<div class="panel"><span class="pt">wskazówki</span><ul class="term-list"><li>Kto naprawdę wysyła? (adres, numer)</li><li>Dokąd prowadzi link? (najedź / przytrzymaj)</li><li>Czy jest presja czasu?</li><li>O co Cię proszą? (dane, kod, płatność)</li></ul></div>';
    $('#ph-progress').textContent = `wiadomość ${pos + 1}/${order.length}`;
    $('#ph-score').textContent = `wynik: ${score}`;
    $('#ph-next').classList.add('hidden');
    $('#ph-yes').disabled = false; $('#ph-no').disabled = false;
    $('#ph-hover').innerHTML = 'najedź na link…';
    $$('#ph-msg .fake-link').forEach((a) => {
      const show = () => { $('#ph-hover').innerHTML = 'link prowadzi do: <b>' + SO.esc(a.dataset.href) + '</b>'; };
      a.addEventListener('mouseenter', show);
      a.addEventListener('click', (e) => { e.preventDefault(); show(); });
    });
  }
  function answer(saysPhish) {
    if (answered) return;
    answered = true;
    const m = D.PHISH[order[pos]];
    const ok = saysPhish === m.phishing;
    if (ok) score++;
    const msgEl = $('#ph-msg .msg');
    msgEl.classList.add('revealed');
    if (!m.phishing) msgEl.classList.add('legit');
    $('#ph-yes').disabled = true; $('#ph-no').disabled = true;
    $('#ph-score').textContent = `wynik: ${score}`;
    const head = ok ? '✔ DOBRZE!' : '✘ NIESTETY…';
    const what = m.phishing ? '<b class="bad">To był PHISHING.</b>' : '<b class="good">To była PRAWDZIWA wiadomość.</b>';
    $('#ph-result').innerHTML = `<div class="result-box ${ok ? 'ok' : 'no'}"><h4 class="${ok ? 'good' : 'bad'}">${head}</h4><p>${what}</p><ol class="term-list">${m.flags.map((f) => `<li>${SO.esc(f)}</li>`).join('')}</ol></div>`;
    if (pos < order.length - 1) $('#ph-next').classList.remove('hidden');
    else {
      const pct = score / order.length;
      const rank = pct === 1 ? 'MISTRZ CYBERHIGIENY 🛡' : pct >= 0.7 ? 'CZUJNY UŻYTKOWNIK' : pct >= 0.4 ? 'DOBRY POCZĄTEK' : 'POTRZEBNY TRENING';
      $('#ph-result').innerHTML += `<div class="panel amber"><span class="pt">koniec gry</span><p class="big-num">${score}/${order.length}</p><p><b>${rank}</b></p><p class="dim">Zapamiętaj: presja czasu + link + prośba o dane = STOP. Wejdź na stronę samodzielnie.</p></div>`;
      $('#ph-restart').classList.remove('hidden');
    }
  }

  SO.onReset(() => { si = 0; renderSlide(); $('#url-out').innerHTML = ''; startGame(); });

  document.addEventListener('DOMContentLoaded', () => {
    renderSlide();
    $('#slide-prev').onclick = () => slideMove(-1);
    $('#slide-next').onclick = () => slideMove(1);
    window.addEventListener('keydown', (e) => {
      if (SO.current !== 'phishing' || /INPUT|SELECT/.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') slideMove(1);
      if (e.key === 'ArrowLeft') slideMove(-1);
    });
    $('#url-examples').innerHTML = '<span class="dim">przykłady:</span>' + EXAMPLES.map((e) => `<button class="chip" data-u="${SO.esc(e)}">${SO.esc(e.replace(/^https?:\/\//, ''))}</button>`).join('');
    $$('#url-examples [data-u]').forEach((b) => b.onclick = () => { $('#url-in').value = b.dataset.u; $('#url-out').innerHTML = analyze(b.dataset.u); });
    $('#url-in').addEventListener('input', (e) => { $('#url-out').innerHTML = analyze(e.target.value); });
    $('#ph-yes').onclick = () => answer(true);
    $('#ph-no').onclick = () => answer(false);
    $('#ph-next').onclick = () => { pos++; renderMsg(); };
    $('#ph-restart').onclick = startGame;
    startGame();
  });
})(window);
