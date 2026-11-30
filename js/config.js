/* ===================================================================
   KONFIGURACJA STANOWISKA – tu uzupełniacie dane koła.
   Logo: wrzućcie plik do folderu assets/ i wpiszcie jego nazwę niżej
   (PNG/SVG z przezroczystym tłem wygląda najlepiej na czarnym tle).
   =================================================================== */
window.STREFA_CONFIG = {
  clubName: 'Koło Naukowe Cyberbezpieczeństwa C(y|er)berUS',
  unit: '',                         // opcjonalnie, np. 'Wydział …, Uczelnia …' – puste = nie wyświetla się
  logo: 'assets/logo.svg',          // duże logo (ekran startowy) – wersja Emerald SOC
  logoSmall: 'assets/sygnet.svg',   // sygnet w pasku u góry
  logoPrint: 'assets/logo_druk.svg',// logo na ulotkę (ciemne na białym papierze)
  logoAlt: 'Logo koła C(y|er)berUS',
  eventName: 'Śląski Festiwal Nauki',
  standName: 'Strefa odporności',
  standMotto: 'Proste hasło, wielki problem!',
  hostsInfo: '',                    // opcjonalnie, np. '3 osoby' – puste = nie wyświetla się

  // Po tylu sekundach bez dotyku/klawiatury strona czyści wszystkie pola
  // i wraca do ekranu startowego (prywatność kolejnych gości).
  idleSeconds: 180,

  links: {
    hibp: 'https://haveibeenpwned.com/',
    hsimp: 'https://howsecureismypassword.net/',
    virustotal: 'https://www.virustotal.com/',
    eicar: 'https://www.eicar.org/download-anti-malware-testfile/',
    certIncident: 'https://incydent.cert.pl/',
    twofaDirectory: 'https://2fa.directory/',
    bitwarden: 'https://bitwarden.com/',
    keepassxc: 'https://keepassxc.org/',
  },
};
