/* Pora roku za oknem: jaka jest dziś, jak ją podejrzeć i jak pisze się plik pory.
   Daty są tylko w tym pliku: święta 6.12 do 6.01, zima 7.01 do 20.03, wiosna 21.03 do 21.06, lato 22.06 do 22.09, jesień 23.09 do 5.12. Sprawdza je node nowa/narzedzia/test-pory.js.

   PODGLĄD. index.html?pora=wiosna#naprzeciwko (wiosna, lato, jesien, zima, swieta) pokazuje zwykły dzień tej pory, a index.html?dzien=2027-04-02#naprzeciwko konkretny. W nowa/proby.html jest od tego przystanek „pory roku”.
     Dni, w których za oknem jest coś, czego nie ma w inne: 2027-02-04 tłusty czwartek, 02-14 walentynki, 03-26 pisanki, 05-02 majówka, 06-23 wianek, 08-07 spadające gwiazdy, 10-28 dynia. Wielkanoc i tłusty czwartek liczą się same na każdy rok
   Wszystkie sceny każdej pory, w ruchu i w powiększeniu: nowa/narzedzia/plansza-sasiadow.html. Z dopiskiem ?tylko=lato pokazuje jedną porę: każdą klatkę, ciemne okno, balkony, rzecz przy wejściu i pasażerów windy. Napis „za jasne” znaczy, że okno świeci mocniej niż projekty.

   KTO CO ROBI
     pora.js            data, podgląd i wczytanie jednego pliku pory
     noce.js            fundament: ulica, niebo, pogoda, balkony, rzecz przy wejściu i ubranie przechodnia w każdej porze. Jest dobry sam z siebie, więc plik pory może być krótki
     pora-<nazwa>.js    to, co dokłada pora: wiosna, lato, jesien, zima. Strona wczytuje tylko jeden z nich, przed noce.js, sasiedzi.js i naprzeciwko.js. Gdy go nie ma albo się wywraca, zostaje sam fundament
   Święta nie mają swojego pliku: ich sceny są w sasiedzi.js, śnieg i bałwan w naprzeciwko.js. Zimą po świętach zostają śnieg i bałwan, a choinka, lampki i kolędnicy znikają.

   PLIK PORY to jedno wywołanie. Żadnego innego pliku nie trzeba dotykać:
     Pora.wpisz('lato', function (N) { 'use strict'; return { ...pola... }; });
   Każde pole jest dowolne i zastępuje to samo pole fundamentu. Listę można też poprawić w wybranych miejscach, np. noc: { 3: 'x' } albo naBalkonach: { 0: 'hamak' }. Każda funkcja rysująca spoza sceny(S) dostaje na końcu dotad(): zawołaj ją, gdy ma zostać to, co było, a ty tylko coś dorysowujesz.

   PĘDZLE są w N, a w sceny(S) także w S
     p(g, kolor, x, y, w, h)    prostokąt; bez w i h jeden piksel. Kolor to litera z palety, #... albo mieszanka [a, b, ile]: raster 4 x 4, w którym a zajmuje część „ile” (od 0 do 1)
                                litery: 0-7 zielenie od czerni, a-l brązy do kremu, m-r rudości, s t u złoto, v-z granat do błękitu, A-D szarości, E róż, F G turkus, H I czerwień. Litera zawsze znaczy ten sam kolor
                                niebieskie #... to kolory nocy (mur, ciemne szyby): pora przemalowuje je polem „noc”, więc w scenach używaj liter
     obrazek('.bb.', ...)       rysunek z liter, kropka to pusty piksel; rysuje go g.drawImage(o, x, y). kolo(g, k, x, y, r), okrag(...), linia(g, k, x1, y1, x2, y2), elipsa(g, x, y, rx, ry, [3 kolory])
     blask(g, x, y, r, [kolory od środka], X, Y, W, H), raster(x, y, ile), los(ziarno), skrzynki(f), pasy, chmura, bruk, mokro, odbicie, krzaki, czastki: opis przy każdym w noce.js
     N.pora { nazwa, dzien (0 to pierwszy), ile, data }, więc w jednej porze mogą być różne rzeczy w różne dni. N.aura { deszcz: 0 albo 1, wiatr: piksele na krok, ujemny w lewo }
     N.U() układ bloku i N.S() przewinięcie (opis na górze naprzeciwko.js), N.odmaluj(x, y, w, h) kawałek bloku od nowa, N.pokaz() zmianę na ekran, N.KTOS przechodzień, N.TRAM tramwaj, N.spokoj.matches: ktoś nie chce ruchu

   SĄSIEDZI: sceny(S) { ... }, okno 40 x 32 piksele
     S.scena('nazwa', {              nazwa nowa, inna niż w sasiedzi.js i w pozostałych porach
       opis: 'arbuz na kolację',     podpis na planszy, na stronę nie trafia
       rysuj(g, s) { ... },          od tyłu do przodu: ściana, mrok, lampa, ludzie, rzeczy
       klatki: [{ kes: 0 }, ...],    stany do planszy; pierwszy jest też stanem na start planszy
       start: { kes: 0 },            od czego zaczyna na stronie
       ruch: [ ... ],                co się rusza samo: S.licz('smigla', 3, 150) to 0, 1, 2 co 150 ms, S.cykl('kes', [1, 200], [0, [3000, 7000]]) to wartości i ile każda trwa (para to losowa chwila między nimi). Własna funkcja: L => ms, gdzie L to okna { s } z tą sceną
       klik: { gasi(o), zapala(o), poCiemku(o) },    gasi: zamiast zwykłego zgaszenia (drugi klik i tak gasi), zapala: tuż po zapaleniu, poCiemku: zamiast zwykłego zapalenia
                                     pomoc: S.graj(o, [[{ stan }, ms], ...]) gra kolejne stany, S.naChwile({ stan }, ms) i S.zmien(s => { ... }) zwracają gotową funkcję
       chwilowe: ['pestka'],         stany z kliknięć, które mają zniknąć, gdy ktoś wyjdzie z sali
       oczy: [[x, y, kolor, odstęp, duże]],    co błyska po ciemku: bez koloru białe oczy człowieka, z kolorem mniejsze, zwierzęce
       noc(g, s) { ... },            co widać po ciemku, jeśli coś innego niż pusty pokój (S.dawne.ciemne(g, { r: 0 }) to ten pokój)
       swiatlo: ['x', 'x', 'w'],     poświata na murze, gdy lampa nie jest ciepła
       balkon: 'pusty' })            okno z balkonem: 'pusty' albo nazwa z pola balkony
     S.dorysuj('babcia', (g, s) => { ... })    ten sam sąsiad co cały rok, a na nim coś z tej pory. S.sceny.<nazwa>.rysuj(g, s) rysuje dowolną znaną scenę
     Pędzle tylko w S: sciana(g, [kolory od lampy], x, y, r), cien(g, x, y, r, siła, zimno) to mrok w kątach, lampaWisi(g, x, y, k, k2), lampaStoi(g, x, y, podłoga), podloga(g, y), rameczka(g, x, y, w, h, k, k2), nutka, chrapie, wklej(g, obrazek, x, y), lustro(obrazek),
       kontur(obrazek, dx, dy, kolor, ile) to cienka krawędź światła: dx 1 lampa z prawej, -1 z lewej, dy -1 z góry, tylko na pierwszych „ile” wierszach
     Styl: jedna mała lampa, ciemne sylwetki z krawędzią światła i jedna kolorowa rzecz, która opowiada resztę. Bez twarzy, napisów, nazw i miejsc, po których można kogoś rozpoznać

   KTO GDZIE MIESZKA: glowna (duża szyba) i boczna (lewa, tylko na szerokim ekranie), po rzędach od dachu: 0 to dziesiąte piętro, 10 to parter. Podajesz tylko te rzędy, które zmieniasz: glowna: { 0: 'arbuz:0|1', 5: '' }
     'scena:miejsce|naTelefonie': 0 lewa kolumna, .5 środek, 1 prawa. Bez kreski na telefonie tej sceny nie ma od razu. Pusty napis: w tym rzędzie ciemno. Projekty i czarny kot mają swoje okna, scena staje w najbliższym wolnym
     cały rok, glowna:  0 teleskop:0|1   1 (nic)   2 tancza:1|1   3 babcia:.5|0   4 skrzypce:1|1   5 planszowka:1|1   6 balkon:0|0   7 sztaluga:0   8 impreza:0|0   9 miotla:0|0   10 czeka:1|1 papuga:0
     cały rok, boczna:  0 (nic)   1 telewizor:1   2 zasnal:0   3 latarka:1   4 puszkaA:1   5 domek:0   6 lodowka:1   7 puszkaB:1   8 ciasto:0   9 lornetka:1   10 roleta:1
     Razem trzymają się: skrzypce i tancza dwa rzędy wyżej, impreza i miotla pod nią, puszkaA i puszkaB w jednej kolumnie, babcia i ciemne okna pod nią (schodzi tam szalik), balkon i sznurek z praniem w prawo od niego
     czekaja: ['nazwa', ...]         kto pierwszy zapali światło w ciemnych oknach; reszta kolejki jest w sasiedzi.js
     Szczyt bloku, czyli rzędy 0 do 3, zostaje taki, jak się podoba: projekty, kot i na każdym piętrze jedno mocne okno, reszta ciemna

   POZA OKNAMI
     winda: { naDol: { rolki: [obrazek, obrazek2] }, doGory: { ... } }    pasażer 12 pikseli szerokości i do 20 wysokości, ostatni wiersz to stopy. Jeden albo dwa obrazki, drugi to drobny ruch
     balkony: { nazwa: { za(g, x, y, w, dol, okno), przed(g, x, y, w, dol, okno) } }    x, y: lewy górny róg balustrady, w: 50, dol: płyta, 15 pikseli niżej. „za” stoi za prętami (widać je do 20 pikseli nad poręczą), „przed” wisi albo stoi na poręczy
     naBalkonach: ['nazwa', 'rower', 'antena', ...]    co po kolei trafia na balkony od dachu w dół, potem od początku. Są też kwiaty i to, co ta pora ma w noce.js
     wejscie: { szer, wys, rysuj(g, x, y, s), s: { stan }, ruch(s, U) { ...; return ms; }, klik(s, U) }    rzecz po prawej stronie drzwi, najwyżej ok. 38 x 28 pikseli. x to środek, y chodnik. klik zmienia s albo oddaje [[{ stan }, ms], ...]. Podmienia się zawsze cała
       Kilka rzeczy na jedną porę: wejscie: [[0, KALUZA], [24, ROWER]], czyli od którego dnia pory która
     pieszy: { ktos: [krok1, krok2] 8 x 14, pies: [krok1, krok2] 9 x 5, winda: [obrazek, ...] 12 x 15, przy(g, x, y, krok) }    ktoś z psem na ulicy; w kabinie ma być ubrany tak samo
     pogoda: ['platki', 'deszcz', { rusz(U) { krok ruchu }, rysuj(g, U, S) { ... }, pada: true }]    gotowe: platki, deszcz, liscie, mgla, cmy, swietliki, snieg (zimą zostaw go na liście, inaczej przestanie padać). g ma rozmiar ekranu, więc rzecz z y bloku jest na y - S. pada: true znika przy ograniczonym ruchu. Krok co 120 ms
     niebo: { tlo(g, U, m), gwiazdy: 0 do 150, ksiezyc(g, x, y, m), zaMiastem(g, U, m), dorysuj(g, U, m) }    m: { lewo, prawo, gora, dol, dach, miasto: czy z boku widać miasto, x, y: księżyc }
     ulica(g, U, m), krzaki(g, U, m)    m: { lewo, prawo, y }; chodnik zaczyna się na U.grunt, jezdnia 13 pikseli niżej, chodnik po naszej stronie 49 niżej, a krzaki od ok. 45
     odbicie(g, x, w, k, U)          odbicie okna z parteru w mokrym bruku, tylko dopóki ktoś w nim świeci: x i w to okno, k litera jego światła. Wiosną i jesienią już jest, latem i zimą bruk nie odbija
     noc: [dziewięć kolorów]         mur i szyby od najciemniejszego: 0 obrys, 1 cień, 2 parter i ciemna szyba, 3 mur, 4 zasłony i pasy, 5 linie, 6 ramy i balustrady, 7 parapety, 8 najjaśniejsze
     ciemne: { ciemne(g, s), firana(g, s), zaslonieta(g, s) }    jak wyglądają okna, w których nikogo nie ma; s.r to stała liczba od 0 do 1, inna dla każdego okna
     rysuj(g, U, x, y, w, h), zadania: [[() => [co], L => ms], ...], klik(x, y)    dla rzeczy, które wiszą albo wędrują po murze, przed oknami. Po każdym ruchu N.odmaluj(stary i nowy kawałek), a po kliku także N.pokaz(). klik oddaje true, gdy trafił w tę rzecz

   CZEGO PILNOWAĆ. Nic nie miga i nie błyska, ruch jest skokowy i rzadki. Na porę jedna mocna rzecz na ulicy, reszta cicha. Żadne okno sąsiada nie jest jaśniejsze od projektów. Jeden piksel to jeden piksel salonu, bez skalowania. */
(function (W, D) {
  'use strict';
  // ------------------------------------------------------------ daty: jedyne miejsce, które wie, kiedy zaczyna się która pora. Pierwszy dzień każdej z nich, po kolei od stycznia
  const OD = [['zima', 1, 7], ['wiosna', 3, 21], ['lato', 6, 22], ['jesien', 9, 23], ['swieta', 12, 6]], DOBA = 864e5;
  const ZWYKLY = { zima: [1, 20], jesien: [10, 10] };      // który dzień pokazuje podgląd ?pora=... W połowie zimy bywa tłusty czwartek, a w połowie jesieni jest dynia, więc te dwie mają swój. Reszta stoi w połowie
  function naDzien(d) {                          // { nazwa, dzien: który to dzień tej pory (0 to pierwszy), ile: ile dni ona trwa, od: jej pierwszy dzień }. Liczy same daty, więc zmiana czasu i rok przestępny nic tu nie psują
    const r = d.getFullYear(), dni = OD.map(q => Date.UTC(r, q[1] - 1, q[2])), dzis = Date.UTC(r, d.getMonth(), d.getDate()), i = dni.filter(x => x <= dzis).length - 1, n = OD.length;
    const od = i < 0 ? Date.UTC(r - 1, OD[n - 1][1] - 1, OD[n - 1][2]) : dni[i], potem = i < n - 1 ? dni[i + 1] : Date.UTC(r + 1, OD[0][1] - 1, OD[0][2]);      // przed 7 stycznia trwają jeszcze święta z zeszłego roku
    return { nazwa: OD[(i + n) % n][0], dzien: (dzis - od) / DOBA, ile: (potem - od) / DOBA, od: new Date(new Date(od).getUTCFullYear(), new Date(od).getUTCMonth(), new Date(od).getUTCDate(), 12) };
  }
  if (!W) { module.exports = { naDzien: naDzien, OD: OD }; if (require.main === module) console.log(naDzien(process.argv[2] ? new Date(process.argv[2] + 'T12:00') : new Date()).nazwa); return; }      // node nowa/publikacja/pora.js [2027-05-01]: tak o porę pytają narzędzia

  // ------------------------------------------------------------ podgląd: ?pora=lato, ?dzien=2027-04-02, a przewodnik po próbach zapamiętuje wybór w sessionStorage
  const jest = n => OD.some(q => q[0] === n), zAdresu = (location.search.match(/[?&]pora=([a-z]+)/) || [])[1], q = location.search.match(/[?&]dzien=(\d{4})-(\d\d)-(\d\d)/); let zPamieci = null; try { zPamieci = sessionStorage.getItem('pora'); } catch (e) { /* tryb prywatny */ }
  let data = q ? new Date(+q[1], q[2] - 1, +q[3], 12) : new Date(), T = naDzien(data); const chce = jest(zAdresu) ? zAdresu : !q && jest(zPamieci) ? zPamieci : T.nazwa;
  if (chce !== T.nazwa) { const k = OD.find(q => q[0] === chce), t = naDzien(new Date(data.getFullYear(), k[1] - 1, k[2], 12)), z = ZWYKLY[chce]; data = z ? new Date(t.od.getFullYear(), z[0] - 1, z[1], 12) : new Date(t.od.getFullYear(), t.od.getMonth(), t.od.getDate() + (t.ile >> 1), 12); T = naDzien(data); }      // chyba że ta pora właśnie trwa: wtedy widać dzisiejszy dzień

  const PLIKI = ['wiosna', 'lato', 'jesien', 'zima'], s = D.currentScript, wszystkie = !!s && s.hasAttribute('data-wszystkie'), wpisy = {};      // święta nie mają swojego pliku: ich sceny są w sasiedzi.js
  W.Pora = {
    nazwa: T.nazwa, dzien: T.dzien, ile: T.ile, data: data, snieg: T.nazwa === 'swieta' || T.nazwa === 'zima', swieta: T.nazwa === 'swieta',
    naDzien: naDzien, wszystkie: wszystkie, wpisy: wpisy, wpisz: (n, f) => { wpisy[n] = f; },
    obraz: T.nazwa === 'swieta' ? '' : '-' + T.nazwa,      // końcówka nazwy nieruchomych obrazów, na których widać okno: gazetka-lato.png
  };
  if (s && s.src && !D.documentElement.classList.contains('zwykla')) (wszystkie ? PLIKI : PLIKI.filter(n => n === T.nazwa)).forEach(n => { D.write('<script src="' + new URL('pora-' + n + '.js' + new URL(s.src).search, s.src) + '"><\/script>'); });      // przeglądarka wczytuje go od razu, przed następnymi skryptami. Gdy go nie ma, zostaje to, co jest w noce.js i sasiedzi.js
})(typeof window === 'object' ? window : null, typeof document === 'object' ? document : null);
