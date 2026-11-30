/* Quiz o hasłach i cyberhigienie. */
(function (root) {
  'use strict';
  const { $, $$ } = SO;
  const D = root.STREFA_DATA;
  const PER_ROUND = 8;
  let qs = [], pos = 0, score = 0;

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = SO.randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function start() {
    qs = shuffle(D.QUIZ.slice()).slice(0, PER_ROUND).map((q) => {
      const idx = shuffle(q.a.map((_, i) => i));
      return { q: q.q, a: idx.map((i) => q.a[i]), correct: idx.indexOf(q.correct), why: q.why };
    });
    pos = 0; score = 0;
    render();
  }

  function render() {
    const q = qs[pos];
    $('#quiz-progress').textContent = `pytanie ${pos + 1}/${qs.length} · wynik ${score}`;
    $('#quiz-body').innerHTML =
      `<p class="quiz-q">${SO.esc(q.q)}</p>
       <div class="quiz-a">${q.a.map((a, i) => `<button data-i="${i}" data-l="${'ABCD'[i]})">${SO.esc(a)}</button>`).join('')}</div>
       <div id="quiz-why"></div>`;
    $$('#quiz-body .quiz-a button').forEach((b) => b.onclick = () => pick(+b.dataset.i));
  }

  function pick(i) {
    const q = qs[pos];
    const btns = $$('#quiz-body .quiz-a button');
    btns.forEach((b) => { b.disabled = true; });
    btns[q.correct].classList.add('right');
    const ok = i === q.correct;
    if (!ok) btns[i].classList.add('wrong');
    else score++;
    $('#quiz-progress').textContent = `pytanie ${pos + 1}/${qs.length} · wynik ${score}`;
    const last = pos === qs.length - 1;
    $('#quiz-why').innerHTML =
      `<div class="result-box ${ok ? 'ok' : 'no'}"><h4 class="${ok ? 'good' : 'bad'}">${ok ? '✔ Dobrze!' : '✘ Nie tym razem'}</h4><p>${SO.esc(q.why)}</p></div>
       <div class="row mt"><button class="cyan big" id="quiz-next">${last ? 'wynik ►' : 'następne ►'}</button></div>`;
    $('#quiz-next').onclick = () => { if (last) finish(); else { pos++; render(); } };
    $('#quiz-next').focus();
  }

  function finish() {
    const pct = score / qs.length;
    const rank = pct === 1 ? 'CYBER-ODPORNY 🛡' : pct >= 0.75 ? 'BARDZO DOBRZE' : pct >= 0.5 ? 'NIEŹLE – JESZCZE TROCHĘ' : 'WARTO POWTÓRZYĆ';
    $('#quiz-progress').textContent = 'koniec';
    $('#quiz-body').innerHTML =
      `<p class="dim">Twój wynik</p>
       <p class="big-num" style="font-size:3.5rem; margin:.2rem 0">${score}/${qs.length}</p>
       <pre class="meter v${Math.min(4, Math.floor(pct * 5))}">${SO.bar(pct, 32)}</pre>
       <p class="verdict v${Math.min(4, Math.floor(pct * 5))}">${rank}</p>
       <div class="panel amber"><span class="pt">twoje zadanie domowe</span>
         <p>Wybierz <b>jedną</b> rzecz i zrób ją dziś wieczorem: <b>zmień</b> najczęściej powtarzane hasło na frazę · <b>włącz MFA</b> na poczcie · <b>zainstaluj</b> menedżer haseł.</p></div>
       <div class="row mt"><button class="cyan big" id="quiz-again">jeszcze raz</button><a class="btn" href="#rozpoznaj">rozpoznaj phishing ►</a></div>`;
    $('#quiz-again').onclick = start;
  }

  SO.onReset(start);
  document.addEventListener('DOMContentLoaded', start);
})(window);
