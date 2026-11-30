# Strefa odporności – „Proste hasło, wielki problem!”

Strona na stanowisko na Śląskim Festiwalu Nauki. Terminal / ASCII, działa w przeglądarce na laptopie przy stanowisku i na dużym ekranie.

## Uruchomienie

- **Najprościej:** dwuklik `start.bat` – uruchamia lokalny serwer (Python) i otwiera stronę `http://127.0.0.1:8765/`.
- Bez Pythona: otwórz `index.html` w Chrome/Edge/Firefox. Wszystko powinno działać tak samo.
- Internet jest potrzebny tylko do: kodów QR (biblioteka z CDN), sprawdzania haseł w Pwned Passwords i linków do zewnętrznych serwisów. Bez sieci zamiast kodów QR pojawią się adresy.

## Do uzupełnienia przez koło

1. **Logo** (już wgrane, kolorystyka 03_EMERALD_SOC, napis C(y|er)berUS):
   - `assets/logo.svg` – duże logo na ekranie startowym i ekranie powitalnym,
   - `assets/sygnet.svg` – sygnet w pasku u góry i ikona karty,
   - `assets/logo_druk.svg` – poziome logo z ciemnym napisem (07_MONO_LIGHT) na ulotki.
   Chcesz napis „CerberUS” albo inną kolorystykę? Podmień pliki na odpowiedniki z paczki logo (te same nazwy w `assets/`). Kolory strony są w `css/style.css` (`--green`, `--emerald`, `--green-faint`).
2. **Dane koła:** w `js/config.js` → `unit` (uczelnia/wydział) i `hostsInfo` (obsada stanowiska).
3. Opcjonalnie: `idleSeconds` – po ilu sekundach bezczynności strona czyści pola i wraca do startu.

## Zakładki (klawisze 0–9, P)

| # | zakładka | co jest w środku |
|---|---|---|
| 0 | start | baner, „zadanie domowe”, skróty do modułów |
| 1 | hasło czy fraza? | porównanie haseł, zalecenia, generator fraz (losowanie kryptograficzne) |
| 2 | łamanie na czas | szacowanie czasu złamania (online / MD5 / SHA-1 / bcrypt, 1–1000 GPU), „jak atakujący widzi hasło”, symulacja ataku, link + QR do HowSecureIsMyPassword |
| 3 | hasła w bazach | MD5/SHA-1/SHA-256/PBKDF2+sól na żywo, **prawdziwy** atak słownikowy na fikcyjną bazę (MD5 vs PBKDF2 600k), brute-force MD5 krótkich haseł |
| 4 | wycieki | Have I Been Pwned (gość sam, QR), co zrobić po wycieku, przykładowy zrzut bazy, Pwned Passwords z k-anonimowością |
| 5 | MFA i menedżer | rodzaje MFA, działający pokaz TOTP (kod co 30 s + QR do aplikacji), menedżer haseł – 3 kroki |
| 6 | phishing | 5 slajdów (strzałki ← →), prześwietlanie linków |
| 7 | rozpoznaj phishing | gra: 9 wiadomości (e-mail/SMS/czat), podgląd linku po najechaniu, podświetlenie sygnałów |
| 8 | quiz | 8 losowych pytań z 12, komentarz do każdej odpowiedzi |
| 9 | virustotal | jak sprawdzić link bez klikania, pokaz z plikiem EICAR, gdzie zgłaszać (8080, incydent.cert.pl) |
| P | prowadzący | cel, scenariusz 5–10 min, zasady prywatności, checklista przed otwarciem, skróty, **druk ulotek z kodami QR** |

Inne skróty: `F` pełny ekran, `+`/`-` powiększenie (duży monitor), `Esc Esc` natychmiastowy reset dla kolejnego gościa.

## Prywatność

- Strona niczego nie zapisuje ani nie wysyła (wyjątek: przycisk „sprawdź” w Pwned Passwords wysyła 5 pierwszych znaków skrótu SHA-1, nigdy hasło).
- Jedyne, co trafia do `localStorage`, to stan checklisty prowadzącego.
- Wszystkie firmy i osoby w przykładach phishingu i wycieku są fikcyjne (domeny `example.com` itp.).

## Struktura

```
index.html        – wszystkie zakładki
css/style.css     – styl terminal/ASCII + styl druku ulotki
js/config.js      – DANE KOŁA, logo, linki
js/data.js        – słowniki, pytania quizu, wiadomości phishingowe, slajdy
js/md5.js         – MD5 do pokazów
js/core.js        – nawigacja, baner ASCII, QR, reset po bezczynności, ulotka
js/passwords.js   – szacowanie siły hasła, generator fraz, łamanie na czas
js/hashes.js      – hashe, atak na bazę, brute-force
js/protect.js     – wycieki, Pwned Passwords, TOTP
js/phishing.js    – slajdy, analizator linków, gra
js/quiz.js        – quiz
```
