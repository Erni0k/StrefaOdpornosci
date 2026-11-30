/* Dane: słowniki, quiz, przykłady phishingu. Wszystkie marki i osoby w przykładach są FIKCYJNE. */
(function (root) {
  'use strict';

  // Najpopularniejsze hasła (świat + Polska), w przybliżonej kolejności popularności.
  const COMMON = (
    '123456 123456789 qwerty password 12345 qwerty123 1q2w3e 12345678 111111 1234567890 ' +
    'zaq12wsx polska 123123 000000 1qaz2wsx haslo haslo123 qwerty1 kochanie abc123 iloveyou ' +
    'qazwsx 1234 654321 666666 121212 123321 7777777 zxcvbnm asdfgh qwertyuiop asdfghjkl ' +
    'misiek marcin monika agnieszka mateusz michal karolina kacper bartek maciek szymon ' +
    'kasia natalia dominika kotek piesek slonko sloneczko myszka kochamcie tomek krzysiek ' +
    'lukasz kamil damian adrian patryk polska1 polska123 haslo1 password1 password123 ' +
    'superman batman master admin admin123 welcome letmein starwars minecraft fortnite ' +
    'pokemon dragon monkey football samsung matrix test test123 12341234 a1b2c3 aaaaaa ' +
    'barcelona realmadrid juventus liverpool chelsea arsenal legia wisla lech slask ruch ' +
    'gornik katowice gliwice zabrze bytom chorzow sosnowiec tychy krakow warszawa poznan ' +
    'wroclaw gdansk lodz komputer internet zaq1xsw2 1qazxsw2 q1w2e3r4 qwe123 asd123 zxc123 ' +
    'mamatata mama tata babcia dziadek misio kicia kiciusia skarb skarbie aniolek ' +
    'motylek biedronka pomidor czekolada truskawka malina wiosna lato jesien zima ' +
    'qwerty12 123qwe 1q2w3e4r 1q2w3e4r5t 112233 159753 147258 147258369 987654321 ' +
    'trustno1 sunshine princess shadow michael jordan23 hello hello123 lolek bolek ' +
    'reksio kubus puchatek garfield simba nemo elsa spiderman ironman hulk naruto ' +
    'zaqwsx qaz123 wsx123 polak polska2024 haslo2024 lipiec sierpien styczen'
  ).split(/\s+/).filter(Boolean);

  // Popularne imiona (atakujący zawsze mają je w słownikach).
  const NAMES = (
    'anna maria katarzyna malgorzata agnieszka barbara ewa krystyna elzbieta zofia teresa ' +
    'magdalena joanna aleksandra monika danuta natalia karolina marta beata dorota halina ' +
    'jadwiga julia kasia ola gosia basia zuzia hania lena oliwia maja amelia wiktoria ' +
    'piotr krzysztof andrzej tomasz jan pawel michal marcin stanislaw jakub adam marek ' +
    'lukasz grzegorz mateusz wojciech mariusz dariusz zbigniew jerzy maciej rafal robert ' +
    'kamil dawid bartosz szymon antoni filip kacper igor oskar tomek kuba bartek wojtek ' +
    'janek franek staszek kuba jacek darek arek mirek henryk halina jozef kazimierz'
  ).split(/\s+/).filter(Boolean);

  // Lista słów do generatora fraz (proste, rzeczowe słowa – łatwe do zapamiętania).
  const WORDS_RAW = (
    'agrest akacja akordeon aktor album alejka alpaka ananas anioł antena arbuz armata ' +
    'astronauta atlas autobus awokado babeczka bagaż bajka bakłażan balkon balon bambus banan ' +
    'bandaż baobab barometr baran barka basen baszta bateria bażant beczka bekon berło beton ' +
    'biblioteka bidon bilet biszkopt biurko bizon blender bluza bocian bomba borsuk bransoleta ' +
    'broda brokuł bryza bucik budzik bukiet burak burza butelka bąbel cebula cegła cerata ' +
    'chmura chomik chleb chodnik chrzan ciasto cukierek cyrk cytryna czajnik czapla czapka ' +
    'czereśnia czosnek dach daktyl delfin deska deszcz dmuchawa dynia dywan dzbanek dziobak ' +
    'dzwon dżem dżungla ekran elf emu fasola fajerwerk fala farba fartuch fenek figa filiżanka ' +
    'flaming flet foka fontanna fotel fregata frytka furtka gałąź garnek gazeta gepard gitara ' +
    'globus gofr golf goryl groszek gruszka grzebień grzyb gulasz guzik gwiazda gwizdek hamak ' +
    'harfa helikopter herbata hipopotam hokej hotel hulajnoga hiena igła igloo imbir indyk ' +
    'iskra jabłko jagoda jajko jamnik jarmark jaskinia jaszczurka jeleń jemioła jeż jogurt ' +
    'kabel kaczka kaktus kalafior kalendarz kalosz kamień kangur kanapa kapelusz kapusta ' +
    'karafka karp karuzela kasztan kawa kajak kciuk kefir kiełbasa kino klamka klawisz klej ' +
    'klucz koala kocioł kogut kokos kolano kolejka kometa komin kompas konewka koniczyna ' +
    'kopuła korale korona kosz kostka koszula kot kotlet kółko krab kreda kret krokodyl ' +
    'królik krzesło księżyc kubek kukurydza kula kulig kurtka kwiat lalka lama lampa laser ' +
    'latarnia latawiec lawenda lemur lew lilia limonka lis liść lodówka lody lokomotywa lot ' +
    'lustro łabędź łamigłówka łańcuch łapa łasica łazienka łopata łosoś łódka łóżko łyżka ' +
    'łyżwy magnes majonez makaron malina mandarynka mapa marchewka marmolada maska maskotka ' +
    'masło materac meduza melon metro miód miotła miska młotek mop morela most motyl mrówka ' +
    'mysz nalewka narty nektarynka nietoperz niedźwiedź nożyczki notes obiad obłok obraz ' +
    'ocean ogórek ogień okno okulary oliwka ołówek omlet orzech osioł ośmiornica otwieracz ' +
    'owca pająk palma pancernik panda papuga parasol parowiec pasek pasta patelnia paw ' +
    'pelikan pędzel piasek pianino piekarnik pierniczek pieróg pietruszka pingwin piórnik ' +
    'pióro piramida pizza plaster plecak pluszak pocztówka poduszka pomarańcza pomidor ' +
    'pompka portfel poziomka prysznic przecinek pszczoła ptak pudełko puma pustynia ' +
    'rabarbar radio rakieta rower rogal rondel rosół rzeka rzodkiewka sałata sandał sanki ' +
    'sardynka schody serce ser sikorka skarpeta skorpion skrzypce smok sowa spinacz ' +
    'stokrotka struś strzała suszarka sweter szachy szafa szalik szczoteczka szklanka ' +
    'szopa szpinak sztućce szuflada ślimak śnieg śrubka świeca świnka tablica talerz ' +
    'tamburyn tapczan teleskop telefon termos tęcza tort traktor tramwaj trąbka trawa ' +
    'truskawka tukan tulipan tuńczyk twaróg tygrys ul ułamek walizka wanna warkocz ' +
    'wazon wąż wiadro widelec wiatrak wiewiórka wiolonczela wiśnia woda wulkan wydra ' +
    'zamek zebra zegar zeszyt ziemniak żaba żaglówka żarówka żelazko żołądź żółw żubr ' +
    'żuraw żyrafa bursztyn kryształ węgiel kopalnia hałda szyb sztolnia familok kluska ' +
    'roladka modra kapusta kołocz krupnioki żur pierniki wieża ratusz fontanna dworzec ' +
    'tunel pociąg wagon peron bilet semafor gondola sztafeta medal puchar boisko bramka ' +
    'piłka rakietka paletka siatka kort skocznia lodowisko basen rzutka dart bilard ' +
    'kręgle domino puzzle klocki bączek jojo latarka kompas lornetka namiot śpiwór ' +
    'ognisko kiełbaska menażka kociołek plecak mapa szlak schronisko połonina szczyt ' +
    'dolina wąwóz potok wodospad jezioro zatoka wyspa latarnik molo wydma muszla bursztyn ' +
    'mewa kormoran czapla bocian żuraw sokół jastrząb orzeł sowa puchacz dzięcioł ' +
    'wróbel kos szpak sikora zięba gil dudek kruk wrona sroka gołąb kaczor gęś łabędź ' +
    'rumianek mięta melisa szałwia bazylia tymianek rozmaryn koper lubczyk szczypiorek ' +
    'czarny biały zielony czerwony niebieski żółty fioletowy różowy szary złoty srebrny ' +
    'wesoły smutny szybki wolny cichy głośny mądry senny głodny dzielny sprytny leniwy ' +
    'puszysty kolczasty miękki twardy gorący zimny mokry suchy słodki kwaśny gorzki ' +
    'słony ostry tępy krzywy prosty okrągły kwadratowy wysoki niski długi krótki ' +
    'skacze biegnie pływa lata śpiewa tańczy gotuje maluje czyta pisze liczy gwiżdże ' +
    'chrapie ziewa mruga kicha śmieje marzy szepcze krzyczy buduje naprawia wspina ' +
    'mgła rosa szron grad błyskawica grzmot wichura zamieć odwilż upał chłód świt zmierzch ' +
    'południe północ wschód zachód kompot lemoniada kakao herbatnik naleśnik racuch pączek ' +
    'faworek sernik makowiec szarlotka babka keks muffinka beza budyń kisiel galaretka ' +
    'krówka landrynka lizak żelek popcorn precel bajgiel bułka chałka grzanka tost kanapka ' +
    'parówka szynka boczek salami pasztet smalec ogórki kiszonka bigos gołąbek kopytka ' +
    'pyzy uszka barszcz żurek kapuśniak grochówka krupnik pomidorowa ogonówka zrazy schabowy ' +
    'mielony pulpet klops sznycel filet udko skrzydełko wątróbka śledź karmazyn dorsz ' +
    'pstrąg sandacz szczupak węgorz krewetka małża ostryga homar kalmar rekin wieloryb ' +
    'orka narwal mors uchatka manat diugoń żółwik rozgwiazda jeżowiec koralowiec gąbka ' +
    'plankton kijanka traszka salamandra kameleon legwan gekon waran iguana anakonda pyton ' +
    'kobra żmija zaskroniec padalec ropucha rzekotka chrabąszcz biedronka konik świerszcz ' +
    'cykada ważka komar mucha osa szerszeń trzmiel mrówkojad termit karaluch pchła kleszcz ' +
    'pajęczyna kokon gąsienica poczwarka larwa ćma gil szczygieł kanarek papużka kakadu ' +
    'koliber tukanek flamingo struś kiwi kazuar pingwinek albatros pelikan czajka bekas ' +
    'przepiórka kuropatwa głuszec cietrzew bażancik paw indor perliczka kogucik kwoka ' +
    'kurczak prosiak źrebak cielak jagnię koźlę szczeniak kocię króliczek chomiczek świnka ' +
    'myszoskoczek szynszyla fretka tchórz kuna norka gronostaj łasiczka bóbr wydrzyk piżmak ' +
    'nornica ryjówka kret jeżozwierz pancernik leniwiec mrówkojad tapir nosorożec słoń ' +
    'żyrafka okapi zebu jak bawół bizonek łoś sarna daniel muflon kozica świstak suseł ' +
    'wilk szakal kojot hiena lampart jaguar ocelot ryś karakal serwal pantera tygrysek ' +
    'szympans orangutan gibbon pawian mandryl makak lemurek wyrak koala wombat dziobak ' +
    'kolczatka oposum kangurek walabia diabeł tasmański dingo kakapo emu pustułka ' +
    'kosiarka grabie widły sekator konewka szpadel taczka siekiera piła wiertarka obcęgi ' +
    'kombinerki śrubokręt poziomica miarka ekierka cyrkiel linijka kątomierz gumka temperówka ' +
    'kredka flamaster mazak długopis zakreślacz zszywacz dziurkacz segregator teczka ' +
    'koperta znaczek pieczątka kartka bloczek karteczka tablet laptop monitor klawiatura ' +
    'myszka głośnik słuchawki mikrofon kamera aparat drukarka skaner router modem pendrive ' +
    'dyskietka kaseta płyta winyl gramofon magnetofon walkman odtwarzacz pilot telewizor ' +
    'antenka satelita radar sonar dron robot android cyborg rakietka statek kosmos planeta ' +
    'gwiazdozbiór galaktyka mgławica asteroida meteoryt kometka orbita grawitacja próżnia ' +
    'atom proton neutron elektron foton kwark molekuła kryształek magnez wapń żelazo miedź ' +
    'cynk ołów cyna rtęć platyna tytan neon argon hel wodór tlen azot węglik krzem ' +
    'piramidka sfinks obelisk kolumna łuk akwedukt amfiteatr forum świątynia katedra ' +
    'kaplica klasztor zamczysko twierdza bastion fosa most zwodzony baszta strażnica ' +
    'rycerz giermek herold błazen król królowa książę księżniczka hrabia baron czarodziej ' +
    'wiedźma czarownica druid szaman alchemik smoczek gryf feniks jednorożec pegaz centaur ' +
    'syrena troll goblin krasnolud olbrzym karzeł skrzat chochlik duszek upiór wampir ' +
    'kowal szewc krawiec piekarz cukiernik rzeźnik młynarz rybak myśliwy pasterz drwal ' +
    'górnik hutnik spawacz tokarz murarz cieśla stolarz dekarz hydraulik elektryk ' +
    'pilot kapitan marynarz żeglarz sternik bosman nurek ratownik strażak policjant ' +
    'lekarz pielęgniarka dentysta weterynarz aptekarz chemik fizyk biolog geolog astronom ' +
    'malarz rzeźbiarz poeta pisarz muzyk skrzypek pianista perkusista dyrygent tancerz ' +
    'klaun żongler akrobata linoskoczek iluzjonista treser kaskader aktorka reżyser ' +
    'harmonijka ksylofon dzwonek triangiel kastaniety bęben werbel kocioł organy akordeonik ' +
    'saksofon puzon tuba waltornia klarnet obój fagot piszczałka okaryna lutnia mandolina ' +
    'banjo ukulele kontrabas altówka cytra dudy gong marakasy ' +
    'zielonkawy błękitny granatowy turkusowy oliwkowy bordowy beżowy brązowy kremowy ' +
    'pomarańczowy cytrynowy miętowy malinowy śliwkowy wiśniowy kakaowy miodowy ' +
    'odważny nieśmiały uprzejmy zabawny poważny ciekawy uważny roztargniony pracowity ' +
    'zaspany radosny ponury dumny skromny hojny chciwy uparty cierpliwy nerwowy spokojny ' +
    'gładki szorstki lepki śliski kruchy elastyczny ciężki lekki pusty pełny ciasny ' +
    'szeroki wąski głęboki płytki stromy płaski gęsty rzadki jasny ciemny błyszczący ' +
    'matowy przezroczysty pręgowany cętkowany kraciasty paskowany włochaty łysy ' +
    'tupie skrada drepcze kuśtyka galopuje pełza nurkuje szybuje kołuje wiruje turla ' +
    'podskakuje przeciąga rozciąga przytula łaskocze mruczy szczeka miauczy rży beczy ' +
    'kwacze gdacze ćwierka hucza ryczy syczy bzyczy brzęczy dzwoni stuka puka skrzypi ' +
    'chlupie kapie szumi szeleści trzeszczy pstryka klika mlaska siorbie chrupie gryzie ' +
    'liże wącha słucha patrzy szuka znajduje gubi chowa odkrywa wymyśla rysuje lepi ' +
    'struga wycina skleja maluje haftuje szydełkuje dzierga piecze smaży gotuje miesza'
  ).split(/\s+/).filter(Boolean);
  const WORDS = Array.from(new Set(WORDS_RAW));

  // Pytania quizu. correct = indeks poprawnej odpowiedzi.
  const QUIZ = [
    {
      q: 'Które hasło najdłużej opierałoby się atakującemu?',
      a: ['P@ssw0rd!', 'Kasia1995', 'kalosz-tramwaj-mgła-ogórek-zegar', 'Qw3rty!!'],
      correct: 2,
      why: 'Długość wygrywa ze złożonością. Zamiany typu a→@ czy o→0 atakujący znają i sprawdzają w pierwszej kolejności. Pięć przypadkowych słów to ogromna liczba kombinacji.',
    },
    {
      q: 'Masz jedno naprawdę mocne hasło. Czy możesz go używać w kilku serwisach?',
      a: ['Tak, skoro jest mocne', 'Nie – wyciek z jednego serwisu otwiera pozostałe', 'Tak, ale tylko w dwóch', 'Tylko jeśli dodam na końcu cyfrę'],
      correct: 1,
      why: 'Gdy wycieknie baza jednego serwisu, przestępcy automatycznie próbują tej samej pary e-mail + hasło w setkach innych (tzw. credential stuffing). Każdy serwis = osobne hasło.',
    },
    {
      q: 'Czym jest MFA (uwierzytelnianie wieloskładnikowe)?',
      a: ['Bardzo długim hasłem', 'Dodatkowym potwierdzeniem logowania, np. kodem z aplikacji lub kluczem', 'Programem antywirusowym', 'Szyfrowaniem dysku'],
      correct: 1,
      why: 'MFA to drugi „zamek”: nawet jeśli ktoś pozna Twoje hasło, bez kodu z telefonu albo klucza sprzętowego się nie zaloguje.',
    },
    {
      q: 'Have I Been Pwned pokazuje, że Twój e-mail był w wycieku. Co robisz?',
      a: ['Nic, to i tak nie moja wina', 'Zakładam nowy e-mail i porzucam stary', 'Zmieniam hasło w tym serwisie i wszędzie, gdzie było takie samo, włączam MFA', 'Usuwam wszystkie konta'],
      correct: 2,
      why: 'Obecność w wycieku oznacza, że Twoje dane (czasem też hasło) krążą po sieci. Zmień hasła tam, gdzie się powtarzały, włącz MFA i uważaj na spersonalizowane wiadomości.',
    },
    {
      q: 'SMS: „Twoja paczka czeka na dopłatę 1,89 zł. Bez dopłaty wróci dziś do nadawcy: paczka-doplata.top”. Co jest najbardziej podejrzane?',
      a: ['To, że kwota jest mała', 'Presja czasu i dziwny adres strony', 'To, że SMS dotyczy paczki', 'Nic, to normalny SMS'],
      correct: 1,
      why: 'Pośpiech („dziś”) i obca domena to klasyka. Mała kwota ma uśpić czujność – celem są dane Twojej karty lub logowanie do banku.',
    },
    {
      q: 'Do jakiej domeny prowadzi link: https://bank-pomyslny.pl.logowanie-bezpieczne.com/start ?',
      a: ['bank-pomyslny.pl', 'logowanie-bezpieczne.com', 'pomyslny.pl', 'bezpieczne.pl'],
      correct: 1,
      why: 'Liczy się to, co stoi tuż przed pierwszym „/” – ostatnie człony nazwy. Wszystko przed nimi (bank-pomyslny.pl.) to tylko subdomena, którą właściciel może nazwać dowolnie.',
    },
    {
      q: 'Dlaczego serwisy powinny zapisywać hasła jako bcrypt/Argon2, a nie MD5?',
      a: ['Bo MD5 jest płatne', 'Bo bcrypt i Argon2 są celowo wolne i solone – łamanie trwa lata zamiast sekund', 'Bo MD5 zajmuje za dużo miejsca', 'Nie ma różnicy'],
      correct: 1,
      why: 'Karta graficzna sprawdza ~100+ miliardów haseł MD5 na sekundę, a bcrypt tylko tysiące. Sól sprawia, że każde konto trzeba łamać osobno.',
    },
    {
      q: 'Dzwoni „pracownik banku” i prosi o kod z SMS-a, „żeby zablokować podejrzany przelew”. Co robisz?',
      a: ['Podaję kod, skoro chodzi o bezpieczeństwo', 'Rozłączam się i sam dzwonię na numer z karty lub strony banku', 'Podaję tylko połowę kodu', 'Proszę o e-mail z kodem'],
      correct: 1,
      why: 'Bank nigdy nie prosi o kody, hasła ani instalację aplikacji przez telefon. Numer na ekranie da się podrobić (spoofing) – oddzwoń sam.',
    },
    {
      q: 'Jak działa menedżer haseł?',
      a: ['Wysyła hasła mailem', 'Pamiętasz jedno mocne hasło główne, a on tworzy i pamięta resztę', 'Zapisuje hasła w zwykłym pliku tekstowym', 'Zmienia hasła co tydzień bez Twojej wiedzy'],
      correct: 1,
      why: 'Menedżer generuje długie, losowe i różne hasła do każdego serwisu i sam je wpisuje – rozpoznaje też fałszywe strony, bo nie podpowie hasła na złej domenie.',
    },
    {
      q: 'Gdzie w Polsce można przekazać podejrzanego SMS-a?',
      a: ['Na numer 112', 'Na numer 8080 (CERT Polska)', 'Do nadawcy z prośbą o wyjaśnienie', 'Nigdzie'],
      correct: 1,
      why: 'Podejrzanego SMS-a przekaż bezpłatnie na 8080 – CERT Polska blokuje takie domeny. Strony phishingowe zgłoś na incydent.cert.pl.',
    },
    {
      q: 'Kłódka obok adresu strony oznacza, że…',
      a: ['strona jest uczciwa i bezpieczna', 'połączenie jest szyfrowane – ale strona wciąż może być oszustwem', 'strona należy do banku', 'strona ma antywirusa'],
      correct: 1,
      why: 'Certyfikat HTTPS może mieć każdy, także oszust. Kłódka chroni przed podsłuchem po drodze, nie mówi nic o uczciwości właściciela.',
    },
    {
      q: 'Czy warto wpisywać prawdziwe hasło na stronach typu „sprawdź siłę hasła”?',
      a: ['Tak, przecież to strona do tego', 'Nie – sprawdzaj hasło podobne, przykładowe', 'Tak, ale tylko w trybie incognito', 'Tak, jeśli strona ma kłódkę'],
      correct: 1,
      why: 'Prawdziwych haseł nie wpisujemy nigdzie poza miejscem logowania. Do testów wystarczy hasło o tej samej budowie (np. imię + rok + wykrzyknik).',
    },
  ];

  // Przykładowe wiadomości do gry „Rozpoznaj phishing”. Marki i osoby fikcyjne.
  // W treści <span class="flag" data-n="1">…</span> zostaje podświetlone po odpowiedzi.
  const PHISH = [
    {
      type: 'sms', from: 'PaczkaXpress', fromReal: '+48 732 118 904',
      body: 'PaczkaXpress: Twoja przesyłka czeka na <span class="flag" data-n="1">dopłatę 1,89 zł</span>. Bez dopłaty zostanie zwrócona <span class="flag" data-n="2">dziś o 23:59</span>: <a class="fake-link flag" data-n="3" data-href="https://paczkaxpress-doplata.top/pl/pay">paczkaxpress-doplata.top/pl</a>',
      phishing: true,
      flags: ['Mała kwota ma uśpić czujność – chodzi o dane karty, nie o 1,89 zł.', 'Presja czasu: „dziś”, „bez dopłaty zwrot”.', 'Domena nie należy do firmy kurierskiej (.top, dopisek „-doplata”).'],
    },
    {
      type: 'email', from: 'Bank Pomyślny', fromAddr: 'powiadomienia@bankpomyslny.pl',
      subject: 'Zestawienie operacji za październik',
      body: 'Dzień dobry Pani Anno,<br><br>Twoje zestawienie operacji za październik jest dostępne w bankowości internetowej.<br><br>Aby je zobaczyć, <span class="flag" data-n="1">zaloguj się samodzielnie</span> w aplikacji mobilnej lub wpisując adres banku w przeglądarce. <span class="flag" data-n="2">Nie wysyłamy linków do logowania</span> i nigdy nie prosimy o podanie hasła.<br><br>Bank Pomyślny',
      phishing: false,
      flags: ['Brak linku – bank zachęca do samodzielnego wejścia na stronę.', 'Brak presji, brak prośby o dane. Adres nadawcy zgodny z domeną banku.'],
    },
    {
      type: 'email', from: 'Bank Pomyślny – Bezpieczeństwo', fromAddr: 'security@bankpomys1ny-alert.com',
      subject: 'PILNE: Twoje konto zostało zablokowane!',
      body: '<span class="flag" data-n="1">Szanowny Kliencie</span>,<br><br>wykryliśmy podejrzane logowanie na Twoje konto. Aby uniknąć <span class="flag" data-n="2">trwałej blokady środków, potwierdź dane w ciągu 24 godzin</span>.<br><br><a class="fake-link btn-fake flag" data-n="3" data-href="http://bankpomys1ny-alert.com/login.php">ODBLOKUJ KONTO</a><br><br>Zespół Bezpieczeństwa',
      phishing: true,
      flags: ['Brak imienia – masowa wysyłka.', 'Strach i termin: „trwała blokada”, „24 godziny”.', 'Link i nadawca: „pomys1ny” z cyfrą 1 zamiast litery l, obca domena, brak https.'],
    },
    {
      type: 'email', from: 'Sklep Kupujto', fromAddr: 'zwroty@kupujto-zwroty.net',
      subject: 'Anna, zwrot 149,99 zł za zamówienie #48213',
      body: '<span class="flag" data-n="1">Pani Anno, w związku z zamówieniem #48213 z 12.11 (tel. 600 *** 123)</span> przysługuje Pani zwrot 149,99 zł z powodu błędu systemu.<br><br>Aby otrzymać środki, <span class="flag" data-n="2">podaj dane karty płatniczej</span>:<br><br><a class="fake-link btn-fake flag" data-n="3" data-href="https://kupujto-zwroty.net/karta">ODBIERZ ZWROT</a>',
      phishing: true,
      flags: ['Imię, telefon i prawdziwe zamówienie – to dane z WYCIEKU. Personalizacja buduje zaufanie.', 'Zwrot pieniędzy nigdy nie wymaga podania numeru karty i kodu CVV.', 'Domena „kupujto-zwroty.net” to nie domena sklepu.'],
    },
    {
      type: 'sms', from: 'Energia-Plus', fromReal: '+48 799 402 315',
      body: 'Energia-Plus: <span class="flag" data-n="1">Z powodu zaległości 12,40 zł prąd zostanie odłączony dziś o 21:00.</span> Opłać teraz: <a class="fake-link flag" data-n="2" data-href="https://energia-plus.platnosc-online.co/oplata">energia-plus.platnosc-online.co</a>',
      phishing: true,
      flags: ['Groźba odcięcia prądu „dziś” – dostawcy wysyłają wcześniej pisemne wezwania.', 'Właściwa domena to platnosc-online.co, a nie dostawca energii.'],
    },
    {
      type: 'sms', from: 'Kurier24', fromReal: 'Kurier24',
      body: 'Kurier24: Przesyłka 6203 4415 zostanie doręczona jutro w godz. 10:00–14:00. <span class="flag" data-n="1">Status: </span><a class="fake-link flag" data-n="1" data-href="https://kurier24.pl/s/62034415">kurier24.pl/s/62034415</a>',
      phishing: false,
      flags: ['Link prowadzi do domeny przewoźnika (kurier24.pl), brak prośby o płatność czy dane, brak presji. Prawdziwe wiadomości też mają linki – zawsze czytaj domenę.'],
    },
    {
      type: 'email', from: 'Dział IT Uczelni', fromAddr: 'it-support@uczelnia-helpdesk.com',
      subject: 'Twoja skrzynka jest pełna (98%)',
      body: 'Twoja skrzynka pocztowa osiągnęła 98% pojemności. <span class="flag" data-n="1">Nowe wiadomości będą odrzucane w ciągu 2 godzin.</span><br><br>Kliknij poniżej i <span class="flag" data-n="2">zaloguj się hasłem uczelnianym</span>, aby zwiększyć limit:<br><br><a class="fake-link btn-fake flag" data-n="3" data-href="https://uczelnia-helpdesk.com/owa/limit">ZWIĘKSZ LIMIT</a>',
      phishing: true,
      flags: ['Presja czasu: „w ciągu 2 godzin”.', 'Prośba o hasło – dział IT nigdy go nie potrzebuje.', 'Zewnętrzna domena, a nie domena uczelni.'],
    },
    {
      type: 'chat', from: 'Marta K. (znajoma)', fromReal: 'Komunikator',
      body: 'Hej! <span class="flag" data-n="1">Pilnie potrzebuję pożyczyć 500 zł</span>, karta mi nie działa 😩 <span class="flag" data-n="2">Wyślesz mi kod BLIK?</span> Oddam jutro, obiecuję! <span class="flag" data-n="3">Nie mogę teraz rozmawiać</span>',
      phishing: true,
      flags: ['Nagła prośba o pieniądze – typowe dla przejętego konta znajomego.', 'Kod BLIK = gotówka dla oszusta, wypłaci ją w bankomacie.', 'Unikanie rozmowy. Zadzwoń do znajomej na znany Ci numer, zanim cokolwiek wyślesz.'],
    },
    {
      type: 'email', from: 'Biblioteka Uczelniana', fromAddr: 'biblioteka@uczelnia.edu.pl',
      subject: 'Przypomnienie: termin zwrotu 05.12',
      body: 'Dzień dobry,<br><br>przypominamy, że termin zwrotu książki „Podstawy kryptografii” mija 05.12. Wypożyczenie możesz przedłużyć w swoim koncie czytelnika lub osobiście w wypożyczalni.<br><br><span class="flag" data-n="1">Pozdrawiamy, Biblioteka</span>',
      phishing: false,
      flags: ['Zwykła informacja: nadawca z domeny uczelni, brak linku do logowania, brak żądań i gróźb.'],
    },
  ];

  // Slajdy krótkiej prezentacji o phishingu.
  const SLIDES = [
    {
      title: 'Czym jest phishing?',
      body: '<p>Podszywanie się pod zaufaną firmę lub osobę, żeby wyłudzić <b>hasło, dane karty, kod</b> albo nakłonić do instalacji złośliwego pliku.</p><pre class="ascii-small">  e-mail ─┐\n  SMS ────┤        ┌──────────────┐\n  telefon ┼──────► │  „ZAUFANY”   │ ──► Twoje dane\n  komunik.┤        │   nadawca    │\n  reklama ┘        └──────────────┘</pre><p>Odmiany: <b>smishing</b> (SMS), <b>vishing</b> (telefon), fałszywe sklepy i ogłoszenia.</p>',
    },
    {
      title: 'Dlaczego to działa?',
      body: '<p>Phishing jest tani, masowy i gra na emocjach. Od lat to jeden z najczęściej zgłaszanych rodzajów incydentów w Polsce (raporty CERT Polska).</p><ul class="term-list"><li><b>STRACH</b> – „konto zablokowane”, „odłączymy prąd”</li><li><b>POŚPIECH</b> – „tylko dziś”, „w ciągu 2 godzin”</li><li><b>CHCIWOŚĆ</b> – „wygrałeś”, „zwrot pieniędzy”</li><li><b>AUTORYTET</b> – bank, policja, szef, urząd</li><li><b>CIEKAWOŚĆ</b> – „zobacz, kto oglądał Twój profil”</li></ul>',
    },
    {
      title: 'Wyciek + phishing = groźny duet',
      body: '<pre class="ascii-small">┌───────────────┐    ┌─────────────┐    ┌────────────────────┐\n│ WYCIEK BAZY   │───►│ PRZESTĘPCA  │───►│ „Pani Anno, zwrot  │\n│ imię, e-mail, │    │ dopasowuje  │    │  za zamówienie     │\n│ telefon,      │    │ wiadomość   │    │  #48213 z 12.11…”  │\n│ zamówienia    │    └─────────────┘    └─────────┬──────────┘\n└───────────────┘                                │ ufasz, bo\n                                                 ▼ dane się zgadzają\n                                         [ hasło / karta / kod ]</pre><p>Im więcej o Tobie wie, tym bardziej wiarygodna wiadomość. Dlatego warto wiedzieć, w jakich wyciekach są Twoje dane.</p>',
    },
    {
      title: 'Sygnały ostrzegawcze',
      body: '<ol class="term-list"><li><b>Nadawca</b> – adres nie pasuje do firmy, literówki (pomys<b>1</b>ny).</li><li><b>Link</b> – czytaj domenę tuż przed pierwszym „/”, nie tekst przycisku.</li><li><b>Presja czasu</b> – „dziś”, „24 h”, „ostatnie wezwanie”.</li><li><b>Prośba o dane</b> – hasło, kod SMS, BLIK, CVV, instalacja aplikacji.</li><li><b>Za dobre, żeby było prawdziwe</b> – wygrana, zwrot, okazja.</li><li><b>Załącznik</b> – .zip, .exe, .html, dokument „z makrami”.</li></ol><p class="dim">Błędy językowe zdarzają się coraz rzadziej – oszuści też używają AI.</p>',
    },
    {
      title: 'Co robić?',
      body: '<ul class="term-list"><li>Nie klikaj – wejdź na stronę <b>samodzielnie</b> (aplikacja, zakładka).</li><li>Zadzwoń na <b>oficjalny numer</b> firmy lub do znajomego.</li><li>Podejrzany link sprawdź w <b>VirusTotal</b>.</li><li>SMS przekaż na <b>8080</b>, stronę zgłoś na <b>incydent.cert.pl</b>.</li></ul><p class="warn">Już kliknąłeś i podałeś dane? Zmień hasło, zadzwoń do banku, zastrzeż kartę, włącz MFA. Liczy się czas!</p>',
    },
  ];

  root.STREFA_DATA = { COMMON, NAMES, WORDS, QUIZ, PHISH, SLIDES };
})(window);
