/* Okna naprzeciwko: sala „na warsztacie” jako nocny blok po drugiej stronie ulicy. Każdy projekt to jedno zapalone okno z małą sceną w środku, a jego stan widać po świetle.
   Blok jest dużo wyższy niż nasze okno i przewija się za szybą: kółkiem, palcem, klawiszami. Rama, rośliny, zasłona i mała kaczka zostają z przodu, a na samym dole czeka ulica.
   Wszystko jest rysowane tutaj, w kodzie, na płótnach. salon.js wiesza je za oknem tak, że jeden piksel płótna to jeden piksel salonu. Bez WebGL te same płótna składa naEkran(), z dorysowaną ramą.
   Bez tego pliku zostają karteczki z projektami, takie jak w dawnej sali „okno”.

   MIARY. Jednostka to piksel salonu (uklad.px pikseli CSS). x liczy się od lewego brzegu ekranu, y od góry ekranu, gdy blok stoi na samej górze. Przy przewinięciu s rzecz z y bloku widać na ekranie w y - s.
   Naprzeciwko.uklad: w, h (ekran), wys (cały blok z ulicą), zakres (wys - h, największe s), dach, y0 (góra pierwszego rzędu okien), pietro (wysokość piętra), pieter (ile ich jest nad parterem), grunt (poziom chodnika), uciety (który rząd okien ucina na starcie dolny brzeg ekranu),
     glowna i boczna (szyby naszego okna: a i b to brzegi, d dół), okna [{ x, y, w, rz: który rząd od góry, sz: która szyba, pr: projekt, kot, jasne, typ }], szczeliny [{ x, w }] między oknami w dużej szybie, wejscie { x, y, w, h }, lampy [[x, y]], przed [x, y]: miejsce na rzecz przy drzwiach, pora: jej nazwa, zima: leży śnieg, swieta: stoi choinka.

   PORA ROKU. Jaka jest, liczy publikacja/pora.js, a jak wygląda, mówi publikacja/noce.js razem z plikiem pory (NOC niżej). Ten plik ma tylko zaczepy: zaczep(funkcja pory, argumenty, to, co było). Niebieskie kolory zapisane jako #... to kolory nocy i pora je przemalowuje, a litery palety zostają zawsze takie same.

   PRZEWIJANIE. Naprzeciwko.przewin(postep, { skok }): od 0 (dach) do 1 (ulica), skok znaczy od razu, bez jazdy. przewinO(piksele, { skok }): o tyle w dół, ujemne w górę. doPietra(n, { skok }): 10 to dach, 0 ulica.
   Naprzeciwko.postep (0 do 1), .pietro (10 do 0), .s (piksele): gdzie jest teraz. .przewijal: czy ktoś już sam przewijał; #naprzeciwko ma wtedy klasę „przewijal”, a w trakcie jazdy „jedzie”.
   Zdarzenie „przewija” na #naprzeciwko (słychać je też na window): przy każdym przesunięciu, w tej samej klatce co obraz, i jeszcze raz, gdy blok stanie. detail: { s (na końcach o parę pikseli za daleko, bo blok się ugina), postep, pietro, rusza, przewijal }.

   ZNAK PRZEWIJANIA wybiera klasa na #naprzeciwko, teraz „znak-winda”. Bez klasy znaku nie ma, co widać też pod adresem index.html?znak=#naprzeciwko.
   Znak to osobny plik publikacja/znak-<nazwa>.js, który sam się wczytuje, gdy jest wybrany, a jego style leżą w sale/naprzeciwko/znak-<nazwa>.css. W pliku: Naprzeciwko.znak('winda', { ... }), każda funkcja jest dowolna:
     uklad(U)          zanim ktokolwiek zamieszka: znak może przesunąć okna i drzwi, żeby zrobić sobie miejsce (U.okna, U.rzedy, U.wejscie, U.szczeliny)
     fasada(g, U, x, y, w, h)  to, co się rusza w samym bloku: przed oknami, a za latarniami, przechodniami i tramwajem. Woła się jak rysuj(), a x, y, w, h to odmalowywany kawałek
     mur(g, U)         raz: to, co stałe, na ścianie pod oknami, np. szyb windy
     rysuj(g, U)       to, co się rusza, na wierzchu bloku. Woła się przy każdym odmalowaniu kawałka, a g jest już do niego przycięte, więc rysuj zawsze całość
     uloz(U, miejsca)  na starcie i po zmianie rozmiaru: ostre rzeczy (HTML). miejsca.zBlokiem jedzie razem z blokiem, miejsca.naSzybie stoi z naszym oknem. Klikalnym rzeczom daj pointer-events: auto
     przewin(d)        przy każdym przesunięciu, zanim namaluje się klatka, i gdy blok stanie; d to samo co detail
     zyj(t)            własny ruch: oddaje, za ile ms zawołać znowu. Nie woła się przy ograniczonym ruchu ani poza salą
     wylacz()          sprzątanie, gdy znak się zmienia
   Gdy rzecz z rysuj() się przesunie, trzeba odmalować stary i nowy kawałek: Naprzeciwko.odmaluj(x, y, w, h). W przewin() i zyj() obraz pokaże się sam, gdzie indziej zawołaj potem Naprzeciwko.pokaz().
   Naprzeciwko.pedzel: p(g, kolor, x, y, w, h), kolo, blask, raster, obrazek i K (kolory palety), te same, którymi maluje się blok. Naprzeciwko.ktos: ktoś z psem na ulicy. Ustawione x wypuszcza go od razu, a kiedy: Infinity znaczy, że sam nie wyjdzie.
   miejsca.naSzybie odsuwa się razem z ramą naszego okna, gdy się wychylasz, więc rzecz, która tam wisi, nie zjeżdża z drewna. */
window.Naprzeciwko = (function () {
  'use strict';
  const H = document.documentElement, sala = document.getElementById('naprzeciwko'); if (!sala || H.classList.contains('zwykla')) return null;
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)'), spij = ms => new Promise(r => setTimeout(r, ms));

  // ------------------------------------------------------------ kolory: ta sama paleta co w salonie, jedna litera na kolor
  const K = {}; ('0#0c110e 1#161f19 2#21322a 3#2c4636 4#3d5e48 5#577a4e 6#7f9c58 7#b1bd78 a#170e09 b#28180f c#3c2415 d#55321b e#734624 f#935f31 g#b17d45 h#c99a60 i#dcb67e j#ecd2a2 k#f6e6c4 l#fdf6e2 '
    + 'm#4a180f n#762814 o#a03d1b p#c65a28 q#e38140 r#f2aa62 s#a87a22 t#d9aa38 u#f7d65f v#10172b w#1d3157 x#2b569c y#5688c4 z#9dbfd6 A#34342f B#5f5b52 C#918b7d D#c8c1b0 E#e58a9d F#5fb9cf G#8fd0e0 H#8b2430 I#d04a3c').split(' ').forEach(x => { K[x[0]] = x.slice(1); });
  const plotnoN = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const pedzel = c => c.getContext('2d', { willReadFrequently: true });      // malowanie bez karty graficznej: tysiące małych prostokątów idą wtedy od razu, a nie zacinają pierwszej klatki
  // Kolor to litera z palety, zapis #... albo mieszanka [a, b, ile]: raster 4 x 4 z dwóch kolorów, w którym a zajmuje część „ile”. Litera znaczy zawsze to samo. Niebieskie #... to kolory nocy: mur, niebo, ciemne szyby. Te przemalowuje pora roku (pole „noc” w noce.js), a w święta i zimą są takie, jak tu zapisano
  let farba = null, T = {}; const barwa = k => T[k] || K[k] || (T[k] = k.pop ? mieszanka(k) : farba ? farba(k) : k);
  // mieszanka to gotowy kafel rastra, z którego p() wycina prostokąty: wzorek z createPattern malowałby się dwadzieścia razy dłużej
  const MIESZANKI = new Map(), KAFEL = [128, 32], piksel = (k, x, y) => { if (k.pop) return piksel(raster(x, y, k[2]) ? k[0] : k[1], x, y); const c = parseInt((K[k] || k).slice(1), 16); return (255 << 24 | (c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16) >>> 0; };
  function mieszanka(m) {
    const kl = JSON.stringify(m); let c = MIESZANKI.get(kl); if (c) return c; c = plotnoN(KAFEL[0] + 3, KAFEL[1] + 3); const g = pedzel(c), im = g.createImageData(c.width, c.height), d = new Uint32Array(im.data.buffer), W = Array.from({ length: 16 }, (_, i) => piksel(m, i & 3, i >> 2)); for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) d[i++] = W[(y & 3) << 2 | x & 3]; g.putImageData(im, 0, 0); MIESZANKI.set(kl, c); return c;
  }
  const kafle = (g, c, x, y, w, h) => { for (let j = 0; j < h; j += KAFEL[1]) for (let i = 0; i < w; i += KAFEL[0]) { const a = Math.min(KAFEL[0], w - i), b = Math.min(KAFEL[1], h - j); g.drawImage(c, x & 3, y & 3, a, b, x + i, y + j, a, b); } };
  const p = (g, k, x, y, w, h) => { const b = barwa(k); if (w === undefined) w = 1; if (h === undefined) h = 1; if (typeof b === 'string') { g.fillStyle = b; g.fillRect(x, y, w, h); } else kafle(g, b, x, y, w, h); };
  const obrazek = (...w) => { const c = plotnoN(Math.max(...w.map(r => r.length)), w.length), g = pedzel(c); w.forEach((r, y) => [...r].forEach((z, x) => { if (K[z]) p(g, z, x, y); })); return c; };
  const blask = (g, x, y, r, kol, X, Y, W, Hh) => { const q = g.createRadialGradient(x, y, 0, x, y, r); kol.forEach((k, i) => q.addColorStop(i / (kol.length - 1), K[k] || k)); g.fillStyle = q; g.fillRect(X || 0, Y || 0, W || 40, Hh || 32); };
  const los = z => { let s = z >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], raster = (x, y, a) => (B4[(y & 3) * 4 + (x & 3)] + .5) / 16 < a;      // siatka 4 x 4 jak w salonie: czy ten piksel ma się zapalić, gdy światła jest a (od 0 do 1)
  const kolo = (g, k, x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * .6 - j * j)); p(g, k, x - w, y + j, 2 * w + 1, 1); } };

  // ------------------------------------------------------------ sceny w oknach projektów: 40 x 32 piksele, rysunek własny
  const krowaGlowa = obrazek(
    '......s..............s......',
    '.....sh..............hs.....',
    '.....shs...bbbbb....shs.....',
    '......shllbbbbbbbbllhs......',
    '.kkkk.llllbbbbbbbbbbbb.bbbb.',
    'kllllllllllllbbbbbbbbbbbbbbb',
    'klEEElllllllllbbbbbbbbbEEEbb',
    '.kllllllllllllbbbbbbbbbbbbb.',
    '......lllllllllbbbbbbbb.....',
    '......lllllllllbbbbbbbb.....',
    '......llllllllllbbbbbbb.....',
    '......llllllllllbbbbbbb.....',
    '......kllllllllllbbbbbb.....',
    '.......lllllllllllbbbb......',
    '.......klllllllllllbbb......');
  const krowaPysk = obrazek(
    '....EEEEEEEEEEEEEEE.....',
    '..EEEEEEEEEEEEEEEEEEE...',
    '.EEEEEEEEEEEEEEEEEEEEE..',
    '.EEHHEEEEEEEEEEEEHHEEE..',
    '.EEHHEEEEEEEEEEEEHHEEE..',
    '.EEEEEEEEEEEEEEEEEEEEE..');
  const krowaZuchwa = obrazek(
    '.EEEEHHHHHHHHHHHHEEEE...',
    '..EEEEEEEEEEEEEEEEEE....',
    '....EEEEEEEEEEEEEE......');
  const kaczka = obrazek(
    '......uuuu....',
    '.....uuuuuu...',
    '....uuuuuuuu..',
    '....u0uuuuuu..',
    '.qqquuuuuuuu..',
    'qqqqquuuuuut..',
    '.pppuuuuuut...',
    '....tuuuutt..t',
    '...uuuuuuuuttt',
    '..uuuuuuuuuuut',
    '..uuuuttuuuuut',
    '..tuuuuttttut.',
    '..ttuuuuuuttt.',
    '...ttttttttt..',
    '....ssssss....');
  const kula = obrazek('..kkkk..', '.llllkk.', 'llllllkj', 'llllllkj', 'lllllkkj', 'kllllkjj', '.kkkkjj.', '..jjjj..');
  const kotSiedzi = obrazek(
    '....1........1..........',
    '....11......11..........',
    '....111....111..........',
    '....1111111111..........',
    '...111111111111.........',
    '...111111111111.........',
    '...111111111111.........',
    '...111111111111.........',
    '...111111111111.........',
    '....1111111111..........',
    '.....11111111...........',
    '......1111111...........',
    '.....111111111..........',
    '....11111111111.........',
    '....111111111111........',
    '....1111111111111.......',
    '....1111111111111.......',
    '....11111111111111......',
    '....11111111111111......',
    '....11.11111111111......',
    '....11.111111111111.....',
    '....11.111111111111.....',
    '....11.11.111111111.....',
    '...1111111111111111.....');
  const ramiarz = obrazek(
    '...bbbbb....',
    '..bbbbbbbf..',
    '..bbbbbbbf..',
    '..bbbbbbbbf.',
    '..bbbbbbb...',
    '...bbbbbb...',
    '....bbb.....',
    '...bbbbb....',
    '.bbbbbbbbf..',
    'bbbbbbbbbbf.',
    'bbbbbbbbbb..',
    'bbbbbbbbbb..',
    '.bbbbbbbb...',
    '.bbbbbbbb...',
    '.bbbbbbbb...',
    '.bbbbbbbb...',
    '..bbbbbbb...',
    '..bbbbbbb...',
    '..bbbbbbb...',
    '..bbbbbbb...',
    '.bbbbbbbb...');
  function pejzaz(g, x, y, w, h) { p(g, 'r', x, y, w, h); p(g, 'q', x, y, w, 1); p(g, 'k', x + w - 4, y + 2, 2, 2); const d = Math.round(h * .55); p(g, '4', x, y + d, w, h - d); p(g, '3', x + 1, y + d - 1, Math.round(w * .4), 1); p(g, 'x', x, y + h - Math.round(h * .28), w, Math.round(h * .28)); }
  function rama(g, x, y, w, h, k, j, wn) { p(g, k, x, y, w, h); p(g, j, x, y, w, 1); p(g, j, x, y, 1, h); wn(g, x + 2, y + 2, w - 4, h - 4); }
  const naroznik = (g, k, x, y) => { p(g, k, x, y, 5, 2); p(g, k, x + 3, y, 2, 5); };
  function plyta(g, x, y, n, wierzch, lewy, prawy) {      // płyta w rzucie izometrycznym, jak bazy na mapie gry
    for (let j = 0; j <= n; j++) { const w = 2 * (n - j) + 1; p(g, lewy, x - w, y + j + 1, w, 2); p(g, prawy, x, y + j + 1, w, 2); }
    for (let j = -n; j <= n; j++) { const w = 2 * (n - Math.abs(j)) + 1; p(g, wierzch, x - w, y + j, w * 2, 1); }
  }

  const ciemno = () => H.classList.contains('zgaszone');
  const SCENY = {
    'pracownia-ram': {                           // ściana z ramami i próbkami narożników; ktoś przymierza złotą ramę do obrazu
      rysuj(g, s) {
        blask(g, 26, 3, 34, ['k', 'j', 'i', 'h', 'g']);
        rama(g, 1, 6, 10, 9, 'd', 'f', pejzaz); rama(g, 1, 17, 5, 7, 's', 't', (g, x, y, w, h) => { p(g, 'z', x, y, w, h); p(g, 'x', x, y + h - 1, w, 1); }); rama(g, 7, 17, 5, 7, 'w', 'x', (g, x, y, w, h) => { p(g, 'l', x, y, w, h); p(g, 'I', x, y + 1, w, 1); });
        p(g, 'e', 1, 0, 38, 1); ['o', 'x', 't', '4', 'b', 'p'].forEach((k, i) => naroznik(g, k, 2 + i * 6, 0));
        pejzaz(g, 25, 9, 9, 8);
        const a = s.poza === 0 ? [-2, -3] : s.poza === 1 ? [-1, -1] : [0, 0], X = 23 + a[0], Y = 7 + a[1];
        p(g, 's', X, Y, 13, 2); p(g, 's', X, Y + 10, 13, 2); p(g, 's', X, Y, 2, 12); p(g, 's', X + 11, Y, 2, 12); p(g, 'u', X, Y, 13, 1); p(g, 't', X, Y, 1, 12); p(g, 't', X + 1, Y + 10, 11, 1); p(g, 'b', X, Y + 12, 13, 1);
        const gl = s.poza === 2 ? 11 : 12, y0 = 6; g.drawImage(ramiarz, 0, 0, 12, 8, gl, y0, 12, 8); g.drawImage(ramiarz, 0, 8, 12, 13, 11, y0 + 8, 12, 13);      // odchyla głowę, żeby zobaczyć
        [[14, 3], [18, 8]].forEach(q => { const n = X - 19; for (let i = 0; i <= n; i++) p(g, 'b', 20 + i, Math.round(q[0] + (Y + q[1] - q[0]) * i / n), 1, 3); });
        p(g, 'f', 0, 26, 40, 1); p(g, 'e', 0, 27, 40, 1); p(g, 'd', 0, 28, 40, 4); p(g, 'c', 0, 30, 40, 1); p(g, 'j', 25, 25, 10, 1); p(g, 't', 2, 25, 8, 1); p(g, 'I', 36, 23, 2, 3); p(g, 'b', 36, 22, 2, 1);
      },
    },
    'ostatnia-brama': {                          // ciemny pokój i wielki monitor: złota i czerwona baza, a między nimi trasa, po której lata statek. Gra człowiek w słuchawkach, obok siedzi bot
      rysuj(g, s) {
        const L = s.blysk, kr = ['x', 'y', 'G'][L], baza = (x, y, a, b, c) => { plyta(g, x, y, 2, a, b, c); p(g, 'l', x - 2, y - 2, 4, 2); p(g, 'D', x, y - 2, 2, 2); p(g, 'l', x - 1, y - 3, 2, 1); };
        p(g, '0', 0, 0, 40, 32); blask(g, 20, 10, 27 + L * 3, [['w', 'w', 'v', 'v', '#0a0f1c'], ['x', 'x', 'w', 'v', '#0a0f1c'], ['y', 'y', 'x', 'w', '#0d1420']][L]);
        p(g, '0', 1, 0, 38, 22); blask(g, 20, 9, 22, [['y', 'y', 'x', 'x', 'w'], ['F', 'y', 'y', 'x', 'x'], ['l', 'G', 'F', 'y', 'x']][L], 2, 1, 36, 20);
        [[11, 5], [24, 4], [30, 2], [35, 14], [3, 10], [27, 16], [16, 2]].forEach((q, i) => p(g, i % 3 ? 'z' : 'l', q[0], q[1])); kolo(g, 'E', 5, 3, 2); p(g, 'l', 4, 2);
        const luk = t => [14 + 12 * t, 9 - t - Math.sin(Math.PI * t) * 4].map(Math.round); for (let i = 0; i < 7; i++) p(g, 'l', ...luk(i / 6));
        baza(9, 10, 'u', 't', 's'); baza(31, 8, 'q', 'I', 'H'); const st = s.statek % 9; if (st < 6) { const q = luk((st + .5) / 6); p(g, 'l', q[0] - 1, q[1] - 1, 4, 2); p(g, 'q', q[0] - 3, q[1] - 1, 2, 1); }
        p(g, kr === 'G' ? 'y' : kr, 0, 23, 40, 1); p(g, 'x', 0, 24, 40, 1); p(g, 'w', 0, 25, 40, 1); p(g, 'v', 0, 26, 40, 6);
        const x = 19; p(g, '0', x - 3, 12, 7, 10); p(g, '0', x - 4, 13, 9, 8); p(g, '0', x - 2, 21, 5, 11); [22, 22, 23, 23, 23, 24, 24, 25, 26, 28].forEach((y, i) => [x + 2 + i, x - 2 - i].forEach(X => { p(g, '0', X, y, 1, 32 - y); if (i) p(g, kr, X, y); }));      // głowa i ramiona, na nich światło z ekranu
        p(g, 'p', x - 3, 11, 7, 1); [x - 4, x + 4].forEach(X => p(g, 'p', X, 12)); [x - 5, x + 5].forEach(X => p(g, 'p', X, 13, 1, 2)); p(g, 'q', x - 6, 15, 2, 4); p(g, 'q', x + 5, 15, 2, 4); p(g, 'r', x - 6, 15, 1, 2);
        p(g, '0', 30, 14, 9, 11); p(g, 'D', 31, 15, 7, 4); p(g, 'b', 32, 16, 5, 2); p(g, L ? 'G' : 'F', 33, 16, 1, 2); p(g, L ? 'G' : 'F', 35, 16, 1, 2); p(g, 'C', 34, 13, 1, 2); p(g, L ? 'I' : 'H', 33, 11, 3, 2); p(g, 'C', 31, 20, 7, 4); p(g, 'D', 31, 20, 7, 1); p(g, 'I', 33, 22); p(g, 'u', 35, 22);
      },
    },
    krowodrza: {                                 // krowa wygląda przez okno z łokciami na poduszce, za nią mapa
      rysuj(g, s) {
        blask(g, 14, 0, 40, ['k', 'j', 'i', 'h', 'g']);
        p(g, 'c', 1, 2, 17, 19); p(g, 'e', 1, 2, 17, 1); p(g, '3', 2, 3, 15, 17);
        [[3, 4, 3, 3], [8, 4, 4, 2], [13, 5, 3, 3], [3, 9, 4, 3], [9, 8, 3, 3], [3, 14, 3, 4], [13, 10, 3, 3], [8, 15, 4, 3], [13, 16, 3, 3]].forEach((b, i) => p(g, i % 3 ? 'o' : 'p', b[0], b[1], b[2], b[3]));
        p(g, '6', 7, 3, 1, 17); p(g, '6', 2, 13, 15, 1); p(g, '6', 12, 3, 1, 10); p(g, 'y', 2, 18, 4, 2); p(g, 'y', 5, 19, 6, 1); p(g, 'u', 9, 10, 3, 3); p(g, 'b', 10, 11);
        const ox = 11, oy = 3; g.drawImage(krowaGlowa, ox, oy); if (s.ucho) { blask(g, 14, 0, 40, ['k', 'j', 'i', 'h', 'g'], ox + 23, oy + 5, 5, 4); p(g, 'b', ox + 22, oy + 3, 4, 2); p(g, 'b', ox + 23, oy + 1, 4, 2); p(g, 'E', ox + 24, oy + 2, 2, 1); }
        g.drawImage(krowaPysk, ox + 3, oy + 14); g.drawImage(krowaZuchwa, ox + 3 + (s.zuje || 0), oy + 20 + (s.zuje ? 1 : 0)); if (s.zuje) p(g, 'E', ox + 6, oy + 20, 15, 1);
        const oko = (x, y) => { if (s.mruga) { p(g, 'b', x, y + 2, 4, 1); return; } p(g, 'l', x, y, 4, 4); p(g, '0', x + 1 + (s.patrzy || 0), y, 2, 4); p(g, 'l', x + 1 + (s.patrzy || 0), y); };
        oko(ox + 8, oy + 8); oko(ox + 17, oy + 8);
        p(g, 'l', 10, 28, 30, 4); p(g, 'z', 10, 28, 30, 1); for (let i = 0; i < 6; i++) p(g, 'y', 12 + i * 5, 29, 2, 3); p(g, 'l', 15, 26, 7, 3); p(g, 'b', 12, 26, 3, 3); p(g, 'l', 29, 26, 6, 3); p(g, 'b', 35, 26, 3, 3);
      },
    },
    salon: {                                     // to samo okno co nasze: kanapa, kula, wielka kaczka
      rysuj(g, s) {
        blask(g, 19, 6, 34, ['7', '6', '5', '4', '3', '3']);
        rama(g, 3, 3, 8, 9, 's', 't', (g, x, y, w, h) => { p(g, 'j', x, y, w, h); p(g, 'e', x + 1, y + 1, 2, 3); p(g, 'x', x + 1, y + 4, 2, 1); }); rama(g, 28, 1, 8, 7, 'e', 'h', (g, x, y, w, h) => { p(g, 'z', x, y, w, h); p(g, '5', x, y + 2, w, 1); });
        p(g, 'b', 18, 0, 1, 3); g.drawImage(kula, 15, 3);
        p(g, 'f', 0, 27, 40, 1); p(g, 'e', 0, 28, 40, 4); p(g, 'd', 0, 30, 40, 1);
        for (let i = 0; i < 3; i++) { const x = 1 + i * 8; p(g, 'p', x, 15, 7, 6); p(g, 'q', x + 1, 14, 5, 1); p(g, 'q', x, 15, 2, 1); p(g, 'o', x + 6, 16, 1, 5); p(g, 'o', x, 20, 7, 1); p(g, 'q', x, 21, 7, 2); p(g, 'r', x + 1, 21, 4, 1); p(g, 'p', x, 23, 7, 1); p(g, 'o', x, 24, 7, 2); p(g, 'n', x + 7, 16, 1, 10); } p(g, 'b', 2, 26, 21, 1); p(g, 'b', 2, 27, 1, 1); p(g, 'b', 22, 27, 1, 1); p(g, 'd', 3, 17, 5, 4); p(g, 'e', 3, 17, 5, 1); p(g, 'c', 17, 18, 5, 3); p(g, 'd', 17, 18, 5, 1);
        p(g, 'j', 25, 26, 13, 3); p(g, 'h', 25, 28, 13, 1); g.drawImage(kaczka, 24, 11); if (s.kwak) { p(g, '4', 24, 15, 4, 3); p(g, 'q', 23, 14, 5, 2); p(g, 'b', 24, 16, 4, 1); p(g, 'p', 24, 17, 4, 1); }
        if (ciemno()) { p(g, 'rgb(12 17 34 / .72)', 0, 0, 40, 32); blask(g, 4, 20, 13, ['rgb(255 190 100 / .55)', 'rgb(200 110 40 / .25)', 'rgb(200 110 40 / 0)']); p(g, 'k', 2, 17, 3, 7); }      // stoisz w tym pokoju, więc gdy zgasisz światło, gaśnie też tam
        const f = s.nuta % 4; [[21, 9, 'k'], [23, 5, 'E']].forEach((n, i) => { const k = (f + i * 2) % 4; if (k < 3) { const x = n[0] + k * 2, y = n[1] - k * 2 + 2; p(g, n[2], x, y + 2, 2, 1); p(g, n[2], x + 1, y - 1, 1, 3); p(g, n[2], x + 2, y - 1, 1, 1); } });
        [['4', 1, 25, 2, 7], ['5', 0, 23, 1, 9], ['6', 3, 24, 1, 8], ['5', 5, 27, 1, 5], ['6', 6, 26, 2, 1], ['6', 2, 22, 1, 3]].forEach(l => p(g, ...l));
      },
    },
  };

  SCENY.inna = {                                 // projekt bez własnej sceny: ktoś siedzi po nocy przy biurku. Nowy wiersz w warsztat.txt sam dostaje zapalone okno
    rysuj(g) {
      blask(g, 27, 10, 34, ['k', 'j', 'h', 'f', 'e']); rama(g, 3, 3, 9, 8, 'd', 'f', pejzaz); p(g, 'd', 26, 4, 13, 1); [['n', 27, 4], ['3', 29, 5], ['w', 31, 3], ['s', 33, 4], ['o', 36, 3]].forEach(k => p(g, k[0], k[1], 4 - k[2] + 0, 2, k[2]));
      g.drawImage(czytelnik, 0, 0, 9, 10, 9, 13, 9, 10); p(g, 'b', 17, 20, 6, 2); p(g, 'f', 0, 23, 40, 1); p(g, 'd', 0, 24, 40, 8); p(g, 'c', 0, 27, 40, 1); p(g, 'A', 22, 21, 9, 2); p(g, 'A', 29, 13, 2, 9); p(g, 'z', 28, 14, 1, 7); p(g, 'b', 36, 14, 1, 9); p(g, '4', 32, 11, 7, 3); p(g, 'l', 33, 14, 5, 1); p(g, 'I', 3, 20, 3, 3);
    },
  };

  // ------------------------------------------------------------ zwykłe okna: ciemniejsze niż projekty, kilka ma drobne życie
  const tancza = obrazek('..bb.....bbb..', '.bbbb....bbb..', '.bbb.....bbb..', '..b.......b...', '.bbbb...bbbbb.', 'bbbbbbbbbbbbbb', 'bbbbb..bbbbbbb', '.bbb....bbbbb.', '.bbb....bbbbb.', '.bbbb...bbbb..', 'bbbbbb..bbbb..', 'bbbbbbb.bbbb..', 'bbbbbbb.bb.bb.', '..b.b...bb.bb.', '..b.b...bb.bb.', '..b.bb..bb.bbb');
  const idzie = obrazek('...eee....', '..eeeee...', '..eeeee...', '...eee....', '..eeeee...', '.eeeeeee..', '.eeeeeee..', '.eeeeeee..', '.eeeeeee..', '..eeeeee..', '..eeeee...', '..eeeee...', '..eeeee...', '..ee.ee...', '..ee.ee...', '.ee...ee..', '.ee...ee..', '.ee...eee.');
  const czytelnik = obrazek('....bbb.......', '...bbbbb......', '...bbbbb......', '...bbbb.......', '..bbbbb.......', '.bbbbbbb......', '.bbbbbbbb.jj..', '.bbbbbbbbbbj..', '.bbbbbbbbb.jj.', '.bbbbbbbb.....', '.bbbbbbbbbbb..', '.bbbbbbbbbbb..', '........bbbb..', '.........bbb..', '.........bbb..', '.........bbbb.');
  const pies = obrazek('..b......b....', '.bbb....bbb...', '.bbbbbbbbbb...', 'bbbbbbbbbbbb..', 'bbbbbbbbbbbb..', 'bb.bbbbbb.bb..', '.b.bbbbbb.b...', '...bbbbbb.....', '...bbbbbb.....', '....bbbb......', '...bbbbbb.....', '..bbbbbbbb....', '..bbbbbbbb....', '..bbbbbbbb....', '..bb.bb.bb....');
  const faldy = (g, k) => { for (let i = 0; i < 40; i++) p(g, k[i % k.length], i, 0, 1, 32); }, pokoj = (g, k, x, y) => blask(g, x, y, 34, k);      // zasłona w pionowe fałdy, ściana w świetle lampy
  const ZWYKLE = {
    ciemne(g, s) { p(g, K.v, 0, 0, 40, 32); for (let y = 0; y < 32; y++) { p(g, '#16213d', 27 - (y >> 1), y, 7, 1); p(g, '#16213d', 37 - (y >> 1), y, 2, 1); } if (s.r > .5) { p(g, '0', 5, 26, 6, 6); [[7, 14, 1, 12], [4, 17, 2, 4], [9, 15, 2, 5], [6, 11, 2, 4], [10, 20, 2, 3]].forEach(l => p(g, '0', ...l)); } },
    firana(g, s) { p(g, K.v, 0, 0, 40, 32); const d = Math.floor(3 + s.r * 9); for (let x = 0; x < 40; x++) if (x < 20 - d / 2 || x > 19 + d / 2) p(g, x % 4 === 0 ? '#27375c' : x % 4 === 2 ? '#1b2848' : '#202f51', x, 0, 1, 27 + (x % 6 < 3 ? 1 : 0)); p(g, '#27375c', 0, 0, 40, 2); },
    zaslonieta(g, s) { faldy(g, s.r > .5 ? ['#1d2b26', '#243a30', '#1a2622', '#20332b'] : ['#2b1c22', '#3a2428', '#26191f', '#33202a']); p(g, '0', 19, 0, 1, 32); },
    swiatloZaZaslona(g, s) { const k = s.r > .66 ? ['f', 'g', 'h', 'g'] : s.r > .33 ? ['n', 'o', 'p', 'o'] : ['4', '5', '6', '5']; faldy(g, k); p(g, 'j', 19 + (s.r * 30 % 3 | 0), 0, 1, 32); const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, 'rgb(40 24 15 / 0)'); q.addColorStop(1, 'rgb(40 24 15 / .55)'); g.fillStyle = q; g.fillRect(0, 0, 40, 32); },
    roleta(g) { pokoj(g, ['j', 'h', 'g'], 30, 26); p(g, 'e', 26, 18, 9, 1); p(g, 'b', 30, 19, 1, 13); p(g, 'k', 28, 12, 5, 6); [[6, 20, 1, 12], [3, 22, 3, 4], [8, 19, 3, 5], [5, 17, 2, 5], [9, 25, 3, 3]].forEach(l => p(g, '2', ...l)); p(g, 'b', 4, 28, 6, 4); for (let y = 0; y < 15; y++) p(g, y % 3 === 2 ? 'f' : y % 3 ? 'h' : 'i', 0, y, 40, 1); p(g, 'e', 0, 15, 40, 1); p(g, 'b', 34, 16, 1, 6); p(g, 'b', 33, 22, 3, 1); },
    telewizor(g, s) { const L = s.blysk || 0; p(g, '0', 0, 0, 40, 32); blask(g, 33, 18, 28 + L * 4, L ? ['z', 'y', 'x', 'w', '#0d1420'] : ['y', 'x', 'w', '#0d1420']); p(g, 'b', 33, 10, 2, 13); p(g, L ? 'l' : 'z', 32, 11, 1, 11); p(g, 'b', 30, 24, 8, 8); p(g, '0', 4, 21, 17, 11); p(g, '0', 3, 19, 4, 13); kolo(g, '0', 10, 17, 3); kolo(g, '0', 17, 18, 2); p(g, L ? 'y' : 'x', 13, 15, 1, 4); p(g, L ? 'y' : 'x', 19, 17, 1, 3); },
    cien(g, s) { pokoj(g, ['i', 'h', 'g', 'f'], 20, 4); if (s.x !== undefined && s.x !== null) g.drawImage(idzie, s.x, (s.x + 60) % 6 < 3 ? 11 : 10, 13, 26); for (let x = 0; x < 40; x++) if (x % 4 === 0) p(g, 'rgb(240 190 118 / .5)', x, 0, 1, 29); else if (x % 4 === 2) p(g, 'rgb(85 50 27 / .16)', x, 0, 1, 29); p(g, 'i', 0, 0, 40, 2); for (let x = 0; x < 40; x++) p(g, 'i', x, 28 + (x % 6 < 3 ? 1 : 0)); },
    taniec(g, s) { pokoj(g, ['j', 'i', 'g', 'f', 'e'], 30, 4); p(g, 'b', 30, 0, 1, 4); p(g, 'o', 27, 4, 7, 2); p(g, 'k', 28, 6, 5, 1); p(g, 'd', 9, 7, 7, 9); p(g, 'r', 10, 8, 5, 7); p(g, 'o', 10, 12, 5, 3); p(g, 'd', 0, 30, 40, 2); g.drawImage(tancza, 23 + (s.krok === 1 ? 1 : s.krok === 3 ? -1 : 0), 14 + (s.krok % 2 ? 1 : 0)); p(g, 'b', 2, 20, 8, 10); p(g, 't', 3, 21, 6, 3); p(g, 'e', 3, 26, 6, 3); },
    czyta(g) { pokoj(g, ['j', 'h', 'f', 'e'], 28, 7); for (let j = 0; j < 3; j++) { p(g, 'd', 0, 7 + j * 8, 13, 1); const r = los(5 + j); for (let x = 0; x < 12; x += 1) if (r() > .16) p(g, ['n', '3', 'w', 's', 'd', 'H'][Math.floor(r() * 6)], x, 2 + j * 8 + Math.floor(r() * 2), 1, 5); } p(g, 'b', 34, 9, 1, 22); p(g, 'k', 30, 5, 8, 4); p(g, 'j', 31, 4, 6, 1); p(g, '3', 15, 15, 5, 16); p(g, '3', 15, 24, 16, 7); p(g, '4', 15, 15, 5, 1); g.drawImage(czytelnik, 18, 12); p(g, 'b', 31, 30, 7, 1); },
    rosliny(g) { pokoj(g, ['l', 'E', 'E', '#a8485f', 'H', 'm'], 20, 2); p(g, 'b', 4, 1, 32, 1); p(g, 'l', 6, 2, 28, 1); p(g, 'b', 0, 17, 40, 1); [[3, 9, 8], [12, 6, 7], [21, 10, 8], [31, 7, 7], [5, 23, 6], [15, 20, 9], [27, 22, 8]].forEach((r, i) => { const y0 = r[1] < 15 ? 17 : 32; p(g, '0', r[0] + 1, y0 - 3, 4, 3); for (let k = 0; k < 5; k++) { const a = -1.2 + k * .6; for (let t = 1; t < y0 - r[1] - 2; t += 1) p(g, k % 2 ? '0' : '1', Math.round(r[0] + 3 + Math.sin(a) * t * .8), Math.round(y0 - 3 - Math.cos(a) * t), 1 + (t % 3 === 0 ? 1 : 0), 1); } }); },
    kuchnia(g, s) { pokoj(g, ['k', 'D', 'C', 'B'], 21, 6); p(g, 'B', 0, 2, 13, 9); p(g, 'D', 1, 3, 5, 7); p(g, 'D', 7, 3, 5, 7); p(g, 'B', 29, 2, 11, 9); p(g, 'D', 30, 3, 4, 7); p(g, 'D', 35, 3, 4, 7); p(g, 'b', 21, 0, 1, 4); p(g, '4', 18, 4, 7, 2); p(g, 'l', 19, 6, 5, 1); p(g, 'B', 0, 23, 40, 9); p(g, 'D', 0, 22, 40, 1); p(g, 'I', 28, 18, 7, 4); p(g, 'b', 27, 19, 9, 1); const f = (s.para || 0) % 3; [[30, 14 - f], [32, 11 - f], [31, 8 - f]].forEach(q => { if (q[1] > 4) p(g, 'l', q[0], q[1], 1, 2); }); g.drawImage(idzie, 0, 0, 10, 12, 13, 11, 10, 12); },
    remont(g) { pokoj(g, ['l', 'j', 'h', 'g', 'f'], 21, 6); p(g, 'b', 21, 0, 1, 4); p(g, 'l', 20, 4, 3, 3); [[0, 8], [1, 9], [2, 7]].forEach(q => p(g, 'k', 0, 10 + q[0] * 5, q[1], 4)); for (let i = 0; i < 24; i++) { p(g, 'b', 27 - (i >> 2), 8 + i, 1, 1); p(g, 'b', 31 + (i >> 2), 8 + i, 1, 1); if (i % 5 === 2) p(g, 'b', 27 - (i >> 2), 8 + i, 5 + (i >> 2) * 2, 1); } p(g, 'b', 26, 7, 6, 1); p(g, 'x', 7, 26, 7, 6); p(g, 'z', 7, 26, 7, 1); p(g, 'b', 15, 24, 1, 8); p(g, 'D', 13, 22, 5, 2); },
    pies(g, s) { pokoj(g, ['i', 'g', 'f', 'e'], 28, 5); p(g, 'n', 0, 0, 6, 32); p(g, 'o', 2, 0, 1, 32); p(g, 'n', 35, 0, 5, 32); p(g, 'o', 37, 0, 1, 32); g.drawImage(pies, 11, 17); p(g, 'k', 14, 20); p(g, 'k', 19, 20); p(g, 'H', 16, 24, 2, s.zieje ? 3 : 1); p(g, 'b', 27, 6, 1, 26); p(g, 'j', 24, 3, 7, 4); },
    gasnie(g, s) { if (!s.jest) { ZWYKLE.ciemne(g, { r: 0 }); return; } pokoj(g, ['j', 'h', 'g', 'f'], 12, 4); p(g, 'b', 12, 0, 1, 3); p(g, 'q', 8, 3, 9, 3); p(g, 'k', 9, 6, 7, 1); p(g, 'd', 23, 7, 11, 9); p(g, 'x', 24, 8, 9, 7); p(g, '4', 24, 12, 9, 3); p(g, 'd', 20, 23, 17, 9); p(g, 'c', 20, 27, 17, 1); p(g, '3', 5, 20, 1, 12); p(g, '3', 3, 21, 5, 2); p(g, '4', 2, 24, 7, 2); },
    akwarium(g, s) { p(g, '0', 0, 0, 40, 32); blask(g, 20, 17, 26, ['F', 'x', 'w', '#0d1420']); p(g, 'b', 6, 8, 28, 2); p(g, 'x', 7, 10, 26, 14); p(g, 'y', 7, 10, 26, 3); p(g, 'F', 7, 10, 26, 1); p(g, 's', 7, 22, 26, 2); [[10, 15, 1, 7], [11, 17, 1, 5], [28, 13, 1, 9], [27, 16, 1, 6], [30, 18, 1, 4]].forEach(l => p(g, '6', ...l)); const x = 13 + (s.ryba || 0); p(g, 'q', x, 15, 3, 2); p(g, 'r', x + 3, 14, 1, 1); p(g, 'r', x + 3, 17, 1, 1); p(g, 'u', 24 - (s.ryba >> 1 || 0), 19, 2, 1); p(g, 'b', 5, 24, 30, 2); p(g, '0', 7, 26, 26, 6); },
    choinka(g, s) { pokoj(g, ['h', 'g', 'f', 'e'], 15, 12); p(g, 'd', 27, 6, 9, 8); p(g, 'x', 28, 7, 7, 6); p(g, 'l', 30, 9, 3, 1); p(g, 'd', 26, 21, 13, 11); p(g, 'c', 26, 26, 13, 1); p(g, 'e', 25, 20, 15, 1); p(g, 'I', 29, 17, 4, 3); p(g, 'l', 31, 17, 1, 3); p(g, '5', 35, 15, 3, 5); for (let i = 0; i < 22; i++) { const w = 1 + (i % 7) + Math.floor(i / 7) * 2; p(g, i % 7 > 4 ? '3' : '4', 15 - w, 6 + i, w * 2 + 1, 1); } p(g, 'd', 14, 28, 3, 4); p(g, 'u', 14, 3, 3, 3); p(g, 'l', 15, 4); [[14, 9], [12, 13], [17, 12], [11, 18], [16, 17], [19, 19], [9, 25], [13, 23], [18, 24], [21, 26], [15, 27]].forEach((q, i) => p(g, (i + (s.lampki || 0)) % 3 === 0 ? 'l' : ['u', 'I', 'F'][i % 3], q[0], q[1])); p(g, 'o', 4, 28, 6, 4); p(g, 'u', 6, 28, 1, 4); p(g, 'x', 20, 29, 5, 3); p(g, 'l', 22, 29, 1, 3); },
    kot(g, s) { blask(g, 28, 4, 36, ['j', 'i', 'h', 'g']); p(g, 'b', 19, 0, 2, 32); g.drawImage(kotSiedzi, 6, 8); if (!s.mruga) { const d = s.patrzy || 0; p(g, 'u', 11 + d, 14, 2, 2); p(g, 'u', 17 + d, 14, 2, 2); } if (s.ogon) { p(g, '1', 22, 29, 7, 3); p(g, '1', 28, 26, 2, 4); } else { p(g, '1', 22, 29, 10, 3); p(g, '1', 31, 30, 3, 2); } p(g, 'p', 34, 26, 5, 6); p(g, 'o', 34, 26, 5, 1); [[36, 19, 1, 7], [34, 20, 2, 3], [37, 18, 2, 3], [35, 16, 2, 3]].forEach(l => p(g, '4', ...l)); p(g, 'I', 35, 15, 2, 2); p(g, 'I', 38, 17, 2, 2); },
  };
  // wąskie okna, 16 x 32
  const WASKIE = {
    ciemne(g) { p(g, K.v, 0, 0, 16, 32); for (let y = 0; y < 32; y++) p(g, '#16213d', 11 - (y >> 2), y, 3, 1); },
    lazienka(g) { blask(g, 8, 8, 24, ['z', 'y', 'x'], 0, 0, 16, 32); for (let y = 0; y < 32; y += 2) for (let x = (y >> 1) % 2; x < 16; x += 2) p(g, 'rgb(253 246 226 / .16)', x, y); p(g, 'w', 3, 26, 2, 6); p(g, 'w', 6, 24, 3, 8); p(g, 'w', 10, 28, 3, 4); },
    klatka(g, s) { if (s.jest === false) { WASKIE.ciemne(g); return; } blask(g, 8, 3, 30, ['j', 'g', 'f', 'e'], 0, 0, 16, 32); for (let i = 0; i < 6; i++) { p(g, 'd', i * 3, 27 - i * 3, 16, 1); p(g, 'c', i * 3, 28 - i * 3, 3, 14); } for (let i = 0; i < 6; i++) p(g, 'b', 1 + i * 3, 17 - i * 3, 1, 10); if (s.kto >= 0) { const x = 1 + s.kto * 3, y = 27 - s.kto * 3; p(g, 'I', x, y - 10, 3, 2); p(g, 'i', x, y - 8, 3, 1); p(g, '4', x - 1, y - 7, 5, 5); p(g, '5', x + 2, y - 7, 1, 5); p(g, 'a', x, y - 2, 1, 2); p(g, 'a', x + 2, y - 2, 1, 2); p(g, 'a', x - 5, y + 1, 3, 2); } },
    kuchenne(g) { blask(g, 8, 10, 22, ['k', 'h', 'f'], 0, 0, 16, 32); p(g, 'b', 8, 0, 1, 7); p(g, 'I', 5, 7, 7, 2); p(g, 'l', 6, 9, 5, 1); p(g, 'b', 0, 24, 16, 8); p(g, '5', 2, 19, 1, 5); p(g, '5', 1, 20, 3, 2); p(g, 't', 11, 21, 3, 3); },
    firana(g) { p(g, K.v, 0, 0, 16, 32); for (let x = 0; x < 16; x++) p(g, x % 4 === 0 ? '#27375c' : x % 4 === 2 ? '#1b2848' : '#202f51', x, 0, 1, 25 + (x % 6 < 3 ? 1 : 0)); },
  };

  // w zwykłym oknie świeci jedna mała lampa [x, y, zasięg, siła mroku], a reszta pokoju ciemnieje. Dzięki temu najjaśniejsze są projekty
  const LAMPA = { telewizor: [33, 16, 29, .7], cien: [20, 12, 27, .86], taniec: [31, 11, 27, .84], czyta: [32, 9, 28, .86], roleta: [30, 17, 27, .88], rosliny: [20, 4, 28, .86], swiatloZaZaslona: [20, 10, 30, .78], kuchnia: [21, 8, 24, .94], akwarium: [20, 16, 32, .6], remont: [21, 7, 24, .94], pies: [24, 10, 30, .8], gasnie: [12, 6, 28, .88], choinka: [15, 13, 28, .8], klatka: [8, 4, 26, .9], kuchenne: [8, 9, 20, .92], lazienka: [8, 8, 22, .9] };
  function mrok(g, l, w, zimno) {                // mnożenie, a nie ciemna farba: światło lampy z odległością robi się pomarańczowe, a nie szare
    const q = g.createRadialGradient(l[0], l[1], 4, l[0], l[1], l[2]), D = zimno ? [.05, .1, .26] : [.27, .13, .05]; [[0, 0], [.35, .42], [.7, .82], [1, 1]].forEach(z => q.addColorStop(z[0], 'rgb(' + D.map(d => Math.round(255 * (1 - z[1] * l[3] * (1 - d)))).join(' ') + ')')); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(0, 0, w, 32); g.globalCompositeOperation = 'source-over';
  }

  const zaczep = (f, q, bylo) => f ? f(...q, bylo || (() => {})) : bylo && bylo();      // miejsce, w którym pora roku może narysować coś po swojemu. Ostatni argument, dotad(), rysuje to, co było

  // ------------------------------------------------------------ układ bloku. Wszystko w pikselach salonu: x od lewego brzegu ekranu, y od góry ekranu w chwili, gdy blok stoi na samej górze
  const OW = 44, OH = 36, WW = 20, PIETER = 10, PARTER = 60, ULICA = 80, MARG = { l: 130, g: 70, p: 230, d: 110 };      // okno z ramą, wąskie okno, ile pięter nad parterem, wysokość parteru i ulicy, zapas płótna poza ekranem (widać go z pokoju)
  // Co jest do odkrycia na którym piętrze, od dachu po parter: „scena:miejsce” (0 to lewy brzeg szyby, 1 prawy). „a/b”: b wchodzi, gdy a ma wolne, bo choinka stoi tylko w święta.
  // Projekty i kot zajmują okna pierwsze, sceny stają obok nich. Nowa scena: rysunek w ZWYKLE, lampa w LAMPA, ruch w ZADANIA, a tutaj jej piętro. To rozkład zapasowy: gdy wczyta się sasiedzi.js, w oknach mieszkają ci, którzy są tam
  const PIETRA = ['choinka/czyta:0', '', 'taniec:1', 'cien:.5', 'gasnie:0 roleta:1', 'rosliny:.5', 'telewizor:0', 'akwarium:.5', 'remont:0 czyta:1', 'kuchnia:.5', 'pies:1'],
    LEWE = ['pies:0', 'telewizor:.5', 'czyta:0 swiatloZaZaslona:1', '', 'kuchnia:1', 'swiatloZaZaslona:0', 'taniec:1', 'gasnie:0', 'rosliny:1', 'telewizor:0', 'roleta:1'];
  const JASNE = ['taniec', 'cien', 'gasnie', 'pies', 'telewizor', 'czyta', 'roleta', 'rosliny', 'swiatloZaZaslona', 'kuchnia', 'akwarium', 'remont'], CIEMNE = ['firana', 'ciemne', 'zaslonieta', 'ciemne', 'firana', 'ciemne'];

  function kolumny(a, b) {                       // szerokie i wąskie okna na szerokość szyby, tak żeby odstępy były bliskie 9 pikselom
    const s = b - a; let naj = null; for (let n = 0; n < 2; n++) for (let m = 1; m < 12; m++) { const o = (s - m * OW - n * WW) / (m + n + 1); if (o < 5 || n && m < 2) continue; const k = Math.abs(o - 9) + n * 1.2; if (!naj || k < naj.k) naj = { k: k, m: m, n: n, o: o }; }
    if (!naj) return []; const w = []; for (let i = 0; i < naj.m; i++) { w.push(OW); if (i === 0 && naj.n) w.push(WW); } let x = a + naj.o; return w.map(sz => { const k = { x: Math.round(x), w: sz }; x += sz + naj.o; return k; });
  }
  function uklad(w, h, px, szyby) {
    const pion = w < h, gora = Math.ceil((pion ? 62 : 84) / px), S0 = szyby.filter(s => s.b > 30 && s.a < w - 30 && s.b - s.a > 40), Sz = S0.length ? S0 : [{ a: 0, b: w, d: h }], glowna = Sz[Sz.length - 1], boczna = Sz.length > 1 ? Sz[Sz.length - 2] : null, K0 = [], okna = [];
    let P = 51, e = 0, naj = 999; for (let i = 49; i < 55; i++) for (let j = -2; j < 13; j++) { const c = (h - gora - 9 - j) % i, k = Math.abs(c - 17) * .5 + Math.abs(i - 51) + Math.abs(j) * (pion ? .1 : .4) + (c < 9 || c > 27 || pion && j < 6 ? 50 : 0); if (k < naj) { naj = k; P = i; e = j; } }      // wysokość piętra wychodzi tak, żeby na starcie dolny rząd okien był wyraźnie ucięty: wtedy widać, że blok ciągnie się niżej
    const dach = gora + e, y0 = dach + 9, grunt = y0 + PIETER * P - 5 + PARTER, wys = grunt + ULICA;
    kolumny(glowna.a, glowna.b).forEach((k, i) => K0.push({ x: k.x, w: k.w, sz: glowna, nr: i }));
    let kraw = -MARG.l; if (boczna) { const n = Math.max(0, Math.floor((boczna.b - boczna.a - 16) / 53)); for (let i = 0; i < n; i++) K0.push({ x: Math.round(boczna.b - 9 - OW - i * 53), w: OW, sz: boczna, nr: n - 1 - i }); kraw = (n ? Math.round(boczna.b - 9 - OW - (n - 1) * 53) : Math.round(boczna.b)) - 11; } else for (let x = Math.round(glowna.a) - 9 - OW - 20; x > -MARG.l; x -= 53) K0.push({ x: x, w: OW, sz: null });
    for (let x = Math.round(glowna.b) + 24; x < w + MARG.p; x += 53) K0.push({ x: x, w: OW, sz: null });
    K0.sort((a, b) => a.x - b.x); const G0 = K0.filter(k => k.sz === glowna), kl = G0.find(k => k.w === WW) || G0[G0.length > 2 ? 1 : 0];      // pod wąskimi oknami jest klatka schodowa, więc tam są drzwi; na węższej szybie zajmują miejsce jednego okna na parterze
    for (let j = 0; j <= PIETER; j++) K0.forEach((k, i) => { if (j < PIETER || k !== kl) okna.push({ x: k.x, y: y0 + j * P + (j < PIETER ? 0 : 4), w: k.w, kol: i, rz: j, sz: k.sz, nr: k.nr, cale: !!k.sz && k.x >= 2 && k.x + k.w <= w - 2 }); });
    return { w: w, h: h, px: px, pion: pion, dach: dach, y0: y0, pietro: P, pieter: PIETER, grunt: grunt, wys: wys, zakres: wys - h, uciety: Math.floor((h - y0) / P), kraw: kraw, glowna: glowna, boczna: boczna, okna: okna, rzedy: Array.from({ length: PIETER + 1 }, (_, j) => okna.filter(o => o.rz === j)), gotowe: Array(PIETER + 1).fill(false),
      wejscie: { x: Math.round(kl ? kl.x + kl.w / 2 : (glowna.a + glowna.b) / 2) - 17, y: grunt - 47, w: 34, h: 47 }, szczeliny: G0.slice(1).map((k, i) => ({ x: G0[i].x + G0[i].w, w: k.x - G0[i].x - G0[i].w })) };
  }

  // gdzie mieszkają projekty: trzy pierwsze na pierwszym ekranie, reszta równo w dół bloku, na zmianę z prawej i z lewej, żeby każdy trzeba było znaleźć. W lewej szybie, między roślinami, mieszka tylko pierwszy
  function przydziel(U, ile) {
    const W = U.okna.filter(o => o.cale && o.w === OW && o.rz < PIETER), G = W.filter(o => o.sz === U.glowna), L = W.filter(o => o.sz === U.boczna && !o.rz).pop(), kol = [...new Set(G.map(o => o.x))].sort((a, b) => a - b), N = kol.length, zajete = [], wynik = []; if (!N || G.length <= ile) return null;
    const wez = (x, y) => { let naj = null, b = 99; G.forEach(o => { if (zajete.includes(o)) return; const k = Math.abs((N > 1 ? kol.indexOf(o.x) / (N - 1) : .5) - x) * .9 + Math.abs(o.rz - y) + zajete.filter(z => Math.abs(z.kol - o.kol) + Math.abs(z.rz - o.rz) === 1).length * .3; if (k < b) { b = k; naj = o; } }); zajete.push(naj); return naj; };
    if (L) { zajete.push(L); wynik[0] = L; } (L ? [null, [1, 0], [0, 2]] : [[0, 0], [1, 1], [0, 2]]).forEach((c, i) => { if (c && i < ile) wynik[i] = wez(c[0], c[1]); }); const kot = wez(L ? .5 : 0, 1);
    const n = ile - 3, od = Math.max(3, Math.min(Math.ceil((U.h - U.y0) / U.pietro), PIETER - Math.ceil(n / Math.max(1, N - 1)))); for (let i = 0; i < n; i++) wynik.push(wez([1, 0, .5][i % 3], od + (PIETER - 1 - od) * (n > 1 ? i / (n - 1) : .45)));
    return { projekty: wynik, kot: kot };
  }
  function zaludnij() {                          // reszta okien: sceny z PIETRA i LEWE na swoje piętra, ciemne pokoje i balkony między nimi. Na komputerze w każdym rzędzie zostaje choć jedno ciemne okno, żeby najjaśniejsze były projekty
    const m = przydziel(U, PR.length), r = los(31), B = (NOC.naBalkonach || ['pranie', 'rower', 'kwiaty', 'antena', 'rower', 'kwiaty', 'pranie']).slice(), zajete = o => o.pr || o.kot || o.jasne; let n = 0; U.pora = PORA.nazwa; U.zima = PORA.snieg; U.swieta = PORA.swieta; if (U.swieta) B.unshift('lampki'); U.sa = !!m;
    U.okna.forEach(o => { o.pr = o.balkon = null; o.kot = o.jasne = false; o.typ = ''; o.s = { r: r(), jest: true }; }); if (m) { m.projekty.forEach((o, i) => { o.pr = PR[i]; PR[i].o = o; }); if (m.kot) m.kot.kot = true; }
    [[U.glowna, PIETRA], [U.boczna, LEWE]].forEach(([sz, plan]) => { if (sz) U.rzedy.forEach((rz, j) => {
      const R = rz.filter(o => o.sz === sz && o.w === OW), miejsce = o => R.length > 1 ? R.indexOf(o) / (R.length - 1) : .5, ile = Math.max(1, R.length - (sz === U.glowna && R.length < 3 && !(j % 2) && R.some(zajete) ? 0 : 1));      // na telefonie, w dwóch kolumnach, sąsiad świeci obok projektu tylko co drugi rząd
      (plan[j] || '').split(' ').filter(Boolean).forEach(t => { const [co, gdzie] = t.split(':'), [a, b] = co.split('/'), W = R.filter(o => !zajete(o)); if (!W.length || R.length - W.length >= ile) return; const g = R.length === 2 && gdzie === '.5' ? j % 2 : gdzie, o = W.reduce((p, q) => Math.abs(miejsce(q) - g) < Math.abs(miejsce(p) - g) ? q : p); o.typ = b && !U.swieta ? b : a; o.jasne = true; });
    }); });
    new Set([U.glowna, U.boczna, null]).forEach(sz => U.okna.forEach(o => {
      if (o.sz !== sz || zajete(o)) return; if (o.w === WW) { o.typ = 'klatka'; o.jasne = true; o.s.jest = false; return; }
      if (!sz && r() < .3) { o.typ = JASNE[Math.floor(r() * JASNE.length)]; o.jasne = true; } else o.typ = CIEMNE[(o.kol * 5 + o.rz * 3 + (o.rz >> 1)) % CIEMNE.length];
      if (o.rz < PIETER && (o.kol * 2 + o.rz) % 3 === 1 && !o.jasne) o.balkon = B[n++ % B.length];
    })); if (SAS) SAS.zaludnij(U); if (NOC.naBalkonach) dobalkony([...new Set(B)].filter(t => (NOC.balkony || {})[t]));
  }
  function dobalkony(B) {                        // na telefonie widać dwie kolumny okien, więc balkony z tej pory trafiają też tam, gdzie ich zwykle nie ma: co dwa piętra, nie pod szalikiem babci i nie przy sznurku z praniem
    let n = 0; const wolne = o => o.sz && o.w === OW && !o.pr && !o.kot && !o.jasne && !o.balkon && o.rz < PIETER, L = U.okna.filter(o => o.sz && o.balkon), szal = U.okna.find(o => o.typ === 'babcia'); let ile = L.filter(o => o.balkon !== 'pusty').length, ost = 0;
    if (ile < 3 && B.length) U.okna.filter(wolne).sort((a, b) => a.rz - b.rz).forEach(o => { if (ile > 3 || o.rz < ost + 2 || L.some(q => q.rz === o.rz) || szal && o.x === szal.x && o.rz > szal.rz && o.rz < szal.rz + 3) return; o.balkon = B[n++ % B.length]; ost = o.rz; ile++; });
  }

  // ------------------------------------------------------------ to, co się nie zmienia: niebo, mur z ulicą i krzaki. Każde na swoim płótnie, bo przy przewijaniu jadą w różnym tempie
  const TEMPO = { niebo: .14, blok: 1, krzaki: 1.2 };      // o ile pikseli przesuwa się warstwa, gdy blok przesuwa się o jeden: miasto daleko prawie stoi, krzaki pod naszym oknem jadą szybciej
  function niebo(U) {
    const H1 = U.h + Math.ceil(U.zakres * TEMPO.niebo) + MARG.g + MARG.d, c = plotnoN(U.w + MARG.l + MARG.p, H1), g = pedzel(c), r = los(7), D = U.dach, A = -MARG.l, B = U.w + MARG.p, Z = H1 - MARG.g; g.translate(MARG.l, MARG.g);
    const wolne = (U.w * U.px - 340) / U.px, kx = Math.round(U.pion ? 84 / U.px + wolne / 2 : U.glowna.b - 26), ky = U.pion ? Math.round(36 / U.px) : Math.max(9, D - 15), NI = NOC.niebo || {}, mi = { lewo: A, prawo: B, gora: -MARG.g, dol: Z, dach: D, miasto: !!U.boczna, x: kx, y: ky }; U.ksiezyc = kx;
    zaczep(NI.tlo, [g, U, mi], () => { const n = g.createLinearGradient(0, -MARG.g, 0, D + 90); n.addColorStop(0, '#0b1122'); n.addColorStop(.4, '#14213f'); n.addColorStop(.62, '#243a68'); n.addColorStop(1, '#2f4a7c'); g.fillStyle = n; g.fillRect(A, -MARG.g, B - A, H1); });
    for (let i = 0; i < 150; i++) { const x = Math.floor(A + r() * (B - A)), y = Math.floor(-MARG.g + r() * (MARG.g + D + 60)), q = r(); if (Math.hypot(x - kx, y - ky) < 13 || i >= NI.gwiazdy) continue; p(g, q < .6 ? 'x' : q < .9 ? 'y' : 'l', x, y); if (q > .97) { p(g, 'x', x - 1, y); p(g, 'x', x + 1, y); p(g, 'x', x, y - 1); p(g, 'x', x, y + 1); } }
    if (!U.pion || wolne > 13) zaczep(NI.ksiezyc, [g, kx, ky, mi], () => { blask(g, kx, ky, 30, ['rgb(157 191 214 / .3)', 'rgb(86 136 196 / .12)', 'rgb(86 136 196 / 0)'], kx - 30, ky - 30, 60, 60); kolo(g, 'k', kx, ky, 5); kolo(g, 'j', kx + 1, ky + 1, 3); kolo(g, 'k', kx, ky, 3); kolo(g, '#182a50', kx - 3, ky - 2, 4); });      // na telefonie księżyc mieści się tylko między taśmą a nazwą sali
    zaczep(NI.zaMiastem, [g, U, mi]);
    if (U.boczna) {                              // z boku bloku widać daleki Kraków: dachy, komin i wieże
      const b = (x, y, w, k) => { p(g, k, x, y, w, Z - y); if (U.zima) p(g, 'x', x, y, w, 1); for (let j = y + 4; j < Z; j += 5) for (let i = x + 2; i < x + w - 2; i += 4) if (r() < .2) p(g, r() < .7 ? 's' : 'x', i, j, 2, 2); };
      for (let x = A; x < U.kraw; x += 18 + Math.floor(r() * 14)) b(x, D + 34 + Math.floor(r() * 26), 14 + Math.floor(r() * 16), '#1b2b52');
      const m = U.kraw - 24; p(g, '#16233f', m, D + 26, 7, 90); p(g, '#16233f', m + 1, D + 20, 5, 6); p(g, '#16233f', m + 2, D + 12, 3, 8); p(g, '#16233f', m + 3, D + 5, 1, 8); p(g, 't', m + 3, D + 10, 1, 1); p(g, '#16233f', m + 10, D + 34, 6, 90); p(g, '#16233f', m + 11, D + 29, 4, 5); p(g, '#16233f', m + 12, D + 25, 2, 4); p(g, '#16233f', m - 3, D + 50, 22, 60); p(g, 's', m + 3, D + 30, 1, 3); p(g, 's', m + 12, D + 38, 1, 2);
      for (let x = A - 6; x < U.kraw + 40; x += 15 + Math.floor(r() * 12)) b(x, D + 62 + Math.floor(r() * 26), 12 + Math.floor(r() * 14), '#142040');
    }
    zaczep(NI.dorysuj, [g, U, mi]); return c;
  }
  function mur(U) {                              // nad dachem i obok bloku płótno jest puste, bo tam widać niebo
    const c = plotnoN(U.w + MARG.l + MARG.p, U.wys + MARG.g + MARG.d), g = pedzel(c), r = los(11), D = U.dach, B = U.w + MARG.p, x0 = U.kraw, sz = B - x0, y1 = D + 2, PA = U.grunt - PARTER, kx = U.ksiezyc; g.translate(MARG.l, MARG.g);
    // korpus: płyty, pasy między piętrami, spoiny
    p(g, '#1b2d52', x0, y1, sz, U.grunt - y1);
    for (let j = 0; j < PIETER; j++) { const y = U.y0 + j * U.pietro; p(g, K.w, x0, y + OH + 1, sz, U.pietro - OH - 5); p(g, K.v, x0, y - 5, sz, 1); p(g, '#24417a', x0, y - 4, sz, 1); }
    new Set(U.rzedy[0].map(o => o.x)).forEach(x => { p(g, K.v, x - 5, y1 + 4, 1, PA - y1 - 4); p(g, '#24417a', x - 4, y1 + 4, 1, PA - y1 - 4); });
    for (let i = 0; i < 620; i++) { const x = Math.floor(x0 + r() * sz), y = Math.floor(y1 + 6 + r() * (PA - y1 - 8)); p(g, r() < .6 ? K.v : '#24417a', x, y, 1 + Math.floor(r() * 3), 1); }
    for (let i = 0; i < 130; i++) { const o = U.okna[Math.floor(r() * U.okna.length)], x = o.x + (r() < .5 ? -1 : o.w); if (o.rz < PIETER) p(g, 'rgb(12 17 30 / .4)', x, o.y + OH + 2, 1 + (r() < .3 ? 1 : 0), 5 + Math.floor(r() * 9)); }      // zacieki pod parapetami
    // attyka i dach: rząd anten, wentylacja, maszynownia windy
    p(g, '#0c1222', x0, D + 7, sz, 1); p(g, '#24375f', x0 - 2, D, sz + 2, 5); p(g, K.x, x0 - 2, D, sz + 2, 1); p(g, '#10182c', x0 - 2, D + 5, sz + 2, 2); if (U.zima) czapa(g, x0 - 3, D, sz + 3, ZIMNY, 0); if (U.boczna) { p(g, '#2b4270', x0, D + 7, 1, U.grunt - D - 7); }
    const an = (x, w) => { p(g, '#0e1526', x, D - w, 1, w); for (let i = 0; i < 4; i++) p(g, '#0e1526', x - 4 + i, D - w + 1 + i * 2, 9 - i * 2, 1); }, ko = (x, w, wy) => { p(g, '#141d35', x, D - wy, w, wy); p(g, U.zima ? 'y' : '#24375f', x - 1, D - wy, w + 2, 1); for (let i = 2; i < w - 1; i += 3) p(g, '#0a0f1c', x + i, D - wy + 3, 1, 3); };
    const zdala = x => Math.abs(x + 6 - kx) > 22; [x0 + 14, U.glowna.a + 30, U.glowna.b - 74, U.glowna.b + 60].filter(zdala).forEach((x, i) => an(Math.round(x), 11 + i % 3 * 3)); [x0 + 24, U.glowna.a + 40, U.glowna.b + 30].filter(zdala).forEach(x => ko(Math.round(x), 12, 8)); ko(Math.round(U.glowna.b - 64), 24, 6);
    if (U.boczna) { const x = Math.round((U.boczna.b + U.glowna.a) / 2); p(g, '#0c1222', x, y1 + 6, 3, U.grunt - y1 - 6); p(g, '#2b4270', x, y1 + 6, 1, U.grunt - y1 - 6); }      // rynna za słupkiem naszego okna
    parter(g, U, r); ulica(g, U, r); U.lampy.forEach(l => blaskLatarni(g, l[0], l[1], U.grunt)); if (znak && znak.mur) { g.save(); znak.mur(g, U); g.restore(); } return c;
  }
  function parter(g, U, r) {                     // ciemniejszy tynk w poziome bonie, gzyms ze śniegiem, cokół i drzwi do klatki
    const x0 = U.kraw, sz = U.w + MARG.p - x0, GR = U.grunt, y = GR - PARTER, E = U.wejscie;
    p(g, '#152240', x0, y, sz, PARTER); for (let j = y + 10; j < GR - 9; j += 8) { p(g, '#0e172c', x0, j, sz, 1); p(g, '#1f3360', x0, j + 1, sz, 1); for (let x = x0 + (j >> 3) % 2 * 13; x < x0 + sz; x += 26) p(g, '#0e172c', x, j + 1, 1, 7); }
    p(g, '#2b4778', x0 - 1, y - 1, sz + 1, 3); p(g, K.y, x0 - 1, y - 1, sz + 1, 1); p(g, '#0a0f1c', x0, y + 2, sz, 2); if (U.zima) czapa(g, x0 - 2, y - 1, sz + 2, ZIMNY, .1);
    p(g, '#0e1526', x0, GR - 8, sz, 8); p(g, '#2a3860', x0, GR - 9, sz, 1); for (let i = 0; i < 90; i++) p(g, r() < .5 ? '#16203a' : '#0a0f1c', Math.floor(x0 + r() * sz), GR - 7 + Math.floor(r() * 7), 2, 1);
    // drzwi: dwa skrzydła z szybą, za nimi schody w ciepłym świetle, daszek, lampa, domofon i dwa stopnie
    const X = E.x, Y = E.y; p(g, '#0a0f1c', X - 1, Y + 5, 36, 42); p(g, '#2a3860', X, Y + 6, 34, 41); p(g, '#0a0f1c', X + 5, Y + 8, 24, 37); blask(g, X + 17, Y + 12, 34, ['k', 'j', 'h', 'f', 'e'], X + 6, Y + 9, 22, 35);
    for (let i = 0; i < 5; i++) { p(g, 'd', X + 8 + i * 4, Y + 40 - i * 5, 28 - 8 - i * 4, 1); p(g, 'e', X + 8 + i * 4, Y + 41 - i * 5, 20 - i * 4, 5); } for (let i = 0; i < 5; i++) p(g, 'b', X + 9 + i * 4, Y + 30 - i * 5, 1, 10); for (let i = 0; i < 18; i++) p(g, 'b', X + 8 + i, Y + 30 - Math.round(i * 1.25), 1, 1);
    p(g, 'b', X + 16, Y + 8, 2, 37); [X + 5, X + 18].forEach(x => { p(g, 'b', x, Y + 8, 11, 2); p(g, 'b', x, Y + 25, 11, 2); p(g, 'b', x, Y + 40, 11, 5); p(g, 'b', x, Y + 8, 1, 37); p(g, 'b', x + 10, Y + 8, 1, 37); }); p(g, 't', X + 15, Y + 27, 1, 4); p(g, 't', X + 18, Y + 27, 1, 4);
    p(g, 'l', X + 21, Y + 13, 5, 5); p(g, 'I', X + 22, Y + 14, 3, 1); for (let i = 0; i < 5; i += 2) p(g, 'l', X + 21 + i, Y + 18, 1, 2);      // na szybie wisi ogłoszenie z paskami, jak u nas na drzwiach
    p(g, 'C', X + 30, Y + 23, 3, 9); p(g, 'G', X + 31, Y + 24); [27, 29].forEach(d => p(g, 'A', X + 31, Y + d)); p(g, '#2b4270', X - 5, Y, 44, 3); p(g, '#0a0f1c', X - 5, Y + 3, 44, 2); if (U.zima) czapa(g, X - 6, Y, 46, ZIMNY, .5); p(g, 'b', X + 14, Y + 5, 6, 1); p(g, 'l', X + 15, Y + 6, 4, 2);
    for (let j = 0; j < 38; j++) for (let i = -16; i < 17; i++) { const a = (1 - Math.hypot(i, j * .55) / 24) * .8; if (Math.abs(i) > 17 - 1 && a > 0 && raster(X + 17 + i, Y + 6 + j, a)) p(g, 'e', X + 17 + i, Y + 6 + j); }
    p(g, '#3a4a6e', X - 2, GR - 3, 38, 1); p(g, '#24304e', X - 2, GR - 2, 38, 2);
  }
  const ulica = (g, U, r) => zaczep(NOC.ulica, [g, U, { lewo: -MARG.l, prawo: U.w + MARG.p }], () => zwyklaUlica(g, U, r));
  function zwyklaUlica(g, U, r) {                // chodnik pod blokiem, jezdnia z torami i chodnik po naszej stronie. Śnieg jest prawie biały i nie ma na nim kresek, bo niebieski w kreski wygląda jak rzeka
    const A = -MARG.l, sz = U.w + MARG.p - A, GR = U.grunt, z = U.zima, E = U.wejscie, SN1 = '#b4c3cf', elipsa = (x, y, rx, ry, k) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const a = 1 - Math.hypot(i / rx, j / ry); if (a > 0 && raster(x + i, y + j, Math.pow(a, .7) * 1.15)) p(g, a > .5 ? k[0] : a > .25 ? k[1] : k[2], x + i, y + j); } };
    p(g, z ? SN1 : '#2a3a60', A, GR, sz, 13); if (z) for (let y = 9; y < 13; y++) for (let x = A; x < A + sz; x++) { if (raster(x, GR + y, (y - 8) * .2)) p(g, 'y', x, GR + y); } else for (let x = A + 6; x < A + sz; x += 17) p(g, '#1f2c4c', x, GR + 1, 1, 12); p(g, '#0e1526', A, GR, sz, 1);
    if (z) for (let i = 0, x = E.x + 14; x < U.w + 30; i++, x += 6) p(g, 'y', Math.round(x), GR + 4 + (i % 2) * 3 + Math.round(Math.sin(i * .5)), 2, 1);      // ślady w śniegu, prosto do drzwi
    const s1 = z ? ['l', 'k', 'j'] : ['h', 'g', 'f']; U.lampy.forEach(l => elipsa(l[0], GR + 6, 34, 6, s1)); elipsa(E.x + 17, GR + 4, 20, 4, s1);
    p(g, '#10182c', A, GR + 13, sz, 36); for (let i = 0; i < 200; i++) p(g, r() < .5 ? '#151f38' : '#0c1222', Math.floor(A + r() * sz), GR + 15 + Math.floor(r() * 32), 2 + Math.floor(r() * 4), 1); U.lampy.forEach(l => elipsa(l[0], GR + 17, 26, 5, ['e', 'd', 'c']));
    [28, 37].forEach(d => { p(g, '#0a0f1c', A, GR + d - 1, sz, 3); p(g, z ? 'C' : 'B', A, GR + d, sz, 1); });
    p(g, K.w, A, GR + 49, sz, 13); p(g, '0', A, GR + 62, sz, 400); [[13, 1], [48, -1]].forEach(([d, k]) => { p(g, z ? SN1 : '#4a5c86', A, GR + d, sz, 1); if (z) for (let x = A; x < A + sz; x++) { const h = 1.8 + Math.sin(x * .11 + d) * 1.2 + Math.sin(x * .047) * 1.3; for (let j = 1; j < h; j++) p(g, j > h - 1.2 && k > 0 ? 'y' : SN1, x, GR + d + j * k); } });      // pryzmy śniegu przy krawężnikach
    if (!z) { const o = { x: E.x - 60, y: GR - 38, w: OW, balkon: 'rower' }; g.save(); g.beginPath(); g.rect(o.x, GR - 19, OW, 18); g.clip(); balkon(g, o); g.restore(); }
  }
  function balwan(g, x, y) {                     // ktoś go ulepił przy drzwiach: garnek na głowie, marchewka i czerwony szalik
    [[5, 0], [4, -7], [3, -13]].forEach(([r, d], i) => { kolo(g, 'l', x, y - 5 + d, r); for (let j = -r; j <= r; j++) for (let k = 1; k <= r; k++) if (k * k + j * j <= r * r + r * .6 && raster(x + k, y - 5 + d + j, k / r * .7)) p(g, 'z', x + k, y - 5 + d + j); });
    p(g, 'C', x - 3, y - 24, 7, 5); p(g, 'D', x - 3, y - 24, 2, 5); p(g, 'D', x - 4, y - 24, 9, 1); p(g, 'B', x + 3, y - 23, 1, 4); p(g, '0', x - 2, y - 19); p(g, '0', x + 1, y - 19); p(g, 'q', x - 4, y - 17, 4, 1); p(g, 'I', x - 4, y - 15, 8, 2); p(g, 'I', x + 3, y - 13, 2, 4); p(g, '0', x, y - 11); p(g, '0', x, y - 8); [[1, 0], [2, -1], [3, -2], [4, -3]].forEach(q => { p(g, 'b', x - 4 - q[0], y - 12 + q[1]); p(g, 'b', x + 4 + q[0], y - 11 + q[1]); });
  }
  function krzaki(U) {                           // po naszej stronie ulicy: dwa rzędy krzaków, każdy na własnej warstwie, żeby śnieg leżał na ich czubkach
    const c = plotnoN(U.w + MARG.l + MARG.p, 90 + ULICA + MARG.d), g = pedzel(c), r = los(23), B = U.w + MARG.p, G0 = U.grunt - 90, y0 = U.grunt + 51; g.translate(MARG.l, -G0); p(g, '0', -MARG.l, y0 + 26, B + MARG.l, 200);
    zaczep(NOC.krzaki, [g, U, { lewo: -MARG.l, prawo: B, y: y0 }], () => { for (let k = 0; k < 2; k++) {
      const w = plotnoN(c.width, 90), q = pedzel(w), gora = y0 - 24; q.translate(MARG.l, -gora); const jasno = x => Math.max(0, ...U.lampy.map(l => 1 - Math.abs(x - l[0]) / 34));
      for (let x = -MARG.l; x < B; x += 9 + r() * 12) { const R = 7 + Math.floor(r() * 9), y = y0 + 8 + k * 12 + Math.floor(r() * 12), sw = jasno(x) * (k ? 0 : 1); for (let i = 0; i < 5; i++) kolo(q, k ? '0' : '#10181a', Math.round(x + (r() - .5) * R), Math.round(y + (r() - .5) * R * .7), Math.round(R * .7)); if (sw > .1) for (let i = 0; i < 30 * sw; i++) p(q, r() < .4 ? '5' : r() < .6 ? '4' : '3', Math.round(x + (r() - .5) * R * 1.9), Math.round(y - R * .9 + r() * R * .9), 2, 1); }
      if (U.zima) { const d = q.getImageData(0, 0, w.width, 90).data; q.setTransform(1, 0, 0, 1, 0, 0); for (let x = 0; x < w.width; x++) for (let y = 0; y < 90; y++) if (d[(y * w.width + x) * 4 + 3]) { const cieplo = !k && jasno(x - MARG.l) > .4; p(q, cieplo ? 'j' : 'z', x, y); if (Math.sin(x * .5) + Math.sin(x * .19) > .1) p(q, cieplo ? 'g' : 'y', x, y + 1); break; } }
      g.drawImage(w, -MARG.l, gora);
    } });
    return c;
  }
  function latarnia(g, U, x, y) {                // stoi na chodniku pod blokiem, w szczelinie między oknami, więc nikomu nie świeci w pokoju
    const d = U.grunt + 5; p(g, '0', x, y + 8, 2, d - y - 8); p(g, '#33415f', x, y + 10, 1, d - y - 12); p(g, '0', x - 1, d - 9, 4, 9); p(g, '0', x - 2, d - 2, 6, 3); p(g, '0', x - 1, y + 20, 4, 2);
    p(g, '0', x - 3, y, 8, 1); p(g, '0', x - 1, y - 2, 4, 2); p(g, '0', x - 3, y + 1, 1, 6); p(g, '0', x + 4, y + 1, 1, 6); p(g, 'l', x - 2, y + 1, 6, 6); p(g, 'u', x - 2, y + 5, 6, 2); p(g, '0', x - 2, y + 7, 6, 1); if (U.zima) { p(g, 'z', x - 3, y - 1, 8, 1); p(g, 'l', x - 1, y - 3, 4, 1); }
  }

  const KOT = {}, ciepla = ['e', 'd', 'c'], chlodna = ['x', 'x', 'w'], rozowa = ['H', 'm', 'm'], SWIATLO = { telewizor: chlodna, akwarium: chlodna, rosliny: rozowa, lazienka: chlodna, ciemne: null, firana: null, zaslonieta: null }, LUNY = {};
  function luna(g, o, kol, sila) {               // poświata wokół okna z samego rastra: piksel jest albo ciepły, albo granatowy, nigdy mieszany, bo mieszanka wychodzi szara
    if (!kol || sila <= 0) return; const R = Math.round(8 + 18 * sila), x0 = o.x - R, y0 = o.y - R, k = [kol[0], o.w, R, x0 & 3, y0 & 3].join(); let c = LUNY[k];
    if (!c) { c = LUNY[k] = plotnoN(o.w + 2 * R, OH + 2 * R); const q = pedzel(c); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const a = 1 - Math.hypot(Math.max(R - x, 0, x - R - o.w + 1), Math.max(R - y, 0, y - R - OH + 1)) / R; if (a > 0 && raster(x + x0, y + y0, Math.pow(a, 1.7) * .97)) p(q, kol[a > .82 ? 0 : a > .6 ? 1 : 2], x, y); } }
    g.drawImage(c, x0, y0);
  }
  function blaskLatarni(g, lx, ly, dol) {        // tylko na ścianie: aureola wokół klosza i snop światła, który rozszerza się ku ziemi
    for (let y = -24; y < dol - ly; y++) for (let x = -34; x < 36; x++) { const d = Math.hypot(x - .5, y - 4), w = 4 + Math.max(0, y - 6) * .42, a = Math.max(1 - d / 24, y > 6 && Math.abs(x - .5) < w ? .5 * (1 - Math.abs(x - .5) / w) + .12 : 0); if (a > 0 && raster(lx + x, ly + y, Math.pow(a, 1.35))) p(g, a > .72 ? 'g' : a > .5 ? 'f' : a > .28 ? 'e' : 'd', lx + x, ly + y); }
  }
  function ramka(g, o, jasne, nad) {             // rama okna, parapet i cień pod nim; rama wskazanego okna zapala się na złoto
    const [k, gora, bok, par, pod] = nad > 1 ? 'tuule' : nad ? 'stthe' : jasne ? 'cedhe' : ['#2a3450', '#3b4a70', '#33415f', '#4a5c86', '#2a3450'];
    p(g, '#0a0f1c', o.x - 1, o.y - 1, o.w + 2, OH + 2); p(g, k, o.x, o.y, o.w, OH); p(g, gora, o.x, o.y, o.w, 1); p(g, bok, o.x, o.y, 1, OH); p(g, par, o.x - 2, o.y + OH, o.w + 4, 1); p(g, pod, o.x - 2, o.y + OH + 1, o.w + 4, 1); p(g, 'rgb(8 12 22 / .7)', o.x - 1, o.y + OH + 2, o.w + 2, 1);
    if (nad) p(g, 'b', o.x + 1, o.y + 1, o.w - 2, OH - 2);
  }

  function balkon(g, o, X) {                     // balkon przed oknem: płyta, balustrada i to, co na balkonie stoi. X: pora, z której są rzeczy (plansza pokazuje wszystkie naraz)
    const x = o.x - 3, y = o.y + 23, w = o.w + 6, h = OH - 21, t = o.balkon, dol = y + h, B = ((X || NOC).balkony || {})[t] || {}; zaczep(B.za, [g, x, y, w, dol, o]);
    if (t === 'pranie') { p(g, '#6c7da6', x + 1, y - 9, w - 2, 1); [[4, 6, 8, '#8fa0c4'], [12, 5, 6, '#a86a78'], [19, 3, 5, '#c8c1b0'], [23, 3, 5, '#c8c1b0'], [29, 7, 7, '#5688c4'], [39, 5, 9, '#918b7d']].forEach(q => { p(g, q[3], x + q[0], y - 8, q[1], q[2]); p(g, 'rgb(16 23 43 / .35)', x + q[0] + q[1] - 1, y - 8, 1, q[2]); }); }
    if (t === 'rower') { const k = (cx, cy) => { for (let a = 0; a < 6.28; a += .35) p(g, '#8a97b8', Math.round(cx + Math.cos(a) * 5), Math.round(cy + Math.sin(a) * 5)); }; k(x + 14, dol - 6); k(x + 30, dol - 6); [[14, 6, 20, 13], [20, 13, 30, 6], [20, 13, 24, 6], [24, 6, 14, 6], [20, 13, 28, 13], [28, 15, 30, 6]].forEach(q => { for (let i = 0; i <= 10; i++) p(g, 'I', Math.round(x + q[0] + (q[2] - q[0]) * i / 10), Math.round(dol - q[1] + (q[1] - q[3]) * i / 10)); }); p(g, 'D', x + 18, dol - 15, 4, 1); p(g, 'D', x + 26, dol - 16, 4, 1); }
    if (t === 'antena') { kolo(g, '#8a97b8', x + w - 9, y - 5, 5); kolo(g, '#a9b6d4', x + w - 8, y - 6, 3); p(g, '#0a0f1c', x + w - 13, y - 9, 5, 1); p(g, '#4a5c86', x + w - 9, y, 1, 5); }
    for (let i = 0; i < w; i += 3) p(g, '#3b4c78', x + i, y + 1, 1, h - 1); p(g, '#5a6d9a', x, y, w, 1); p(g, '#2a3860', x, y + 1, w, 1); if (t === 'antena' || t === 'lampki') { p(g, '#24365f', x, y + 2, w, h - 2); for (let i = 1; i < w; i += 4) p(g, '#1d2c50', x + i, y + 2, 1, h - 2); }
    if (t === 'kwiaty') for (let i = 0; i < 3; i++) { const X = x + 3 + i * 16; p(g, '#7a4a30', X, y + 1, 12, 4); p(g, '#5c3522', X, y + 4, 12, 1); for (let k = 0; k < 12; k++) p(g, k % 3 ? '4' : '5', X + k, y - 2 - (k * 7 + i * 3) % 4, 1, 4); [[2, -4, 'I'], [6, -5, 'E'], [9, -3, 'I']].forEach(q => p(g, q[2], X + q[0], y + q[1], 2, 2)); }
    if (t === 'lampki') for (let i = 0; i < 8; i++) p(g, ['u', 'I', 'F'][i % 3], x + 3 + i * 6, y + 3 + [0, 2, 3, 2][i % 4], 2, 2); zaczep(B.przed, [g, x, y, w, dol, o]);
    p(g, '#4a5c86', x - 1, dol, w + 2, 1); p(g, '#2f3f66', x - 1, dol + 1, w + 2, 2); p(g, '#0a0f1c', x - 1, dol + 3, w + 2, 1);
  }
  function zaslonka(g, x, w, prawa) { for (let i = 0; i < w; i++) { const f = (i + (prawa ? 1 : 0)) % 4; p(g, f === 0 ? 'n' : f === 2 ? 'p' : 'o', x + i, 0, 1, 32); } p(g, 'm', prawa ? x : x + w - 1, 0, 1, 32); p(g, 'q', prawa ? x + 1 : x + w - 2, 0, 1, 32); }
  function malujOkno(g, o) {
    const pr = o.pr, sw = pr ? pr.wl : 2; let sc, s, jasne; if (pr) { sc = SCENY[pr.scena]; jasne = sw > 0; s = pr.s; } else if (o.kot) { sc = { rysuj: ZWYKLE.kot }; s = KOT; jasne = true; } else { sc = { rysuj: (o.w === OW ? ZWYKLE : WASKIE)[o.typ] }; s = o.s; jasne = !/^(ciemne|firana|zaslonieta)$/.test(o.typ) && s.jest !== false; }
    ramka(g, o, jasne, pr && pr.nad); g.save(); g.translate(o.x + 2, o.y + 2); g.beginPath(); g.rect(0, 0, o.w - 4, OH - 4); g.clip();
    if (pr && !sw) ZWYKLE.ciemne(g, { r: 0 }); else sc.rysuj(g, s);
    if (pr && sw) { if (/u mnie/.test(pr.stan)) { const l = Math.round(3 + 6 * pr.zas), r = Math.round(3 + 2 * pr.zas); zaslonka(g, 0, l, false); zaslonka(g, 40 - r, r, true); } if (sw === 1) p(g, 'rgb(12 17 30 / .6)', 0, 0, 40, 32); }
    else if (!pr && !o.kot) { if (jasne && LAMPA[o.typ]) mrok(g, LAMPA[o.typ], o.w, SWIATLO[o.typ] === chlodna); if (o.w === OW && !(jasne && SAS && SAS.szeroka(o.typ))) p(g, jasne ? 'c' : '#2a3450', 19, 0, 2, 32); }
    g.restore();
  }
  // śnieg leży na parapetach, balkonach, dachu i gzymsie tylko w święta, razem z choinką
  const ZIMNY = ['z', 'y'];
  function czapa(g, x, y, w, k, ile) {           // zaspa o miękkim brzegu: niskie garby zamiast ząbków
    for (let i = 0; i < w; i++) { const X = x + i, h = i && i < w - 1 ? 1 + (Math.sin(X * .41) + Math.sin(X * .17 + y) + ile > .55 ? 1 : 0) : 1; p(g, k[1], X, y); if (h > 1) p(g, k[0], X, y - 1); else p(g, k[0], X, y); }
  }
  function snieg(g, o) {                         // na parapecie śnieg bierze kolor od okna: kremowy przy lampie, biały przy ekranie, niebieski, gdy jest ciemno
    const pali = o.pr ? o.pr.wl : o.kot || o.jasne && o.s.jest !== false, ekran = o.pr ? o.pr.scena === 'ostatnia-brama' : SWIATLO[o.typ] === chlodna; if (o.balkon) czapa(g, o.x - 3, o.y + 22, o.w + 6, ZIMNY, .1); else czapa(g, o.x - 2, o.y + OH - 1, o.w + 4, !pali ? ZIMNY : ekran ? ['l', 'z'] : ['l', 'j'], .1);
  }

  // ------------------------------------------------------------ niebiesko-biały tramwaj: rzadko przejeżdża ulicą na samym dole. Gotowy obrazek w obie strony, bo co klatkę zmienia się tylko jego miejsce
  const TRAM = { w: 176, h: 50, x: null, kier: 1, kiedy: 0, widac: 0, obrazki: null };
  function narysujTramwaj() {
    const c = plotnoN(TRAM.w, TRAM.h), g = pedzel(c), r = los(3), nos = 150;
    [[0, 47], [51, 47], [102, 48]].forEach(([x, w], n) => {      // trzy człony: niebieski dach, pas okien, biały bok, niebieski fartuch
      p(g, '#24375f', x + 5, 7, w - 11, 3); p(g, '#33507f', x + 5, 7, w - 11, 1); p(g, 'x', x, 10, w, 3); p(g, 'y', x + 1, 10, w - 2, 1); p(g, '#0a0f1c', x, 13, w, 15); p(g, 'l', x, 28, w, 6); p(g, 'D', x, 33, w, 1); p(g, 'x', x, 34, w, 8); p(g, 'y', x, 34, w, 1); p(g, 'w', x, 40, w, 2);
      for (let i = 0; i < 3; i++) { const X = x + 3 + i * 15; if (n === 2 && i === 2) continue; blask(g, X + 6, 13, 17, ['l', 'k', 'j', 'i'], X, 15, 12, 12); if (r() < .72) { const k = r() < .5 ? 'b' : 'd', s = X + 2 + Math.floor(r() * 6); p(g, k, s, 19, 3, 3); p(g, k, s - 1, 22, 5, 5); } if (r() < .3) { p(g, 'c', X + 8, 20, 3, 3); p(g, '3', X + 7, 23, 5, 4); } }
      const d = x + (n === 2 ? 26 : 18); p(g, '#0a0f1c', d - 1, 13, 13, 28); blask(g, d + 5, 14, 24, ['l', 'k', 'j', 'h'], d, 15, 11, 24); p(g, '#0a0f1c', d + 5, 15, 1, 24); p(g, 'x', d, 38, 11, 2);      // drzwi
    });
    [47, 98].forEach(x => { p(g, '0', x, 12, 4, 29); p(g, 'A', x + 1, 13, 1, 27); p(g, 'A', x + 3, 13, 1, 27); });      // przeguby
    [[9, 14], [60, 14], [124, 14]].forEach(([x, w]) => { p(g, '0', x, 41, w, 3); p(g, 'A', x + 2, 41, 3, 3); p(g, 'A', x + w - 5, 41, 3, 3); });
    g.clearRect(nos - 4, 7, 6, 4); g.clearRect(nos - 2, 11, 4, 5); g.clearRect(nos - 1, 16, 4, 6); p(g, 'y', nos - 12, 15, 9, 13); p(g, 'z', nos - 9, 16, 2, 11); p(g, 'x', nos - 4, 22, 3, 6); p(g, 'q', nos - 13, 11, 8, 2); p(g, 'u', nos - 11, 11, 1, 2); p(g, 'u', nos - 8, 11, 1, 2);      // przód: szyba i tablica z numerem linii
    p(g, 'l', nos - 3, 36, 3, 2); p(g, 'I', 0, 36, 1, 3); p(g, '#4a5c86', 70, 6, 14, 1); for (let i = 0; i < 5; i++) { p(g, '#4a5c86', 72 + i, 5 - i, 1, 1); p(g, '#4a5c86', 81 - i, 5 - i, 1, 1); } p(g, '#7f93bd', 72, 0, 10, 1);      // pantograf
    for (let x = 0; x < TRAM.w; x++) for (let y = 43; y < TRAM.h; y++) { const a = x < nos ? .5 - (y - 43) * .07 : .75 - (x - nos) * .032; if (a > 0 && raster(x, y, a)) p(g, x < nos ? 'd' : a > .4 ? 'h' : 'e', x, y); }      // światło z okien i reflektora na torach
    const l = plotnoN(TRAM.w, TRAM.h), q = pedzel(l); q.translate(TRAM.w, 0); q.scale(-1, 1); q.drawImage(c, 0, 0); return { '1': c, '-1': l };
  }
  const widacUlice = () => !!U && S + U.h > U.grunt + 14;
  function jedzTramwaj() {                       // co ok. pół minuty, na zmianę w lewo i w prawo; pierwszy niedługo po tym, jak ktoś zejdzie na sam dół
    const t = performance.now(), dawno = t - TRAM.widac > 1600; TRAM.widac = t; if (TRAM.x === null) { if (dawno) TRAM.kiedy = Math.max(TRAM.kiedy, t + 1300); if (t < TRAM.kiedy) return 200; TRAM.obrazki = TRAM.obrazki || narysujTramwaj(); TRAM.x = TRAM.kier > 0 ? -TRAM.w : U.w; }
    const stare = TRAM.x; TRAM.x += TRAM.kier * 4; if (TRAM.x > U.w + 8 || TRAM.x < -TRAM.w - 8) { TRAM.x = null; TRAM.kier = -TRAM.kier; TRAM.kiedy = t + ile(24000, 48000); } odmaluj(Math.min(stare, TRAM.x === null ? stare : TRAM.x), U.grunt - 7, TRAM.w + 6, TRAM.h); return 55;
  }

  // ktoś z psem: na klatce zapala się światło, schodzi piętro po piętrze, wychodzi i idzie w śnieg. Tam, gdzie wąskich okien klatki nie widać, po prostu wychodzi z bramy
  const SCHODY = { rz: -1, i: 0, bylo: false }, KTOS = { x: null, stoi: 0, kiedy: 0 }, PIESZY = [['..III...', '..III...', '..iii...', '..iib...', '.IIII...', '.44445..', '444445..', '444445i.', '444445..', '444445..', '.44445..', '.b..b...', '.b..bb..', '.bb.....'], ['..III...', '..III...', '..iii...', '..iib...', '.IIII...', '.44445..', '444445..', '444445i.', '444445..', '444445..', '.44445..', '..bb....', '..bb....', '..bbb...']].map(w => obrazek(...w)), PSIAK = [['......b..', 'b....bbbb', '.bbbbbb..', '.bbbbb...', '.b...b...'], ['......b..', '.b...bbbb', '.bbbbbb..', '.bbbbb...', '..b.b....']].map(w => obrazek(...w));
  function schody(L) {                           // L: okna klatki od góry. Jeden krok na stopień, światło gaśnie, gdy już nikogo nie ma
    if (!SCHODY.bylo) { SCHODY.bylo = true; return [3500, 5000]; }
    if (SCHODY.rz < 0) { L.forEach(o => { o.s.jest = true; }); SCHODY.rz = Math.max(0, L.findIndex(o => widacRzad(o.rz) && o.y - S > 0)); SCHODY.i = 5; return 700; }
    if (SCHODY.rz < L.length) { const o = L[SCHODY.rz]; o.s.kto = SCHODY.i--; if (o.s.kto < 0) { delete o.s.kto; SCHODY.rz++; SCHODY.i = 5; } return 125; }
    L.forEach(o => { o.s.jest = false; }); SCHODY.rz = -1; if (widacUlice() && KTOS.x === null) wychodzi(); return [16000, 34000];
  }
  const wychodzi = () => { KTOS.x = U.wejscie.x + 12; KTOS.stoi = 5; };
  function idzieKtos() {
    if (KTOS.x === null) wychodzi(); const st = KTOS.x; if (KTOS.stoi > 0) KTOS.stoi--; else KTOS.x += 2; if (KTOS.x > U.glowna.b + 24) { KTOS.x = null; KTOS.kiedy = performance.now() + ile(26000, 52000); } odmaluj(st - 2, U.grunt - 16, 30, 28); return KTOS.x === null ? 900 : 120;
  }
  const pustaUlica = () => { if (TRAM.x === null && KTOS.x === null) return; TRAM.x = KTOS.x = null; if (U) odmaluj(-MARG.l, U.grunt - 16, U.w + MARG.l + MARG.p, 64); };      // gdy ktoś wychodzi z sali, nikt nie zastyga w pół kroku
  function pieszy(g) { const x = KTOS.x, k = (x >> 1) % 2, y = U.grunt - 15 + Math.min(10, x - U.wejscie.x - 12), P = NOC.pieszy || {}; g.drawImage((P.ktos || PIESZY)[k], x, y); zaczep(P.przy, [g, x, y, k]); if (KTOS.stoi) return; for (let i = 0; i < 7; i++) p(g, 'n', x + 7 + i, y + 7 + (i >> 1) - (i > 5 ? 1 : 0)); g.drawImage((P.pies || PSIAK)[k], x + 12, y + 9); }

  // ------------------------------------------------------------ pora roku: jaka jest, liczy publikacja/pora.js, a jak wygląda jej ulica, niebo i pogoda, mówi publikacja/noce.js razem z plikiem pory. Bez nich zostaje zwykła noc bez śniegu, ta, którą rysuje ten plik
  const PORA = window.Pora || { nazwa: '', dzien: 0, ile: 1, data: new Date(), snieg: false, swieta: false, wpisy: {} }, AURA = { deszcz: 0, wiatr: 0, krok: 0 };      // AURA: pogoda w tej chwili
  const NARZEDZIA = { p: p, kolo: kolo, blask: blask, raster: raster, obrazek: obrazek, K: K, los: los, spij: spij, spokoj: spokoj, OW: OW, OH: OH, WW: WW, PIETER: PIETER, PARTER: PARTER, ULICA: ULICA, MARG: MARG, TEMPO: TEMPO, KTOS: KTOS, TRAM: TRAM, pora: PORA, aura: AURA, ZWYKLE: ZWYKLE, WASKIE: WASKIE, balwan: balwan,
    U: () => U, S: () => S, tu: () => tu, widac: j => widacRzad(j), odmaluj: (x, y, w, h) => { if (U) odmaluj(x, y, w, h); }, pokaz: () => pokaz() };
  const NOC = window.Noce ? window.Noce(NARZEDZIA) : {}, przemaluj = X => { farba = X && X.farba ? k => { const b = X.farba(k); return b ? barwa(b) : k; } : null; T = {}; }; przemaluj(NOC);
  Object.keys(NOC.ciemne || {}).forEach(n => { const bylo = ZWYKLE[n], f = NOC.ciemne[n]; ZWYKLE[n] = (g, s) => zaczep(f, [g, s], () => bylo(g, s)); });      // pora może też inaczej narysować ciemne okna, np. uchylić je latem

  // ------------------------------------------------------------ sąsiedzi: publikacja/sasiedzi.js dopisuje do list wyżej swoje sceny, lampy i plan pięter, a potem sam dba o to, co dzieje się między oknami. Bez tego pliku zostaje to, co jest tutaj
  const SAS = window.Sasiedzi ? window.Sasiedzi(Object.assign({}, NARZEDZIA, { LAMPA: LAMPA, SWIATLO: SWIATLO, PIETRA: PIETRA, LEWE: LEWE, KOT: KOT, mrok: mrok, noc: NOC })) : null;

  // ------------------------------------------------------------ malowanie bloku: od nowa powstaje tylko to, co się zmieniło i co widać przez okno, i tylko ten kawałek jedzie do karty graficznej
  let U = null, F = null, C = null, G = null, SN = null, WAR = [], S = 0, lataj = null, znak = null;      // układ, mur, blok z oknami i jego pędzel, śnieg, warstwy od najdalszej, przewinięcie, wysyłanie kawałka do salonu, czynny znak przewijania
  const PR = [...sala.querySelectorAll('.projekt')].map(li => { const pusty = !!li.querySelector('b > .brak:not(.szkic)'), k = li.dataset.scena; li.classList.toggle('pusty', pusty); return { li: li, a: li.querySelector('figure > a'), pusty: pusty, scena: SCENY[k] ? k : 'inna', stan: li.dataset.stan || '', wl: pusty ? 0 : 2, nad: 0, zas: 1, zeton: 0, s: { poza: 2, blysk: 1, statek: 3, nuta: 1 } }; });      // wl: czy się świeci (0 do 2), nad: o ile rozjaśnione, zas: jak bardzo zasłonięte
  const migocze = q => /prototyp/.test(q.stan), widacRzad = j => { const y = U.y0 + j * U.pietro - (tu || !lataj ? S : U.zPokoju); return y > -U.pietro - 6 && y < U.h + 6 + (tu || lataj ? 0 : U.zPokoju); }, przes = (l, s) => Math.round(l.t * (s === undefined ? S : s) + l.b);      // z pokoju widać zawsze górę bloku, przesuniętą tak, żeby kot był na swojej wysokości (U.zPokoju)
  const moc = o => o.pr ? o.pr.wl ? [o.pr.scena === 'ostatnia-brama' ? chlodna : ciepla, ((o.pr.wl === 1 ? .4 : .9) + o.pr.nad * .4) * (o.pr.scena === 'salon' && ciemno() ? .3 : migocze(o.pr) ? .66 + o.pr.s.blysk * .2 : 1)] : null : o.kot ? [ciepla, .7] : o.s.jest === false || SWIATLO[o.typ] === null ? null : [SWIATLO[o.typ] || ciepla, .5];      // kolor i siła poświaty
  const klucz = o => (o.pr ? [o.pr.wl, o.pr.nad, o.pr.zas, JSON.stringify(o.pr.s), ciemno()] : [o.typ, JSON.stringify(o.kot ? KOT : o.s)]).join(), kluczMocy = o => { const l = moc(o); return l ? l[0][0] + l[1].toFixed(2) : ''; };
  function odmaluj(x, y, w, h) {                 // kawałek bloku od nowa: mur, poświaty, okna, tramwaj, a na wierzchu znak
    const X = Math.max(-MARG.l, Math.floor(x)), Y = Math.max(-MARG.g, Math.floor(y)), w1 = Math.min(U.w + MARG.p, Math.ceil(x + w)) - X, h1 = Math.min(U.wys + MARG.d, Math.ceil(y + h)) - Y; if (w1 < 1 || h1 < 1) return;
    const blisko = (o, m) => o.x - m < X + w1 && o.x + o.w + m > X && o.y - m < Y + h1 && o.y + OH + m > Y; G.save(); G.beginPath(); G.rect(X, Y, w1, h1); G.clip(); G.clearRect(X, Y, w1, h1); G.drawImage(F, X + MARG.l, Y + MARG.g, w1, h1, X, Y, w1, h1);
    G.globalCompositeOperation = 'source-atop'; U.okna.forEach(o => { const l = blisko(o, 40) && moc(o); if (l) luna(G, o, l[0], l[1]); }); G.globalCompositeOperation = 'source-over';
    if (NOC.odbicie && Y + h1 > U.grunt) U.rzedy[PIETER].forEach(o => { const l = blisko(o, 40) && moc(o); if (l) zaczep(NOC.odbicie, [G, o.x, o.w, l[0][0], U]); });      // mokry bruk: okno na parterze odbija się w nim, dopóki się świeci
    U.okna.forEach(o => { if (!blisko(o, 9)) return; malujOkno(G, o); if (o.balkon) balkon(G, o); if (U.zima) snieg(G, o); }); if (znak && znak.fasada) znak.fasada(G, U, X, Y, w1, h1); if (SAS) SAS.rysuj(G, U, X, Y, w1, h1); zaczep(NOC.rysuj, [G, U, X, Y, w1, h1]);
    U.lampy.forEach(l => { if (Y + h1 > l[1] - 4 && X < l[0] + 8 && X + w1 > l[0] - 8) latarnia(G, U, l[0], l[1]); }); if (U.balwan && Y + h1 > U.balwan[1] - 28) balwan(G, U.balwan[0], U.balwan[1]); if (WEJSCIE && U.przed && Y + h1 > U.przed[1] - WEJSCIE.wys - 2) WEJSCIE.rysuj(G, U.przed[0], U.przed[1], WEJSCIE.s); if (KTOS.x !== null && Y + h1 > U.grunt - 16) pieszy(G); if (TRAM.x !== null) G.drawImage(TRAM.obrazki[TRAM.kier], TRAM.x, U.grunt - 7); if (znak && znak.rysuj) znak.rysuj(G, U); G.restore(); if (lataj) lataj(X + MARG.l, Y + MARG.g, w1, h1);
  }
  function rzad(j) { U.gotowe[j] = true; U.rzedy[j].forEach(o => { o.k = klucz(o); o.m = kluczMocy(o); }); const y = U.y0 + j * U.pietro - 6; odmaluj(-MARG.l, y, U.w + MARG.l + MARG.p, j < PIETER ? U.pietro + 4 : U.grunt + 26 - y); }
  function maluj() {
    U.rzedy.forEach((R, j) => { if (!widacRzad(j)) return; if (!U.gotowe[j]) { rzad(j); return; } R.forEach(o => { const k = klucz(o); if (k === o.k) return; const m = kluczMocy(o), r = m === o.m ? 0 : 40; o.k = k; o.m = m; odmaluj(o.x - 5 - r, o.y - 3 - r, o.w + 10 + 2 * r, OH + 12 + 2 * r); }); });
  }
  let reszta = 0; function domaluj(ms) { clearTimeout(reszta); reszta = setTimeout(() => { const j = U.gotowe.indexOf(false); if (j < 0) return; if (!document.hidden) rzad(j); domaluj(70); }, ms); }      // piętra, których jeszcze nie widać, powstają po cichu po jednym, żeby przewijanie nigdy na nie nie czekało

  // rzecz, która stoi przy drzwiach w innych porach niż bałwan: s to jej stan, a obrys mówi, jaki kawałek odmalować, gdy się ruszy
  const WEJSCIE = NOC.wejscie ? Object.assign({ szer: 34, wys: 26 }, NOC.wejscie, { s: Object.assign({}, NOC.wejscie.s) }) : null, wejscieOdNowa = () => { if (U.przed) odmaluj(U.przed[0] - (WEJSCIE.szer >> 1) - 1, U.przed[1] - WEJSCIE.wys - 1, WEJSCIE.szer + 3, WEJSCIE.wys + 5); };
  const naWejsciu = (x, y) => !!WEJSCIE && !!WEJSCIE.klik && !!U.przed && Math.abs(x - U.przed[0]) < WEJSCIE.szer / 2 && y > U.przed[1] - WEJSCIE.wys && y < U.przed[1] + 4;
  async function zagadnij() {                    // klik w rzecz przy drzwiach: klik(s) sam zmienia stan albo oddaje kroki [[stan, ms], ...]
    const L = WEJSCIE.klik(WEJSCIE.s, U) || [], moj = zagadnij.nr = (zagadnij.nr || 0) + 1; for (const [z, ms] of L) { Object.assign(WEJSCIE.s, z); wejscieOdNowa(); pokaz(); if (!spokoj.matches) await spij(ms); if (moj !== zagadnij.nr) return; } if (!L.length) { wejscieOdNowa(); pokaz(); }
  }
  // co pada: zimą i w święta śnieg, w innych porach to, co mówi NOC.pogoda. Płatki są w różnej odległości, więc przy przewijaniu te bliższe uciekają szybciej. W świetle latarni jest ich najwięcej
  const PLATKI = [];
  function padaj(ruch) {
    const g = SN.g; g.clearRect(0, 0, U.w, U.h); if (NOC.pogoda) NOC.pogoda(g, U, S, ruch, () => sypie(g, ruch)); else if (U.zima) sypie(g, ruch);
  }
  function sypie(g, ruch) {
    const Z = U.h + 36, ile1 = Math.round(U.w * U.h / 1500); if (PLATKI.length < ile1 + 20) { const r = los(5 + PLATKI.length); while (PLATKI.length < 260) PLATKI.push({ x: r(), y: r(), v: r(), f: r() * 6 }); }
    PLATKI.slice(0, ile1 + 20 * U.lampy.length).forEach((q, i) => {
      const lampa = i >= ile1 && U.lampy[(i - ile1) % U.lampy.length], d = lampa ? 54 : Z; if (ruch) { q.y += (lampa ? 1 : .8 + q.v * 1.3) / d; q.f += .13; if (q.y > 1) { q.y -= 1; q.x = (q.x + .37) % 1; } } const fala = Math.sin(q.f) * 2.2;
      if (lampa) { const y = q.y * d; p(g, q.v > .5 ? 'k' : 'r', Math.round(lampa[0] + (q.x - .5) * (8 + y * .8) + fala), Math.round(lampa[1] + 6 + y) - S); } else p(g, q.v > .8 ? 'l' : q.v > .35 ? 'z' : 'y', Math.round(q.x * (U.w + 12) - 6 + fala), Math.round((((q.y * Z - S * (.75 + q.v * .8)) % Z) + Z) % Z) - 18, q.v > .93 ? 2 : 1, q.v > .93 ? 2 : 1);
    });
  }

  function plotno(w, h, px, szyby, wyslij, zPokoju) {      // nowy układ i płótna. Oddaje warstwy od najdalszej: salon.js wiesza je za oknem, a bez WebGL składa je naEkran(). wyslij(x, y, w, h): co zrobić z odmalowanym kawałkiem bloku. zPokoju(y środka okna z kotem): o ile pikseli przewinięty jest blok, gdy patrzy się na niego z pokoju
    const postep = U ? S / U.zakres : 0; lataj = null; U = uklad(w, h, px, szyby); U.znak = zUkladem(ZNAKI[nazwaZnaku()]); if (U.znak) U.znak.uklad(U); zaludnij(); S = poz = cel = Math.round(Math.max(0, Math.min(1, postep)) * U.zakres); const zKotem = U.okna.find(o => o.kot); U.zPokoju = zPokoju && zKotem ? zPokoju(zKotem.y + OH / 2) : 0;
    const E = U.wejscie, s0 = U.szczeliny.map(s => Math.round(s.x + s.w / 2)).sort((a, b) => Math.abs(b - E.x - 17) - Math.abs(a - E.x - 17)), K1 = U.boczna ? U.rzedy[0].filter(o => o.sz === U.boczna) : []; U.lampy = [[s0.length ? s0[0] - 1 : Math.round(U.glowna.a + 6), U.grunt - 50]]; if (K1.length > 1) U.lampy.push([Math.round((K1[0].x + OW + K1[1].x) / 2) - 1, U.grunt - 50]);
    const lx = U.lampy[0][0], bx = [lx > E.x ? E.x - 19 : E.x + E.w + 17, lx + 24, lx - 24].find(x => x > U.glowna.a + 10 && x < U.glowna.b - 10 && (x < E.x - 8 || x > E.x + E.w + 8)); U.przed = bx ? [bx, U.grunt + 5] : null; U.balwan = U.zima && !WEJSCIE ? U.przed : null;      // z tej strony drzwi, gdzie nie ma latarni
    const nb = niebo(U); F = mur(U); C = plotnoN(F.width, F.height); G = pedzel(C); G.drawImage(F, 0, 0); G.translate(MARG.l, MARG.g); SN = plotnoN(w, h); SN.g = pedzel(SN);
    WAR = [{ n: 'niebo', c: nb, x: -MARG.l, y: -MARG.g, z: -7.4, t: TEMPO.niebo, b: 0 }, { n: 'blok', c: C, x: -MARG.l, y: -MARG.g, z: -6, t: 1, b: 0 }, { n: 'krzaki', c: krzaki(U), x: -MARG.l, y: U.grunt - 90, z: -5, t: TEMPO.krzaki, b: (1 - TEMPO.krzaki) * U.zakres }, { n: 'snieg', c: SN, x: 0, y: 0, z: -4.2, t: 0, b: 0 }];
    maluj(); padaj(); lataj = wyslij || null; domaluj(900); if (nazwaZnaku() !== nazwa) setTimeout(wybierzZnak); return WAR;
  }

  // ------------------------------------------------------------ bez WebGL: to samo płótno, przed nim narysowana rama okna, parapet i zasłona, a całość przez ten sam raster i paletę co salon
  let ekran = null, rama2 = null, lut = null;
  const KAM = (w, h) => ({ x: 2.62 - Math.max(0, w / h - 1.6) * .42, y: 1.23, d: 1.02, f: h * 1.0252 });      // to samo miejsce przy szybie co kadr „naprzeciwko” w salon.js
  const rzut = (w, h) => { const k = KAM(w, h); return { X: (x, z) => w / 2 + (x - k.x) / (k.d - z) * k.f, Y: (y, z) => h / 2 + (k.y - y) / (k.d - z) * k.f, m: z => k.f / (k.d - z) }; };
  function ramaOkna(U) {
    const c = plotnoN(U.w, U.h + 8), g = pedzel(c), H1 = U.h + 8, b = Math.round(U.glowna.b), lin = (x, y, w, h, kol, pion) => { const q = g.createLinearGradient(x, y, pion ? x : x + w, pion ? y + h : y); kol.forEach((k, i) => q.addColorStop(i / (kol.length - 1), K[k] || k)); g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const bryla = (x, y, rx, ry, kol) => { const q = g.createRadialGradient(x - rx * .5, y - ry * .3, 1, x - rx * .2, y, rx * 1.2); kol.forEach((k, i) => q.addColorStop(i / (kol.length - 1), K[k])); g.fillStyle = q; for (let j = Math.ceil(-ry); j <= ry; j++) { const w = rx * Math.sqrt(1 - (j / ry) ** 2); g.fillRect(Math.round(x - w), Math.round(y + j), Math.round(2 * w), 1); } };
    const kaczuszka = (x, y, s) => { bryla(x - 27 * s, y - 23 * s, 9 * s, 6 * s, ['t', 's', 'e']); bryla(x - 3 * s, y - 16 * s, 25 * s, 16 * s, ['u', 't', 's', 'e', 'c']); bryla(x + 23 * s, y - 37 * s, 8 * s, 4 * s, ['q', 'p', 'n']); bryla(x + 9 * s, y - 40 * s, 13.5 * s, 13.5 * s, ['u', 't', 's', 'e']); const o = Math.max(2, Math.round(3.4 * s)); p(g, '0', Math.round(x + 16 * s), Math.round(y - 45 * s), o, o); };
    const zaslona = x0 => { for (let x = Math.round(x0); x < U.w; x++) p(g, ['1', '2', '2', '3', '2', '1', '0'][(x - Math.round(x0) >> 1) % 14 >> 1], x, 0, 1, H1); };
    if (U.pion) { lin(0, 0, U.glowna.a, H1, ['e', 'g', 'f']); lin(b, 0, U.w - b, H1, ['f', 'e', 'd']); kaczuszka(29, H1 + 2, .6); return c; }
    const { X, Y, m } = rzut(U.w, U.h), W2 = ['e', 'g', 'g', 'f'], y0 = Y(.935, 0), yp = Y(.885, 0), yk = Y(.885, .24); let e = 0;
    [[.975, 1.605], [1.755, 2.385], [2.535, 3.225]].forEach(o => { const a = Math.round(X(o[0], 0)), z = Math.round(X(o[1], 0)); if (a > e) { const w = a - e; if (w > 24) { lin(e, 0, w * .38, H1, W2); lin(e + w * .38, 0, w * .22, H1, ['w', 'v']); lin(e + w * .6, 0, w * .4, H1, W2); } else lin(e, 0, w, H1, W2); } e = Math.max(e, z); });      // słupki; między skrzydłami ciemna szpara
    lin(b, 0, 34, H1, ['g', 'f', 'e', 'd']); const cien = g.createLinearGradient(0, 0, 0, H1 * .8); [[0, .5], [1, 0]].forEach(k => cien.addColorStop(k[0], 'rgb(28 13 5 / ' + k[1] + ')')); g.globalCompositeOperation = 'source-atop'; g.fillStyle = cien; g.fillRect(0, 0, U.w, H1); g.globalCompositeOperation = 'source-over'; zaslona(b + 34);      // światło jest nisko, na parapecie, więc drewno u góry ciemnieje
    // parapet: dolna rama skrzydeł, czerwony blat i jego krawędź
    const k0 = X(2.5, 0), k1 = X(2.5, .24); lin(0, y0, X(2.385, 0), yp - y0, ['f', 'e', 'd'], true); for (let y = Math.round(yp); y < H1; y++) { const t = Math.min(1, (y - yp) / (yk - yp)); p(g, 'rgb(' + [74 + 44 * t, 24 + 16 * t, 15 + 5 * t].map(Math.round).join(' ') + ')', 0, y, Math.round(k0 + (k1 - k0) * t), 1); } lin(0, yk, k1, H1 - yk, ['n', 'o', 'n']);
    // rośliny w doniczkach: te same co w salonie, od lewej
    const lisc = (x, y, kt, dl, sz, k, k2) => { for (let t = 0; t < dl; t++) { const f = t / dl, w = Math.max(1, Math.round(sz * Math.min(1, f * 3 + .5) * (1 - f * f))), xx = Math.round(x + Math.sin(kt) * t - w / 2), yy = Math.round(y - Math.cos(kt) * t); p(g, k, xx, yy, w, 1); p(g, k2, xx, yy, Math.max(1, w >> 2), 1); } };
    const serce = (x, y, kt, dl, L, k, k2) => { const xx = Math.round(x + Math.sin(kt) * dl), yy = Math.round(y - Math.cos(kt) * dl); for (let t = 0; t < dl; t++) p(g, '4', Math.round(x + (xx - x) * t / dl), Math.round(y + (yy - y) * t / dl)); for (let t = 0; t < L * 2.6; t++) { const w = Math.round(L * Math.sin(Math.PI * Math.pow(t / (L * 2.6), .62)) * 1.05); p(g, k, xx - w, yy - L + t, 2 * w + 1, 1); p(g, '2', xx, yy - L + t); if (w > 1) p(g, k2, xx - w, yy - L + t, 1 + (w >> 2), 1); } };
    [[1.24, .06, .1, 'p', 1], [1.47, .08, .13, 'i', 1], [1.74, .062, .1, 'n', 1], [1.97, .075, .12, 'h', 0], [2.24, .07, .11, 'i', 1]].forEach(([x, r, wy, k, sercowe], n) => {
      const M = m(.12), xx = X(x, .12), dno = Y(.885, .12), h = wy * M, R = r * M, y = dno - h; if (xx < -R * 2) return;
      if (sercowe) [[-.95, .2, .036], [-.5, .27, .032], [-.16, .33, .034], [.3, .3, .036], [.62, .24, .03], [.8, .33, .028]].forEach((q, i) => serce(xx, y, q[0] + (n % 2 ? .1 : -.08), q[1] * M, Math.round(q[2] * M), i % 3 === 1 ? '5' : i % 3 ? '4' : '3', i % 3 === 1 ? '6' : '5')); else [[-.42, .4, '3', '4'], [.36, .47, 's', '5'], [-.2, .5, '4', '5'], [.18, .42, '3', '4'], [-.02, .46, '5', '6']].forEach(q => lisc(xx, y, q[0], q[1] * M, .06 * M, q[2], q[3]));
      for (let i = 0; i < h; i++) { const w = R * (1 - .24 * i / h); lin(xx - w, y + i, 2 * w, 1, k === 'p' ? ['p', 'o', 'n', 'm'] : k === 'n' ? ['o', 'n', 'm', 'a'] : k === 'h' ? ['h', 'g', 'e', 'c'] : ['j', 'h', 'f', 'c']); } p(g, 'a', Math.round(xx - R), Math.round(y), Math.round(2 * R), Math.max(2, Math.round(R * .16)));
    });
    kaczuszka(X(2.4, .12), Y(.885, .12), m(.12) * 2 / 683); return c;      // ktoś patrzy na blok, tak samo jak w salonie
  }
  function naEkran() {
    if (!ekran) { ekran = document.createElement('canvas'); ekran.className = 'szklo'; ekran.setAttribute('aria-hidden', 'true'); sala.prepend(ekran); }
    if (ekran.width !== U.w || ekran.height !== U.h) { ekran.width = U.w; ekran.height = U.h; } ekran.style.width = U.w * U.px + 'px'; ekran.style.height = U.h * U.px + 'px'; if (!rama2 || rama2.U !== U) { rama2 = ramaOkna(U); rama2.U = U; const d = pedzel(rama2).getImageData(0, 0, rama2.width, rama2.height).data; rama2.maska = Uint8Array.from({ length: d.length / 4 }, (_, i) => d[i * 4 + 3] > 127 ? 1 : 0); }
    if (!lut) { lut = new Uint8Array(32768 * 3); const lab = (r, g, b) => { [r, g, b] = [r, g, b].map(v => Math.pow(v / 255, 2.2)); const l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; }, Q = Object.values(K).map(h => { const c = parseInt(h.slice(1), 16), t = [c >> 16, c >> 8 & 255, c & 255]; return [t, lab(...t)]; });
      for (let i = 0; i < 32768; i++) { const c = lab((i >> 10) * 8.23, (i >> 5 & 31) * 8.23, (i & 31) * 8.23); let n = 9, w = 0; Q.forEach((q, j) => { const d = (c[0] - q[1][0]) ** 2 * 1.1 + ((c[1] - q[1][1]) ** 2 + (c[2] - q[1][2]) ** 2) * 2.2; if (d < n) { n = d; w = j; } }); lut.set(Q[w][0], i * 3); } }
    const g = pedzel(ekran), n = pochylenie(); WAR.forEach(l => g.drawImage(l.c, l.x, l.y - przes(l))); g.filter = ciemno() ? 'brightness(.45)' : 'none'; g.drawImage(rama2, 0, -n); g.filter = 'none'; const im = g.getImageData(0, 0, U.w, U.h), t = im.data;
    for (let y = 0, i = 0; y < U.h; y++) for (let x = 0; x < U.w; x++, i += 4) { const v = 1 - ((x / U.w - .5) ** 2 + (y / U.h - .5) ** 2) * .42, s = (B4[((rama2.maska[(y + n) * U.w + x] ? y : y + S) & 3) * 4 + (x & 3)] / 16 - .47) * 29, q = n => Math.max(0, Math.min(31, Math.round((t[i + n] * v + s) / 8.23))), k = (q(0) << 10 | q(1) << 5 | q(2)) * 3; t[i] = lut[k]; t[i + 1] = lut[k + 1]; t[i + 2] = lut[k + 2]; }      // raster jedzie razem z blokiem, tak samo jak w salonie
    g.putImageData(im, 0, 0);
  }

  // ------------------------------------------------------------ życie: kto kiedy ma się ruszyć. Rzadko i spokojnie; przy ograniczonym ruchu wszystko stoi, a piętra, których nie widać, śpią
  let tu = false, wSalonie = false, petla = 0, lot = null; const ile = (a, b) => a + Math.random() * (b - a), typ = n => () => U.okna.filter(o => o.sz && o.typ === n && widacRzad(o.rz)).map(o => o.s), naOku = q => q.wl === 2 && q.o && widacRzad(q.o.rz), pr = n => () => PR.filter(q => q.scena === n && naOku(q)).map(q => q.s), kocur = () => U.okna.some(o => o.kot && widacRzad(o.rz)) ? [KOT] : [];
  const pokaz = () => { if (!U) return; maluj(); if (lataj) window.Salon.odswiezBlok(); else naEkran(); };
  const seria = (co, kroki) => { let i = -1; return L => { i = (i + 1) % kroki.length; L.forEach(s => { s[co] = kroki[i][0]; }); return kroki[i][1]; }; }, licz = (co, ms) => L => { L.forEach(s => { s[co] = (s[co] || 0) + 1; }); return ms; };
  const MIGA = [[1, [1500, 3600]], [2, 120], [0, 130], [2, 90], [1, 240], [0, 110], [2, [1100, 2600]], [0, 120], [1, 140], [2, 100]]; let miga = 0;      // prototyp: seria mignięć, potem chwila spokoju
  const ZADANIA = [                              // kto, co robi i za ile (ms) znowu; para liczb to losowa chwila między nimi
    [pr('pracownia-ram'), seria('poza', [[0, 1500], [1, 130], [2, 2900], [1, 130]])],
    [() => PR.filter(q => naOku(q) && migocze(q)), L => { miga = (miga + 1) % MIGA.length; L.forEach(q => { q.s.blysk = q.nad ? 2 : MIGA[miga][0]; }); return MIGA[miga][1]; }],
    [pr('ostatnia-brama'), seria('statek', [[0, 260], [1, 260], [2, 260], [3, 260], [4, 260], [5, 260], [6, [2000, 5000]]])],
    [pr('krowodrza'), seria('zuje', [[1, 260], [0, 200], [-1, 260], [0, 200], [1, 260], [0, 200], [-1, 260], [0, [1800, 4200]]])], [pr('krowodrza'), seria('mruga', [[true, 150], [false, [2600, 6000]]])], [pr('krowodrza'), seria('ucho', [[true, 140], [false, 140], [true, 140], [false, [6000, 11000]]])],
    [pr('salon'), licz('nuta', 540)], [kocur, seria('mruga', [[true, 190], [false, 4500]])], [kocur, seria('ogon', [[true, 420], [false, [6000, 12000]]])],
    [typ('telewizor'), L => { L.forEach(s => { s.blysk = 1 - (s.blysk || 0); }); return [500, 1900]; }], [typ('taniec'), licz('krok', 660)], [typ('choinka'), licz('lampki', 1000)], [typ('kuchnia'), licz('para', 420)],
    [typ('cien'), L => { let idzie = false; L.forEach(s => { s.x = s.x === undefined || s.x === null ? -13 : s.x < 40 ? s.x + 1 : null; if (s.x !== null) idzie = true; }); return idzie ? 130 : [15000, 32000]; }],
    [typ('gasnie'), seria('jest', [[true, [12000, 26000]], [false, [6000, 14000]]])], [() => U.okna.filter(o => o.typ === 'klatka'), schody], [() => KTOS.x !== null || widacUlice() && performance.now() > KTOS.kiedy && !U.okna.some(o => o.typ === 'klatka') ? [KTOS] : [], idzieKtos],
    [typ('akwarium'), L => { L.forEach(s => { s.ryba = Math.max(-4, Math.min(10, (s.ryba || 0) + (Math.random() < .5 ? -1 : 1))); }); return 850; }], [typ('pies'), seria('zieje', [[true, 260], [false, 260], [true, 260], [false, 260], [true, 260], [false, [3000, 8000]]])],
    [() => widacUlice() || TRAM.x !== null ? [TRAM] : [], jedzTramwaj], [() => U.zima || NOC.pogoda ? [U] : [], () => { AURA.krok++; padaj(true); return AURA.deszcz ? 75 : 120; }], [() => WEJSCIE && WEJSCIE.ruch && U.przed && widacUlice() ? [WEJSCIE] : [], L => { const ms = L[0].ruch(L[0].s, U); wejscieOdNowa(); return ms; }], [() => znak && znak.zyj ? [znak] : [], L => L[0].zyj(performance.now()) || 900],
  ].concat(SAS ? SAS.zadania : [], NOC.zadania || []).map(z => ({ kto: z[0], f: z[1], t: 0 }));
  function zyj() {
    clearTimeout(petla); if (!tu || spokoj.matches) return; const t = performance.now(); let zmiana = false;
    if (!document.hidden) ZADANIA.forEach(z => { if (z.t > t) return; const L = z.kto(), d = L.length ? z.f(L) : 900; z.t = t + (Array.isArray(d) ? ile(d[0], d[1]) : d); if (L.length) zmiana = true; }); if (zmiana) pokaz(); petla = setTimeout(zyj, TRAM.x !== null || znak && znak.zyj ? 55 : 120);
  }
  function spokojnie() { PR.forEach(q => { q.s = { poza: 2, blysk: 1, statek: 3, nuta: 1 }; }); KOT.mruga = KOT.ogon = false; pustaUlica(); if (WEJSCIE) Object.assign(WEJSCIE.s, NOC.wejscie.s); if (SAS) SAS.spocznij(); SCHODY.rz = -1; if (U && !SAS) U.okna.forEach(o => { if (o.s) { o.s.jest = o.typ !== 'klatka'; delete o.s.kto; o.s.x = o.typ === 'cien' ? 14 : null; } }); }
  function mrugaj(tak) { if (tu || !U || !!KOT.mruga === tak || !kocur().length) return; KOT.mruga = tak; pokaz(); }      // z pokoju, przez zwykłe okno, widać tylko, że kot mruga (woła salon.js)

  // ------------------------------------------------------------ sala: tabliczki pod oknami, karteczki od naszej strony szyby, przybliżanie
  const lista = sala.querySelector('.szyba'), okno = document.getElementById('powiekszenie'), div = (n, gdzie) => { const d = document.createElement('div'); d.className = n; if (gdzie) gdzie.append(d); return d; };
  const zaSzyba = div('za-szyba'), zBlokiem = div('z-blokiem', zaSzyba), znakBlok = div('miejsce-znaku'), znakSzyba = div('miejsce-znaku', zaSzyba); lista.before(zaSzyba); zBlokiem.append(lista, znakBlok);      // ostra warstwa: „z-blokiem” jedzie razem z obrazem, reszta stoi z naszym oknem
  PR.forEach(q => {
    if (q.pusty) return; const t = document.createElement('span'), n = q.li.querySelector('b').textContent; t.className = 'szyldzik'; t.setAttribute('aria-hidden', 'true'); t.textContent = n; (q.a || q.li).append(t);
    if (q.a) { const alt = q.a.querySelector('img').alt; q.a.setAttribute('aria-label', alt.startsWith(n) ? alt : n + ', ' + alt[0].toLowerCase() + alt.slice(1)); }      // zrzuty wczytują się dopiero, gdy ktoś wejdzie w okno, więc nazwę linku niesie aria-label
  });
  const opisKota = document.querySelector('#tabliczki [data-rzecz="kot"]'), chmurka = () => document.querySelector('.chmurka'); let oKocie = null, chT = 0, chS = 0;
  if (opisKota) { const li = document.createElement('li'); li.className = 'kotek'; oKocie = document.createElement('button'); oKocie.type = 'button'; oKocie.className = 'okno-kota'; oKocie.setAttribute('aria-label', opisKota.querySelector('b').textContent); li.append(oKocie); if (PR[1]) PR[1].li.after(li); else lista.append(li); oKocie.addEventListener('click', async () => {      // na liście stoi tam, gdzie w bloku, więc klawisz Tab schodzi po piętrach
    const c = chmurka(); if (c) { c.innerHTML = opisKota.innerHTML; c.classList.add('jest'); chS = S; if (sala.classList.contains('kotwica')) powiesKota(); clearTimeout(chT); chT = setTimeout(() => c.classList.remove('jest'), 7000); } if (spokoj.matches) return; for (const v of [true, false, true, false]) { KOT.mruga = v; pokaz(); await spij(v ? 420 : 160); }      // kocie „lubię cię”: powolne mrugnięcie
  }); }
  let prost = []; const wspolne = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)), naSzybie = (r, s) => ({ x: r.x, y: r.y - s * U.px, w: r.w, h: r.h });      // okna projektów razem z tabliczkami (w bloku i na ekranie przy przewinięciu s); ile pikseli zasłania jedno drugiemu
  function miejsce(r, w, h, L, s) {              // z kilku miejsc obok okna r wybiera to, które najmniej zasłania projekty, nazwę sali i taśmę
    const W = innerWidth, t = document.querySelector('.dalej-sale').getBoundingClientRect(), O = [{ x: 0, y: 0, w: W, h: 84, f: .4 }, { x: t.x, y: t.y, w: t.width, h: t.height, f: 1.5 }].concat([...znakSzyba.children].map(z => { const q = z.getBoundingClientRect(); return { x: q.x - 20, y: q.y - 12, w: q.width + 40, h: q.height + 24, f: 9 }; })); let naj = null;      // kasety windy karteczka nie dotyka wcale
    L.forEach((c, k) => {
      const q = { x: Math.max(10, Math.min(W - w - 10, r.x + c[0])), y: Math.max(8, Math.min(innerHeight - h - 10, r.y + c[1])), w: w, h: h }; q.ile = k * 60 + (Math.abs(q.x - r.x - c[0]) + Math.abs(q.y - r.y - c[1])) * 3 + wspolne(q, r) * 2.5; prost.map(p => naSzybie(p, s)).concat(O).forEach(p => { q.ile += wspolne(q, p) * (p.f || 1.5); });
      if (!naj || q.ile < naj.ile) naj = q;
    }); return naj;
  }
  function rozloz() {                            // okna i tabliczki na swoje miejsca w bloku
    const X = U.px, kas = U.pion && znakSzyba.querySelector('.winda'), brzeg = y => kas && y + 26 > kas.offsetTop && y < kas.offsetTop + kas.offsetHeight ? kas.offsetLeft - 5 : Infinity;      // na małym telefonie kaseta windy zasłaniała koniec nazwy projektu, zanim ktokolwiek przewinął
    sala.style.setProperty('--px', X + 'px'); prost = PR.map(q => { const t = q.li.querySelector('.szyldzik'), w = Math.max(OW * X, t ? t.offsetWidth : 0); const l = q.o.x * X - (w - OW * X) / 2, L = Math.max(q.o.sz.a * X + 5, Math.min(q.o.sz.b * X - w - 5, brzeg((q.o.y + 38) * X) - w, l)); q.li.style.setProperty('--dx', L - l + 'px'); return { x: L, y: q.o.y * X, w: w, h: (OH + 13) * X }; });      // tabliczka nie wchodzi na ramę naszego okna
    if (oKocie) { const k = U.okna.find(o => o.kot); oKocie.hidden = !k; if (k) { oKocie.style.left = k.x * X + 'px'; oKocie.style.top = k.y * X + 'px'; } powiesKota(); }
    PR.forEach((q, i) => { const r = prost[i]; q.li.style.setProperty('--ox', q.o.x * X + 'px'); q.li.style.setProperty('--oy', r.y + 'px'); q.li.style.setProperty('--bok', -Math.max(3 * X, (r.w - OW * X) / 2 + 7) + 'px'); przyklej(q, S); });
  }
  function przyklej(q, s) {                      // karteczka tam, gdzie przy tym przewinięciu nie zasłoni okna innego projektu
    const X = U.px, r = naSzybie(prost[PR.indexOf(q)], s), n = q.li.querySelector('figcaption'), nw = n.offsetWidth || 220, nh = n.offsetHeight || 150, lupa = sala.classList.contains('znaczy-lupa'), od = (lupa ? 29 : sala.classList.contains('znaczy-kolko') ? 12 : 0) * X, sx = (q.o.x + OW / 2) * X - r.x, P0 = lupa ? sx + 49 * X : r.w + od, L0 = lupa ? sx - 49 * X : -od,
      m = miejsce(r, nw, nh, [[P0 + 14, -14], [L0 - nw - 20, -14], [P0 + 14, r.h - nh], [L0 - nw - 20, r.h - nh], [(r.w - nw) / 2, r.h + 6 + od], [(r.w - nw) / 2, -nh - 12 - od]], s);      // P0 i L0: prawy i lewy brzeg tego, co wyróżnia okno (kółko albo lupa z wyroznienie.js)
    q.li.style.setProperty('--nx', Math.round(m.x - q.o.x * X) + 'px'); q.li.style.setProperty('--ny', Math.round(m.y - r.y) + 'px');
  }
  function powiesKota() {                        // tabliczka wisi przy oknie kota, jak mosiężne tabliczki projektów
    const c = chmurka(), k = U && U.okna.find(o => o.kot); if (!c || !k || !c.classList.contains('jest')) return; const X = U.px, r = naSzybie({ x: k.x * X, y: k.y * X, w: OW * X, h: (OH + 3) * X }, S), w = c.offsetWidth, h = c.offsetHeight, dol = Math.max(...prost.slice(0, 3).map(p => p.y + p.h)) - S * X;
    const m = miejsce(r, w, h, [[(r.w - w) / 2, r.h + 5], [-6, r.h + 5], [r.w - w + 6, r.h + 5], [r.w + 14, 0], [-w - 14, 0], [(innerWidth - w) / 2 - r.x, dol + 5 - r.y], [(r.w - w) / 2, -h - 10]], S); H.style.setProperty('--kx', Math.round(m.x) + 'px'); H.style.setProperty('--ky', Math.round(m.y) + 'px');
  }
  function ustaw(p) {                            // woła strona.js po wejściu i po każdej zmianie rozmiaru; prawda = okna są przypięte do bloku
    wSalonie = !!p; if (!wSalonie) { const dpr = devicePixelRatio || 1, wie = Math.max(170, Math.min(300, innerHeight / 3)), px = Math.max(1, Math.round(innerHeight / wie * dpr)) / dpr, w = Math.ceil(innerWidth / px), h = Math.ceil(innerHeight / px), { X, Y } = rzut(w, h), k = (a, b, y) => ({ a: Math.max(X(a, -.03), X(a, .02)), b: Math.min(X(b, -.03), X(b, .02)), d: Y(y, -.03) }); if (!U || !WAR.length || U.w !== w || U.h !== h || lataj) plotno(w, h, px, w < h ? [{ a: w * .046, b: w * .932, d: h * 1.02 }] : [k(1.755, 2.385, .935), k(2.535, 3.225, .62)]); } else if (ekran) { ekran.remove(); ekran = null; }
    const ok = !!U && U.sa && U.px * OW > 99; sala.classList.toggle('kotwica', ok); if (ok) { wybierzZnak(); rozloz(); } widok(); if (ok && lot) lupa(lot, 1); if (spokoj.matches) spokojnie(); if (tu) { pokaz(); odkryj(); } return ok;      // po obróceniu telefonu na szybie bywa projekt, którego jeszcze nikt nie zapalił
  }
  document.fonts.ready.then(() => { if (tu && sala.classList.contains('kotwica')) rozloz(); });      // szerokość tabliczek znamy dopiero, gdy jest krój
  const zapalone = (q, tak) => q.li.classList.toggle('swieci', tak), widacOkno = o => o.y + OH * .7 - S < U.h && o.y + OH * .5 - S > 0;
  async function zapal() {                       // wchodzisz: okna projektów, które widać, mrugają po kolei jak świetlówki i pod każdym pojawia się tabliczka. Gdy wracasz, tylko tabliczki
    const moj = ++zapal.nr, znowu = zapal.bylo; PR.forEach(q => { q.nad = 0; q.zas = 1; zapalone(q, false); if (!q.pusty) q.wl = 2; }); if (spokoj.matches) { PR.forEach(q => zapalone(q, true)); pokaz(); return; }
    PR.forEach(q => { if (!q.pusty && !q.znany && q.o && !widacOkno(q.o)) q.wl = 0; }); pokaz(); await spij(160); for (const q of PR) { if (moj !== zapal.nr) return; if (q.pusty || !q.o || q.znany && !widacOkno(q.o)) { zapalone(q, true); continue; } if (widacOkno(q.o)) await rozswietl(q, znowu && q.znany ? [[2, 90]] : 0); }
  }
  zapal.nr = 0;
  async function rozswietl(q, kroki) { q.znany = true; const moj = zapal.nr; for (const [w, ms] of kroki || [[1, 60], [0, 70], [1, 60], [2, 90]]) { if (moj !== zapal.nr) return; q.wl = q.li.classList.contains('wskazany') ? 2 : w; pokaz(); await spij(ms); } if (moj === zapal.nr) zapalone(q, true); }
  const odkryj = () => PR.forEach(q => { if (!q.pusty && !q.znany && q.o && widacOkno(q.o) && zapal.nr && tu) rozswietl(q); });      // projekt niżej zapala się dopiero wtedy, gdy do niego dojedziesz
  let mysz = null; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mysz = [e.clientX, e.clientY]; }); H.addEventListener('pointerleave', () => { mysz = null; });
  const wskazane = q => { const e = mysz && document.elementFromPoint(mysz[0], mysz[1]); return !!e && q.li.contains(e) || q.li.matches(':has(:focus-visible)') && widacOkno(q.o); };      // nie :hover, bo gdy blok jedzie pod nieruchomą myszką, przeglądarka jeszcze o tym nie wie
  async function wskaz(q, tak) { const moj = ++q.zeton, cel = tak ? 2 : 0; if (tak && !q.li.classList.contains('wskazany')) { if (sala.classList.contains('kotwica')) przyklej(q, celS()); q.li.classList.add('wskazany'); if (!spokoj.matches) reakcja(q); } else if (!tak) q.li.classList.remove('wskazany'); while (q.nad !== cel) { q.nad = spokoj.matches ? cel : q.nad + (tak ? 1 : -1); q.zas = 1 - q.nad / 2; pokaz(); if (!spokoj.matches) await spij(70); if (moj !== q.zeton) return; } }
  async function reakcja(q) { const c = { krowodrza: 'ucho', salon: 'kwak' }[q.scena]; if (c) for (const v of [1, 0, 1, 0]) { q.s[c] = v; pokaz(); await spij(120); } }      // krowa strzyże uchem, kaczka kwacze
  const patrz = x => { let z = false; const gdzie = (o, s) => { const d = Math.max(-1, Math.min(1, Math.round((x / U.px - o.x - 22) / 60))); if (s.patrzy !== d) { s.patrzy = d; z = true; } }; U.okna.forEach(o => { if (o.kot) gdzie(o, KOT); else if (o.pr && o.pr.scena === 'krowodrza') gdzie(o, o.pr.s); }); if (z) pokaz(); };      // zwierzaki w oknach wodzą za tobą wzrokiem

  // ------------------------------------------------------------ przewijanie: blok jedzie za szybą zawsze o całe piksele salonu, a tabliczki, karteczka i znak w tej samej klatce co obraz
  let glowa = 0, dokad = 0, rusza = false, poz = 0, cel = 0, pred = 0, jak = '', klatka = 0, ost = 0, opor = null, palec = null, zlapany = false, przewijal = false, tempo = 55, ostKolko = 0;
  const wolno = () => tu && !!U && !lot && sala.classList.contains('kotwica') && !(okno && okno.open), konce = v => Math.max(0, Math.min(U.zakres, v)), celS = () => jak === 'cel' && klatka ? Math.round(cel) : S;
  const pochylenie = () => U ? Math.round(6 * konce(S) / U.zakres) : 0;      // im niżej patrzysz, tym mocniej się wychylasz: rama, rośliny i kaczka unoszą się po jednym pikselu, najwyżej o sześć
  const dane = () => ({ s: S, postep: U ? konce(S) / U.zakres : 0, pietro: U ? Math.round((1 - konce(S) / U.zakres) * PIETER) : PIETER, rusza: !!jak, przewijal: przewijal });
  function widok() { const dx = lataj && wSalonie ? window.Salon.przesunBlok(glowa * .036, pochylenie()) : 0; if (U) znakSzyba.style.translate = -Math.round(glowa * .036 * (U.pion ? U.w * 1.287 : U.h * 1.005)) * U.px + 'px ' + -pochylenie() * U.px + 'px'; if (!sala.classList.contains('kotwica')) { zBlokiem.style.translate = ''; return; } zBlokiem.dataset.dx = dx * U.px; zBlokiem.style.translate = dx * U.px + 'px ' + -S * U.px + 'px'; }
  function ustawS(n) {
    if (n === S) return; S = n; powiedz(); maluj(); padaj(); widok(); if (lataj) { window.Salon.odswiezBlok(); window.Salon.rysuj(); } else naEkran();
    if (Math.abs(S - chS) > 8 && chmurka() && chmurka().classList.contains('jest')) chmurka().classList.remove('jest'); odkryj();
  }
  function powiedz() { const d = dane(); if (znak && znak.przewin) znak.przewin(d); sala.dispatchEvent(new CustomEvent('przewija', { bubbles: true, detail: d })); }
  function krok(t) {
    const dt = Math.max(1, Math.min(48, t - ost)); ost = t; klatka = 0; let dalej = true;
    if (opor) { if (t >= opor.t) { poz = opor.L.shift(); opor.t = t + 58; if (!opor.L.length) { opor = null; dalej = false; } } }
    else if (jak === 'palec') dalej = false;
    else if (jak === 'rozped') { poz += pred * dt; pred *= Math.exp(-dt / 240); if (poz !== konce(poz)) { const k = konce(poz); poz = k; uderz(k, Math.abs(pred) * 5); } else if (Math.abs(pred) < .025) dalej = false; }
    else { poz += (cel - poz) * (1 - Math.exp(-dt / tempo)); if (Math.abs(cel - poz) < .5) { poz = cel; dalej = false; } }
    ustawS(Math.round(poz)); if (dalej) klatka = klatka || requestAnimationFrame(krok); else if (jak !== 'palec') stoj();
  }
  function ruszaj(co, ms) { jak = co; tempo = ms || 55; if (!sala.classList.contains('jedzie')) sala.classList.add('jedzie'); if (!klatka) { ost = performance.now() - 16; klatka = requestAnimationFrame(krok); } }
  function stoj() { const jechal = !!jak; jak = ''; sala.classList.remove('jedzie'); poz = cel = S; if (jechal) { powiedz(); pokaz(); } PR.forEach(q => { if (!q.o || lot) return; if (wskazane(q)) wskaz(q, true); else if (q.li.classList.contains('wskazany')) wskaz(q, false); }); }      // karteczka czeka, aż blok stanie: przy szybkim przewijaniu nie wyskakuje z każdego okna po drodze
  function uderz(koniec, sila) { if (spokoj.matches) return; const a = Math.max(3, Math.min(7, sila)), k = koniec ? 1 : -1; opor = { t: 0, L: [.6, 1, .7, .3, 0].map(x => koniec + k * Math.round(a * x)) }; ruszaj('opor'); }      // dach i ulica: blok dojeżdża, ugina się o parę pikseli i wraca skokami
  function jedzDo(v, o) {                         // v: przewinięcie w pikselach salonu; skok: od razu, bez jazdy
    if (!U) return; cel = konce(Math.round(v)); opor = null; if (o && o.skok || spokoj.matches || !tu) { cancelAnimationFrame(klatka); klatka = 0; poz = cel; ustawS(cel); stoj(); } else if (cel !== S || klatka) ruszaj('cel', o && o.ms || 110);
  }
  function uzyto() { if (przewijal) return; przewijal = true; sala.classList.add('przewijal'); }
  const zeStrony = e => e.target.closest && e.target.closest('#naprzeciwko, .dalej-sale, .chmurka, #lancuszek, #scena');
  addEventListener('wheel', e => {
    if (!wolno() || e.ctrlKey || !zeStrony(e) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); const t = performance.now(), swieze = t - ostKolko > 260, od = konce(jak === 'cel' && klatka ? cel : S), d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode ? innerHeight : 1) / U.px; ostKolko = t;
    if (konce(od + d) === od) { if (swieze && !opor && S === od) uderz(od, 4); return; } uzyto(); opor = null; cel = konce(od + d); if (spokoj.matches) jedzDo(cel); else ruszaj('cel', 55);
  }, { passive: false });
  // palec: blok idzie za nim jeden do jednego, a puszczony jedzie jeszcze kawałek. Ruch w bok zostaje dla przeglądarki (touch-action w sala.css), więc gest powrotu działa
  const guma = v => { const k = konce(v), x = Math.abs(v - k); return x ? k + Math.sign(v - k) * Math.round(12 * (1 - Math.exp(-x / 40)) / 2) * 2 : v; };
  sala.addEventListener('pointerdown', e => { zlapany = false; if (e.pointerType === 'mouse' || !wolno() || palec || e.target.closest('.brak')) return; zlapany = !!klatka && jak === 'rozped'; if (klatka) { cancelAnimationFrame(klatka); klatka = 0; } opor = null; if (jak) stoj(); palec = { id: e.pointerId, y: e.clientY, od: S, idzie: 0, slad: [[e.timeStamp, e.clientY]] }; });
  addEventListener('pointermove', e => {
    if (!palec || e.pointerId !== palec.id) return; const d = palec.y - e.clientY; if (!palec.idzie) { if (Math.abs(d) < 7) return; palec.idzie = Math.sign(d) * 7; uzyto(); } palec.slad.push([e.timeStamp, e.clientY]); if (palec.slad.length > 12) palec.slad.shift(); poz = guma(palec.od + (d - palec.idzie) / U.px); ruszaj('palec');
  });
  const puszcza = e => {
    if (!palec || e.pointerId !== palec.id) return; const q = palec, L = q.slad.filter(s => e.timeStamp - s[0] < 90); palec = null; if (!q.idzie) return; if (klatka) { cancelAnimationFrame(klatka); klatka = 0; ustawS(Math.round(poz)); }
    const k = konce(S); if (S !== k) { opor = { t: 0, L: spokoj.matches ? [k] : [.55, .2, 0].map(x => k + Math.round((S - k) * x)) }; ruszaj('opor'); return; }
    pred = L.length > 1 && e.type === 'pointerup' ? Math.max(-1.7, Math.min(1.7, (L[0][1] - L[L.length - 1][1]) / Math.max(1, L[L.length - 1][0] - L[0][0]) / U.px)) : 0; if (Math.abs(pred) > .06 && !spokoj.matches) ruszaj('rozped'); else stoj();
  }; addEventListener('pointerup', puszcza); addEventListener('pointercancel', puszcza);
  // klawisze: strzałka to jedno piętro, PageDown i spacja tyle, ile widać, Home i End do dachu i na ulicę
  addEventListener('keydown', e => {
    if (!wolno() || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || e.target.closest && e.target.closest('input, textarea, select, [contenteditable]') || e.key === ' ' && e.target.closest && e.target.closest('button')) return;
    const P = U.pietro, str = Math.max(1, Math.round(U.h / P) - 1) * P, d = { ArrowDown: P, ArrowUp: -P, PageDown: str, PageUp: -str, ' ': e.shiftKey ? -str : str, Home: -9999, End: 9999 }[e.key]; if (!d) return; e.preventDefault(); const od = konce(jak === 'cel' && klatka ? cel : S); if (e.repeat && Math.abs(od - S) > P) return;
    if (konce(od + d) === od) { if (!e.repeat && !opor && S === od) uderz(od, 4); return; } uzyto(); jedzDo(od + d, { ms: Math.abs(d) > 999 ? 130 : 75 });
  });
  function dowiez(o) {                           // okno wskazane klawiaturą samo wjeżdża na widok, razem z tabliczką
    const gora = Math.ceil(96 / U.px), dol = Math.min(o.sz ? o.sz.d : U.h, U.h) - 6, y = o.y - celS(); if (y >= gora && y + OH + 13 <= dol) return; jedzDo(o.y - Math.round((gora + dol - OH - 13) / 2));
  }

  const przesun = v => { glowa = v; if (wSalonie && U) widok(); };
  async function wychylaj(v) {                   // za myszką wychylasz się przy oknie o kilka centymetrów: widać, że blok stoi po drugiej stronie ulicy
    dokad = v; if (rusza || !wSalonie) return; rusza = true; while (tu && !lot && Math.abs(dokad - glowa) > .06) { przesun(glowa + (dokad - glowa) * .4); await spij(60); } rusza = false;
  }

  function lupa(q, f) {                          // f od 0 do 1: okno rośnie i jedzie na środek ekranu
    const X = U.px, W = innerWidth, Hh = innerHeight, x = (q.o.x + OW / 2) * X, y = (q.o.y + OH / 2 - S) * X, K1 = Math.min(W * .94 / (OW * X), Hh * .8 / (OH * X)), k = Math.pow(K1, f), sx = x + (W / 2 - x) * f, sy = y + (Hh / 2 - y) * f; if (wSalonie) window.Salon.przybliz(x - sx / k, y - sy / k, k); else if (ekran) { ekran.style.transformOrigin = '0 0'; ekran.style.transform = f ? 'translate(' + (sx - x * k) + 'px,' + (sy - y * k) + 'px) scale(' + k + ')' : ''; }
  }
  async function wejdz(q) {                      // najpierw w okno, dopiero potem rzecz do ręki
    if (lot) return; if (klatka) { cancelAnimationFrame(klatka); klatka = 0; } opor = null; stoj(); lot = q; dokad = 0; przesun(0); zapal.nr++; PR.forEach(z => { if (!z.pusty) { z.wl = 2; zapalone(z, true); } }); if (!/^#/.test(q.a.getAttribute('href'))) new Image().src = q.a.href; sala.classList.add('blisko'); wskaz(q, true); for (const f of [.16, .34, .54, .76, 1]) { lupa(q, f); await spij(95); if (!tu) { lot = null; return; } } await spij(170);
    if (/^#/.test(q.a.getAttribute('href'))) { lot = null; wSalon(); } q.a.dataset.puszcza = 1; q.a.click(); delete q.a.dataset.puszcza;
  }
  async function wyjdz() { const q = lot; if (!q) return; for (const f of [.7, .4, .18, 0]) { lupa(q, f); await spij(70); if (!tu) break; } sala.classList.remove('blisko'); lot = null; if (!wskazane(q)) wskaz(q, false); }
  let doSalonu = 0;
  function wSalon() {                            // z dużych pikseli narysowanej sceny wyłania się prawdziwy salon: ta sama kanapa, kula i kaczka
    const S = window.Salon; if (!wSalonie) return; if (!doSalonu) S.naZmiane(async g => {
      if (doSalonu < 2 || g !== 'wejscie') return; doSalonu = 1; const h = S.stan().h; for (const k of [.15, .23, .36, .6]) { S.wiersze(Math.round(h * k)); S.rysuj(); await spij(105); if (S.gdzie() !== 'wejscie') break; } S.wiersze(0);
    }); doSalonu = 2;
  }

  // zwykłe okna też reagują na dotyk: u sąsiada gaśnie albo zapala się światło
  const punkt = e => [(e.clientX - (+zBlokiem.dataset.dx || 0)) / U.px, e.clientY / U.px + S], sasiad = e => { if (!U || !sala.classList.contains('kotwica') || lot) return null; const [x, y] = punkt(e); return U.okna.find(o => o.sz && !o.pr && !o.kot && x > Math.max(o.x, o.sz.a) && x < Math.min(o.x + o.w, o.sz.b) && y > o.y && y < o.y + OH && y - S < o.sz.d); };
  async function pstryk(o) {
    const ciemne = /^(ciemne|firana|zaslonieta)$/.test(o.typ), teraz = o.typ, potem = o.byl || (!ciemne ? 'ciemne' : o.w === WW ? 'kuchenne' : JASNE[(o.kol * 5 + o.rz * 3) % JASNE.length]); o.byl = teraz; o.s.jest = true;
    for (const [t, ms] of spokoj.matches || !ciemne ? [[potem, 0]] : [[potem, 60], [teraz, 70], [potem, 0]]) { o.typ = t; o.jasne = t === potem ? ciemne : !ciemne; pokaz(); await spij(ms); }
  }
  zaSzyba.addEventListener('click', e => {
    if (zlapany) { zlapany = false; e.preventDefault(); e.stopPropagation(); return; }      // dotknięcie, które zatrzymało jadący blok, niczego nie otwiera
    const li = e.target.closest('.projekt'), q = li && PR.find(q => q.li === li); if (!li) { if (e.target.closest('button, a') || !U || !sala.classList.contains('kotwica') || SAS && SAS.klik(...punkt(e)) || NOC.klik && NOC.klik(...punkt(e))) return; if (naWejsciu(...punkt(e))) { zagadnij(); return; } const o = sasiad(e); if (o) (SAS ? SAS.pstryk : pstryk)(o); return; } if (!q || !q.a || !sala.classList.contains('kotwica') || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('.brak, figcaption a') || document.activeElement.isContentEditable) return; if (q.a.dataset.puszcza) return;      // kto pisze na karteczce w wersji roboczej, nie wpada w okno
    if (spokoj.matches) { if (!e.target.closest('a')) q.a.click(); return; } e.preventDefault(); e.stopPropagation(); wejdz(q);
  }, true);
  PR.forEach(q => { q.li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !lot && !jak) wskaz(q, true); }); q.li.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; mysz = [e.clientX, e.clientY]; if (!lot && !jak && !wskazane(q)) wskaz(q, false); }); q.li.addEventListener('focusin', () => { if (!lot && document.activeElement.matches(':focus-visible') && sala.classList.contains('kotwica')) { dowiez(q.o); wskaz(q, true); } }); q.li.addEventListener('focusout', () => { if (!lot) wskaz(q, false); }); });
  if (oKocie) oKocie.addEventListener('focus', () => { const k = U && U.okna.find(o => o.kot); if (k && oKocie.matches(':focus-visible') && !lot) dowiez(k); });
  sala.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !U || !tu || lot || spokoj.matches) return; patrz(e.clientX); const o = sasiad(e); lista.style.cursor = o || naWejsciu(...punkt(e)) ? 'pointer' : ''; if (SAS) SAS.nad(o); if (sala.classList.contains('kotwica')) wychylaj(e.clientX / innerWidth * 2 - 1); }); if (okno) {
    okno.addEventListener('close', wyjdz);
    okno.querySelector('.awers').addEventListener('click', e => { const a = e.target.closest('.oprawa') && okno.querySelector('.awers .otworz'); if (tu && a) a.click(); });      // na zrzucie widać przyciski prawdziwej strony, więc klik w zrzut do niej prowadzi
    new MutationObserver(() => { const n = okno.querySelector('.awers b'), q = lot && n && PR.find(q => q.a && q.li.querySelector('b').textContent === n.textContent); if (!q || q === lot) return; wskaz(lot, false); lot = q; wskaz(q, true); const y = q.o.y - S; if (y < 34 || y + OH + 13 > U.h) { poz = cel = konce(q.o.y - Math.round(U.h / 2 - 20)); ustawS(poz); } lupa(q, 1); }).observe(okno.querySelector('.licz'), { childList: true });      // strzałki przenoszą też tło: za kartką widać okno następnego projektu, choćby było pięć pięter niżej
  }

  // ------------------------------------------------------------ znak przewijania: który działa, mówi klasa „znak-...” na #naprzeciwko (opis na górze pliku)
  const ZNAKI = {}, BAZA = document.currentScript.src, nazwaZnaku = () => (sala.className.match(/(?:^|\s)znak-([\w-]+)/) || [])[1] || '', zUkladem = z => z && z.uklad ? z : null; let nazwa = '', ulozony = null, wymiar = '';
  function wczytajZnak(n) { if (!n || ZNAKI[n] || document.querySelector('script[data-znak="' + n + '"]')) return; const s = document.createElement('script'); s.src = new URL('znak-' + n + '.js' + new URL(BAZA).search, BAZA); s.dataset.znak = n; document.head.append(s); }
  function wybierzZnak() {
    const n = nazwaZnaku(), z = ZNAKI[n] || null, wym = innerWidth + 'x' + innerHeight, nowy = ulozony !== U || wymiar !== wym; if (!U) return; ulozony = U; wymiar = wym; if (n === nazwa && z === znak) { if (!znak || !nowy) return; if (znak.uloz) znak.uloz(U, { zBlokiem: znakBlok, naSzybie: znakSzyba }); U.gotowe.fill(false); maluj(); domaluj(200); return; }      // wymiar: na iPhonie prawdziwe wymiary okna potrafią przyjść już po układzie bloku, więc znak układa się wtedy jeszcze raz
    wczytajZnak(n);
    const mury = znak && znak.mur || z && z.mur; if (znak && znak.wylacz) znak.wylacz(); znakBlok.replaceChildren(); znakSzyba.replaceChildren(); znak = z; nazwa = n; if (U.znak !== zUkladem(z)) { WAR = []; dispatchEvent(new Event('resize')); return; }      // znak przestawia okna: salon.js i ustaw() biorą nowe płótna, tak jak po zmianie rozmiaru
    if (z && z.uloz) z.uloz(U, { zBlokiem: znakBlok, naSzybie: znakSzyba });
    if (mury) { F = mur(U); G.clearRect(-MARG.l, -MARG.g, C.width, C.height); G.drawImage(F, -MARG.l, -MARG.g); } U.gotowe.fill(false); if (lataj) lataj(0, 0, C.width, C.height); maluj(); domaluj(200); if (znak && znak.przewin) znak.przewin(dane()); if (tu) pokaz();
  }
  const zAdresu = (location.search.match(/[?&]znak=([\w-]*)/) || [])[1]; if (zAdresu !== undefined) { sala.className = sala.className.replace(/(^|\s)znak-[\w-]+/g, ''); if (zAdresu) sala.classList.add('znak-' + zAdresu); }      // index.html?znak=winda#naprzeciwko pokazuje wybrany znak
  wczytajZnak(nazwaZnaku());      // od razu, żeby pierwsze płótna miały już właściwy układ okien

  const sprawdz = () => { if (nazwaZnaku() !== nazwa) wybierzZnak(); const t = sala.classList.contains('tu'); if (t === tu) return; tu = t; if (t) { if (U) { zapal(); zyj(); } } else { clearTimeout(petla); cancelAnimationFrame(klatka); klatka = 0; opor = palec = null; zapal.nr++; lot = null; glowa = dokad = 0; pustaUlica(); if (SAS) SAS.spocznij(); sala.classList.remove('blisko', 'jedzie'); clearTimeout(chT); if (chmurka()) chmurka().classList.remove('jest'); zapal.bylo = true; PR.forEach(q => { if (q.znany && !q.pusty) q.wl = 2; q.nad = 0; q.zas = 1; q.li.classList.remove('wskazany'); zapalone(q, false); }); if (U) { ustawS(konce(S)); poz = cel = S; jak = ''; if (lataj) window.Salon.przesunBlok(0, pochylenie()); } pokaz(); } }; new MutationObserver(sprawdz).observe(sala, { attributes: true, attributeFilter: ['class'] });
  let bylo = ciemno(); new MutationObserver(() => { if (ciemno() === bylo) return; bylo = ciemno(); if (U) pokaz(); }).observe(H, { attributes: true, attributeFilter: ['class'] });
  spokoj.addEventListener('change', () => { if (tu) { spokojnie(); zapal(); zyj(); } });

  return {
    plotno: plotno, okno: malujOkno, balkon: balkon, luna: luna, sasiedzi: SAS, ustaw: ustaw, mrugaj: mrugaj, przes: przes, warstwy: () => WAR, stan: () => ({ uklad: U, projekty: PR, maluj: maluj }), kot: () => { const k = U && U.okna.find(o => o.kot); return k ? [k.x + 2, k.y + 2, OW - 4, OH - 4, 12 + (KOT.patrzy || 0)] : null; },
    przewin: (v, o) => { if (U) jedzDo(v * U.zakres, o); }, przewinO: (px, o) => { if (U) jedzDo((jak === 'cel' && klatka ? cel : S) + px, o); }, doPietra: (n, o) => { if (U) jedzDo((1 - n / PIETER) * U.zakres, o); }, get postep() { return dane().postep; }, get pietro() { return dane().pietro; }, get przewijal() { return przewijal; }, get s() { return S; }, get uklad() { return U; },
    znak: (n, z) => { ZNAKI[n] = z; if (nazwaZnaku() === n) wybierzZnak(); }, odmaluj: (x, y, w, h) => { if (U) odmaluj(x, y, w, h); }, pokaz: pokaz, ktos: KTOS, noc: NOC, pora: PORA, przemaluj: przemaluj, pedzel: { p: p, kolo: kolo, blask: blask, raster: raster, obrazek: obrazek, K: K, spij: spij, spokoj: spokoj },
  };
})();
