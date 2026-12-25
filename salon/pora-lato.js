/* Lato: to, co za oknem jest tylko od 22 czerwca do 22 września. Ulica, niebo i pogoda tej pory są w noce.js, a co można tu wpisać, mówi opis na górze pora.js.
   Na stałe mieszkają tu: arbuz (dziesiąte piętro), namiot na balkonie (piąte), walizka (trzecie, tylko na szerokim ekranie), basenik (drugie) i pod nim ktoś z parasolem (pierwsze). Komar i spieczony czekają w ciemnych oknach, a na telefonie także walizka.
   Razem trzymają się basenik i parasol pod nim: dopóki na górze ktoś nurkuje, na dole kapie. To mieszkania imprezy i sąsiada z miotłą, więc cierpi ten sam człowiek.
   W swoje dni: wianek ze świeczką w basenie 23 i 24 czerwca (noc świętojańska), a od 1 do 24 sierpnia spadające gwiazdy, na niebie i w szybie za namiotem.
   Podglądy: index.html?pora=lato#naprzeciwko (stoi na 7 sierpnia, więc gwiazdy spadają) i index.html?dzien=2027-06-23#naprzeciwko (wianek). */
Pora.wpisz('lato', function (N) {
  'use strict';
  const dzis = N.pora.data, dnia = (m, od, po) => dzis.getMonth() === m - 1 && dzis.getDate() >= od && dzis.getDate() <= po, WIANKI = dnia(6, 23, 24), PERSEIDY = dnia(8, 1, 24), zadania = [], ob = (...w) => w.map(r => N.obrazek(...r)); let namioty = () => [];

  // ------------------------------------------------------------ spadająca gwiazda: raz na kilkanaście sekund, ukosem nad dachami, i tylko tam, gdzie naprawdę widać niebo. W tej samej chwili dziecko w namiocie pokazuje ją palcem
  const GWIAZDA = { f: 0, czeka: 34, tor: 1 };
  const perseidy = {
    pada: true,
    rusz() {
      const q = GWIAZDA; if (q.f) { if (++q.f > 13) { q.f = 0; q.czeka = 80 + Math.floor(Math.random() * 90); } } else if (--q.czeka < 0) { q.f = 1; q.tor ^= 1; }
      namioty().forEach(o => { const f = q.f > 0 && q.f < 6 ? q.f : 0; if ((o.s.spada || 0) !== f) o.s.spada = f; if (!!o.s.palec !== q.f > 1) o.s.palec = q.f > 1 ? 1 : 0; });
    },
    rysuj(g, U, S) {
      const q = GWIAZDA; if (!q.f || q.f > 9) return; const d = Math.round(S * N.TEMPO.niebo), K = U.klatka, [x0, y0] = !U.boczna ? [U.glowna.b + 5, 16] : q.tor ? [U.glowna.b - 32, 1] : [U.kraw + 34, 2];      // na przemian nad wieżami i nad maszynownią windy, a na telefonie pod nazwą sali, na tle zachodu
      for (let i = 0; i < 17; i++) { const n = q.f * 7 - i; if (n < 0 || i > (10 - q.f) * 5) continue; const x = Math.round(x0 - n), y = Math.round(y0 + n * .42) - d; if (x >= U.kraw - 1 && y >= U.dach - S - 1 || K && Math.abs(x - K.sr) < 15 && y > U.dach - S - 17) continue; N.p(g, i < 5 ? 'l' : U.boczna ? i < 10 ? 'z' : 'y' : i < 10 ? 'k' : 'r', x, y); if (i < 2) N.p(g, 'l', x, y + 1); }
    },
  };

  return {
    sceny(S) {
      const { scena, p, kolo, raster, obrazek, kontur, linia, sciana, cien, wklej, podloga, lampaWisi, lampaStoi, chrapie, licz, cykl, graj, dalej, pierwsze, swieci, widacOkno } = S;
      const ciemno = g => S.dawne.ciemne(g, { r: 0 }), kroki = (...K) => { let i = -1; return L => { i = (i + 1) % K.length; const [z, ms] = K[i]; L.forEach(o => { if (typeof z === 'function') z(o.s); else Object.assign(o.s, z); }); return ms; }; };      // jak cykl(), ale jeden krok zmienia kilka rzeczy naraz
      namioty = () => S.okna('latoNamiot');

      // arbuz na kolację, przy wiatraku. Pestki lecą, dokąd chcą
      const JE = kontur(obrazek('...aaaa.....', '..aaaaaa....', '..aaacccc...', '..aaccccc...', '..aacccccc..', '..aaccccc...', '...acccc....', '...bccc.....', '..bbbbbb....', '.bbbbbbbb...', 'bbbbbbbbbb..', 'bbbbbbbbbbb.', 'bbbb.bbbbbb.', 'bbbbb.bbbbb.', 'bbbbbbbbbbb.', 'bbbbbbbbbb..'), 1, -1, 'h', 7);
      const PLASTER = obrazek('IIIIIIIIIIIII', 'II0III0III0II', '.IIIIIIIIIII.', '.lII0III0IIl.', '..5lIIIIIl5..', '...55lll55...', '.....555.....'), POL = obrazek('....IIIIII....', '..IIII0IIIII..', '.lI0IIIII0IIl.', '5llIIII0IIIll5', '25lllIIIIlll52', '.525llllll525.', '.2.525.525.52.', '...25...25....');
      scena('arbuz', {
        opis: 'arbuz na kolację', oczy: [[4, 11]], klatki: [{ smigla: 0 }, { smigla: 1, kes: 1 }, { smigla: 2, kes: 2 }], start: { kes: 0 }, chwilowe: ['pestka'],
        rysuj(g, s) {
          const k = s.kes || 0, w = (s.smigla || 0) % 3; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 21, 6, 36); cien(g, 21, 10, 30, .84); p(g, 'b', 21, 0, 1, 2); p(g, '4', 19, 2, 5, 1); p(g, '5', 18, 3, 7, 2); p(g, 'l', 19, 5, 5, 1);
          kolo(g, 'c', 33, 11, 6); kolo(g, 'e', 33, 11, 5); for (let i = 0; i < 3; i++) { const a = (i / 3 + w / 9) * 6.283; linia(g, 'C', 33, 11, Math.round(33 + Math.cos(a) * 4), Math.round(11 + Math.sin(a) * 4)); linia(g, 'C', 33, 11, Math.round(33 + Math.cos(a + .35) * 4), Math.round(11 + Math.sin(a + .35) * 4)); } p(g, 'D', 32, 10, 2, 2); p(g, 'A', 32, 18, 2, 5); p(g, 'A', 30, 23, 6, 1);
          [[27, 8], [26, 13]].forEach(([x, y], i) => { for (let j = 0; j < 5; j++) p(g, i ? 'F' : 'E', x - j, y + Math.round(Math.sin(j * 1.3 + w * 2 + i)), 1, 1); });      // wstążki pokazują, że wieje
          wklej(g, JE, 0, 8); p(g, 'g', 0, 24, 40, 1); p(g, 'e', 0, 25, 40, 7); p(g, 'd', 0, 28, 40, 1); wklej(g, POL, 21, 16);
          wklej(g, PLASTER, 9, 14); const zjedzone = [[], [[10, 14, 3]], [[10, 14, 3], [14, 13, 3]], [[10, 14, 3], [14, 13, 3], [18, 14, 3]]][k]; zjedzone.forEach(q => { for (let j = -q[2]; j <= q[2]; j++) for (let i = -q[2]; i <= q[2]; i++) if (i * i + j * j <= q[2] * q[2] && q[1] + j >= 14) p(g, q[0] + i < 11 && q[1] + j > 15 ? 'b' : 'g', q[0] + i, q[1] + j); });
          p(g, 'c', 9, 18, 3, 2); p(g, 'c', 18, 18, 3, 2); linia(g, 'b', 9, 21, 10, 19); linia(g, 'b', 10, 22, 19, 20); if (s.pestka) { const q = [[13, 12], [18, 9], [23, 8], [28, 10]][s.pestka - 1]; p(g, '0', q[0], q[1], 2, 1); p(g, 'l', q[0] - 2, q[1]); }
        },
        ruch: [licz('smigla', 3, 150), cykl('kes', [0, 2600], [1, 2200], [2, 2200], [3, 1500])],
        klik: { gasi: o => graj(o, [1, 2, 3, 4, 0].map(n => [{ pestka: n }, 110])) },      // pierwszy klik: strzela pestką, drugi gasi światło
      });

      // ------------------------------------------------------------ jeden komar, jeden kapeć. Światła nie da się zgasić, bo wtedy zaczyna bzyczeć
      const LOWCA = kontur(obrazek('......a..aa.a....', '.....aaaaaaaaa...', '....aaaaaaaaaaa..', '...aaaaaaaaaaaa..', '...cccaaaaaaaaa..', '...ccccaaaaaaaa..', '..cccccaacaaaaa..', '.cccccccaccaaa...', '.cccccccccaaaa...', '...ccccccccaa....', '...cccccccca.....', '....ccccccc......', '...wwccccwwx.....', '..wxwwccxwwxww...', '.wwxwwxwwxwwxwww.', 'wxwwxwwxwwxwwxwww', 'wxwwxwwxwwxwwxwww', 'wxwwxwwxwwxwwxwww', 'wxwwxwwxwwxwwxwww', 'wxwwxwwxwwxwwxwww', 'wxwwxwwxwwxwwxwww', 'wxwwxwwxwwxwwxwww'), -1, -1, 'h', 12);
      const KAPEC = obrazek('..jIII...', '.jIIHIII.', 'jIIIHIIIH', 'jIIIHIIIH', 'jHHHHHHHH', 'jIIIHIIIH', 'jIIIHIIIH', 'jHHHHHlll', 'jIIIlllkl', 'jIllllll.', 'jllknnnn.', 'jnnnnnn..', 'jnnnnnn..', '.jnnnn...', '..jjj....'), KOMAR = obrazek('...........CC..', '.........CCCD..', '........CCCD...', '.....00.CCD....', '...0000000.....', '..00000000II...', '..0.00.00.IHII.', '.0..0..0...IHII', '0..0...0.....I.', '...0....0......', '..0.....0......', '..0......0.....');      // kapeć widać z boku, podeszwą do komara, a komar już raz dziś jadł
      const osemka = i => [Math.round(1 + 3 * Math.sin(i / 8 * 6.283)), Math.round(9 + 3 * Math.sin(i / 4 * 6.283))], BZYK = [[5, 9], [10, 6], [14, 10], [18, 13], [22, 9], [25, 14], [27, 17]];
      scena('latoKomar', {
        opis: 'jeden komar, jeden kapeć', oczy: [[30, 22]], klatki: [{ lot: 0 }, { lot: 3 }, { reka: 1 }, { reka: 2 }], start: { lot: 0 }, chwilowe: ['bzyk'],
        rysuj(g, s) {
          const r = s.reka || 0, L = s.lot || 0; sciana(g, ['k', 'j', 'i', 'g', 'f', 'e'], 9, 11, 36); cien(g, 12, 13, 29, .88); lampaWisi(g, 8, 1, '4', '5');
          const X = 16 - (r ? 1 : 0), Y = 10 + (r === 2 ? 1 : 0); wklej(g, LOWCA, X, Y);
          if (r < 2) { for (let i = 0; i < 9; i++) p(g, i % 3 === 1 ? 'x' : 'w', 33 + r + (i >> 2), 19 + i, 4, 1); p(g, 'y', 33 + r, 18, 4, 1); p(g, 'w', 30, 27, 8, 5); p(g, 'x', 32, 27, 1, 5); p(g, 'x', 35, 27, 1, 5); p(g, 'c', 33 + r, 13, 4, 5); p(g, 'h', 32 + r, 14, 1, 4); wklej(g, KAPEC, 30 + r, 0); p(g, 'c', 33 + r, 12, 4, 3); p(g, 'h', 33 + r, 12, 4, 1); }      // zamach
          else { [0, 1, 2, 3].forEach(i => linia(g, i === 1 ? 'x' : 'w', X + 3, 24 + i, 7, 19 + i)); p(g, 'c', 3, 18, 5, 4); wklej(g, KAPEC, 2, 5); p(g, 'c', 4, 17, 5, 3); p(g, 'h', 4, 17, 5, 1); [[14, 6, 4], [13, 10, 6], [14, 14, 4]].forEach(q => p(g, 'l', q[0], q[1], q[2], 1)); wklej(g, KOMAR, X + 2, 0); return; }      // znowu nie trafił, a komar siedzi mu na głowie
          if (L) for (let i = 2; i < 7; i++) { const q = osemka(L - i * .5); p(g, 'e', q[0] + 9, q[1] + 6); } const q = osemka(L); wklej(g, KOMAR, q[0], q[1]);
        },
        noc(g, s) {                              // leży i słucha: kropki to bzyczenie, coraz bliżej ucha
          ciemno(g); const n = s.bzyk === undefined ? 6 : s.bzyk; p(g, 'x', 31, 24, 9, 4); p(g, 'y', 31, 24, 9, 1); kolo(g, '0', 32, 22, 4); for (let x = 0; x < 31; x++) { const h = Math.round(4 + 1.6 * Math.sin(x * .16)); p(g, 'w', x, 29 - h, 1, h + 3); p(g, 'x', x, 29 - h); }
          for (let i = 1; i <= n; i++) { const a = BZYK[i - 1], b = BZYK[i]; [0, .34, .67].forEach(t => p(g, i > n - 2 ? 'y' : 'x', Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t + Math.sin(t * 3.14) * -1.4))); } const q = BZYK[n]; p(g, 'z', q[0], q[1], 2, 1); p(g, 'z', q[0] + 1, q[1] - 1);
        },
        ruch: [kroki([{ lot: 1, reka: 0 }, 190], [{ lot: 2 }, 190], [{ lot: 3 }, 190], [{ lot: 4 }, 190], [{ lot: 5 }, 190], [{ lot: 6 }, 190], [{ lot: 7 }, 190], [{ lot: 0 }, [1300, 2600]], [{ reka: 1 }, 800], [{ reka: 2 }, 700], [{ reka: 0, lot: 5 }, 190], [{ lot: 6 }, 190], [{ lot: 7 }, 190], [{ lot: 0 }, [2600, 5200]])],
        klik: { gasi: o => graj(o, [[{ jest: false, oczy: 0, bzyk: 0 }, 420], [{ oczy: 1 }, 300], ...[1, 2, 3, 4, 5, 6].map(n => [{ bzyk: n }, 190]), [{ oczy: 0 }, 130], [{ oczy: 1 }, 260], [{ jest: true, oczy: 0, lot: 0, reka: 1 }, 620], [{ reka: 2 }, 520], [s => { s.reka = 0; delete s.bzyk; }, 0]]) },
      });

      // ------------------------------------------------------------ walizka, która nie chce się domknąć. W środku jest o jednego za dużo
      const SIADA = kontur(obrazek('......aaaa......', '.....aaaaaa.....', '....aaaaaaaa....', '....aaccccaa....', '....cccccccc....', '.....cccccc.....', '......cccc......', '...bbbbccbbbb...', '..bbbbbbbbbbbb..', '.bbbbbbbbbbbbbb.', '.bbb.bbbbbb.bbb.', '.cc..bbbbbb..cc.', 'bbbbbbbbbbbbbbbb', '.bbbbccccccbbbb.'), 1, -1, 'g', 12);
      const SKARPETA = obrazek('lll..', 'III..', 'lll..', 'III..', 'lllll', '.llll'), PLETWA = obrazek('.4444', '66665', '55555', '.4444'), KAPELUSZ = obrazek('...jjj...', '..jjjjj..', '..IIIII..', 'iiiiiiiii'), MAJTKI = obrazek('FFFFFFF', 'FFlFFFF', 'yFFFlFF', 'yFF.FFy'), KOSZULKA = obrazek('xll.llx', 'xxxxxxx', '.lllll.', '.xxxxx.', '.lllll.', '.xxxxx.');
      const CIUCHY = [[5, 6, 'E', 'H'], [11, 6, 'l', 'x', 1], [17, 6, 'u', 't'], [23, 6, '6', '5'], [29, 6, 'I', 'H']], zwis = (i, n) => [0, 1, 1, 2, 1, 0][(i + n) % 6];      // skąd, jak szerokie, kolor, cień, czy w paski; zwis: o ile to, co się nie mieści, wystaje za krawędź
      scena('latoWalizka', {
        opis: 'walizka, która nie chce się domknąć', oczy: [[23, 21, 'u', 4, 1]], klatki: [{ dociska: 0 }, { dociska: 1, ogon: 1 }, { dociska: 2, skarpeta: 1 }, { buch: 1 }, { buch: 2 }, { buch: 3 }], start: { dociska: 1 }, chwilowe: ['buch'],
        rysuj(g, s) {
          const d = s.dociska || 0, B = s.buch || 0, T = 25 - (B ? 6 : [6, 4, 2][d]); sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 32, 7, 35); podloga(g, 30); cien(g, 27, 11, 30, .88); lampaWisi(g, 33, 1, 's', 't'); if (s.skarpeta) wklej(g, SKARPETA, 36, 3);
          if (B) { p(g, 'w', 4, 9, 32, 16); p(g, 'x', 4, 9, 32, 1); p(g, 'e', 6, 11, 28, 14); p(g, 'd', 6, 18, 28, 1); }      // otwarte wieko
          const o = s.ogon ? 1 : 0; linia(g, 'p', 2, T + 1, 5, T + 2); p(g, 'p', 1, T - 1, 1, 2); p(g, 'o', 1 - o, T - 3, 1, 2); p(g, 'p', 1 - o, T - 5, 1, 2);      // z boku wystaje czyjś rudy ogon
          CIUCHY.forEach(([x, w, k, c, pasy], n) => { for (let i = 0; i < w; i++) for (let y = T; y < 25; y++) p(g, pasy ? ((y - T) % 2 ? c : k) : i === w - 1 || (i * 3 + y * 2) % 11 === 0 ? c : k, x + i, y); });
          wklej(g, PLETWA, 34, T + (B ? 0 : 1)); p(g, 'x', 4, 25, 32, 6); p(g, 'y', 4, 25, 32, 1); p(g, 'w', 4, 30, 32, 1); [10, 27].forEach(x => { p(g, 'e', x, 25, 3, 6); p(g, 't', x, 27, 3, 2); }); p(g, 'b', 17, 27, 6, 1); p(g, 'b', 17, 27, 1, 2); p(g, 'b', 22, 27, 1, 2);
          CIUCHY.forEach(([x, w, k, c], n) => { for (let i = 0; i < w; i++) if (zwis(i, n)) p(g, c, x + i, 25, 1, zwis(i, n)); }); if (!s.skarpeta && !B) wklej(g, SKARPETA, 14, 25);
          if (B) { [[SIADA, 12, [-4, -9, 9][B - 1]], [SKARPETA, [30, 35, 36][B - 1], [9, 3, 3][B - 1]], [MAJTKI, [4, 1, 1][B - 1], [8, 1, 22][B - 1]], [KOSZULKA, [23, 24, 28][B - 1], [11, 5, 17][B - 1]], [KAPELUSZ, [7, 6, 15][B - 1], [13, 7, 7][B - 1]]].forEach(q => wklej(g, ...q)); return; }      // buch: wyleciał on, a za nim cała reszta. Kapelusz trafia mu na głowę
          p(g, 'x', 4, T - 4, 32, 4); p(g, 'y', 5, T - 4, 30, 1); p(g, 'w', 4, T - 1, 32, 1); [10, 27].forEach(x => p(g, 'e', x, T - 4, 3, 4)); wklej(g, SIADA, 12, T - 18 - (d ? 0 : 1));
        },
        noc(g) { ciemno(g); p(g, '0', 4, 25, 32, 6); p(g, '0', 4, 17, 32, 3); p(g, '#1b2848', 5, 17, 30, 1); p(g, '#1b2848', 5, 25, 30, 1); p(g, '0', 21, 20, 8, 5); p(g, '0', 21, 18, 1, 3); p(g, '0', 28, 18, 1, 3); p(g, '0', 1, 15, 1, 5); linia(g, '0', 2, 20, 5, 21); },      // po ciemku widać, kto spakował się sam
        ruch: [kroki([{ dociska: 0 }, 260], [{ dociska: 1 }, 110], [{ dociska: 2 }, 420], [{ dociska: 1 }, 130], [{ dociska: 0 }, 260], [{ dociska: 1 }, 110], [{ dociska: 2 }, 420], [{ dociska: 1 }, [2600, 5200]]), cykl('ogon', [1, 340], [0, 340], [1, 340], [0, [2200, 5200]])],
        klik: { gasi: o => graj(o, [[{ dociska: 2 }, 520], [{ buch: 1 }, 120], [{ buch: 2 }, 260], [{ buch: 3 }, 1500], [{ buch: 0, dociska: 0, skarpeta: 1 }, 0]]) },      // pierwszy klik: wszystko wylatuje, a skarpeta zostaje na lampie
      });

      // ------------------------------------------------------------ dmuchany basenik w salonie: ktoś zwiedza rafę. Kiedy zgaśnie światło, świeci mu latarka
      const luk = x => Math.sqrt(Math.max(0, 1 - ((x - 19.5) / 19) ** 2)), RYBKI = [[8, 25], [18, 27], [28, 26]];
      function woda(g, f) { for (let x = 2; x < 38; x++) { const c = luk(x), a = Math.round(18 - 3.4 * c), b = Math.round(18 + 3.6 * c); p(g, 'x', x, a - 2, 1, 2); p(g, 'w', x, a, 1, 1); for (let y = a + 1; y < b; y++) p(g, (x + y * 5 + f * 3) % 12 < 4 && (y + f) % 2 ? 'F' : raster(x, y, (y - 14) / 5) ? 'y' : 'x', x, y); } }
      function basen(g, noc) { for (let x = 1; x < 39; x++) [['F', 1], ['y', 1], ['x', 2], ['w', 1], ['y', 1], ['x', 3], ['w', 1]].reduce((y, [k, h]) => { for (let i = 0; i < h; i++) p(g, noc ? noc(x, y + i, k) : k, x, y + i); return y + h; }, Math.round(18 + 3.6 * luk(x))); RYBKI.forEach(([x, y]) => { const k = noc ? noc(x + 2, y, 'u') : 'u'; p(g, k, x, y, 4, 2); p(g, k, x + 4, y - 1, 1, 1); p(g, k, x + 4, y + 2); p(g, '0', x, y); }); }
      const NUREK = kontur(obrazek('...aaaaa...', '..aaaaaaa..', '..ccccccc..', '.qGGGqGGGq.', '.qFGGqFGGq.', '..qqcccqq..', '..ccccccc..', '...ccccc...', '.bbbbbbbbb.', 'bbbbbbbbbbb'), 1, -1, 'g', 3);
      scena('latoBasen', {
        opis: 'zwiedza rafę', klatki: [{ x: 0, glowa: 1 }, { x: 4, glowa: 0 }, { x: 10 }, { x: 5, glowa: 0, tryska: 2 }, { x: 5, glowa: 0, tryska: 3 }], start: { x: 0, glowa: 1 }, chwilowe: ['tryska'],
        rysuj(g, s) {
          const x = 5 + (s.x || 0) * 2, t = s.tryska || 0; sciana(g, ['j', 'i', 'h', 'g', 'f', 'e'], 33, 6, 31); cien(g, 31, 8, 25, .92); lampaStoi(g, 34, 1, 24);
          p(g, 'b', 6, 0, 1, 2); kolo(g, 'B', 6, 4, 2); for (let y = 2; y < 7; y++) for (let i = 4; i < 9; i++) if ((i + y) % 3 === 0 && Math.hypot(i - 6, y - 4) < 2.6) p(g, (i + y) % 2 ? 'l' : 'D', i, y);      // kula została po imprezie, która mieszka tu przez resztę roku
          woda(g, s.x || 0); p(g, 'p', x + 9, 7, 2, 12); p(g, 'q', x + 9, 7, 1, 12); p(g, 'I', x + 9, 7, 2, 2); if (s.glowa) { wklej(g, NUREK, x - 2, 9); p(g, 'G', x - 2, 19, 11, 1); } else { p(g, 'G', x + 7, 19, 6, 1); p(g, 'G', x + 5, 18, 2, 1); } basen(g);
          if (t) { const X = x + 10, h = [0, 5, 7, 4][t]; p(g, 'G', X - 1, 7 - h, 2, h); p(g, 'l', X - 1, 7 - h, 1, h); [[2, 0], [3, 1], [4, 3], [5, 6], [6, 10], [7, 15]].slice(0, t * 2).forEach(([dx, dy]) => { p(g, dy % 2 ? 'G' : 'l', X + dx - 1, 7 - h + dy, 1, 2); p(g, dy % 2 ? 'l' : 'G', X - dx, 7 - h + dy, 1, 2); }); }      // fontanna z rurki, jak u wieloryba
          if (WIANKI) wianek(g, 24, 17);
        },
        noc(g, s) {                              // nurkowanie nocne: krąg latarki widać przez gumę basenu
          ciemno(g); const x = 11 + (s.x || 0) * 1.7; for (let X = 2; X < 38; X++) { const a = Math.round(18 - 3.4 * luk(X)), b = Math.round(18 + 3.6 * luk(X)); p(g, '#24375f', X, a - 2); p(g, '0', X, a - 1, 1, 2); for (let y = a + 1; y < b; y++) p(g, raster(X, y, 1.3 - Math.hypot(X - x, (y - 21) * 2) / 9) ? 'y' : raster(X, y, .3) ? 'w' : 'v', X, y); } p(g, '0', Math.round(x) + 4, 8, 2, 11); p(g, '#24375f', Math.round(x) + 5, 9, 1, 9);
          basen(g, (X, Y, k) => { const d = Math.hypot(X - x, (Y - 25) * 1.1); return k === 'u' ? (d < 7 ? 'u' : '0') : raster(X, Y, 2 - d / 3.4) ? 'F' : raster(X, Y, 2.6 - d / 3.4) ? 'y' : raster(X, Y, 2.4 - d / 5) ? 'x' : k === 'F' ? 'x' : '0'; }); if (WIANKI) { for (let y = 5; y < 18; y++) for (let X = 20; X < 38; X++) if (raster(X, y, .8 - Math.hypot(X - 28, y - 12) / 8)) p(g, y > 14 ? 'e' : 'c', X, y); wianek(g, 24, 17); }
        },
        ruch: [L => { const o = L[0], s = o.s; if (s.glowa) { s.glowa = 0; o.kier = s.x > 4 ? -1 : 1; return 460; } s.x = (s.x || 0) + (o.kier || 1); if (s.x > 0 && s.x < 10) return 300; s.x = Math.max(0, Math.min(10, s.x)); s.glowa = 1; return [2600, 5200]; }],      // przepłynie, rozejrzy się i wraca
        klik: { gasi: o => { const d = pierwsze('latoKapie'); graj(o, [[{ glowa: 0, tryska: 1 }, 130], [{ tryska: 2 }, 220], [{ tryska: 3 }, 280], [{ tryska: 2 }, 220], [{ tryska: 1 }, 130], [{ tryska: 0 }, 0]]); if (d) setTimeout(() => { if (swieci(d) && !d.gra) graj(d, [[{ leje: 1 }, 160], ...[2, 3, 2, 3, 2, 3, 2].map(n => [{ leje: n }, 150]), [{ leje: 4 }, 220], [{ leje: 0 }, 0]]); }, 620); } },      // pierwszy klik: fontanna, a chwilę później ulewa piętro niżej
      });
      const wianek = (g, x, y) => { p(g, '4', x, y, 9, 2); p(g, '3', x + 1, y + 2, 7, 1); [[0, 'I'], [2, 'l'], [4, 'u'], [6, 'E'], [8, 'l']].forEach(q => p(g, q[1], x + q[0], y + (q[0] % 4 ? 0 : 1))); p(g, 'k', x + 4, y - 3, 1, 3); p(g, 'u', x + 4, y - 5, 1, 2); p(g, 'q', x + 4, y - 6); };      // wianek na wodę w noc świętojańską
      zadania.push([() => S.okna('latoBasen').filter(o => o.s.jest === false && !o.gra && widacOkno(o)), L => { L.forEach(o => { const s = o.s; s.glowa = 0; if (s.x >= 10) o.kier = -1; else if (!(s.x > 0)) o.kier = 1; s.x = (s.x || 0) + o.kier; }); return 520; }]);

      // ------------------------------------------------------------ piętro niżej kapie z sufitu, a on już się przyzwyczaił. To ten sam sąsiad, który przez resztę roku stuka w sufit miotłą
      const LOKATOR = kontur(obrazek('....IIII.....', '..IIIIIIII...', 'l.IIIIIIII...', 'lIIHHHHHHH...', '....ccccccc..', '....cccccccc.', '....ccccccc..', '.....ccc0c...', '...bbbbbbb...', '..bbbbbbbbb..', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.'), 1, -1, 'h', 12), KLINY = [[-14, -9, '4'], [-9, -3, '5'], [-3, 4, '6'], [4, 10, '5'], [10, 15, '4']];
      function parasol(g, X, Y) { KLINY.forEach(([a, b, k], n) => { for (let i = a; i < b; i++) { const t = (i - a) / (b - a), y0 = Math.round(Y - Math.sqrt(1 - (i / 14.6) ** 2) * 7); p(g, k, X + i, y0, 1, Y + (t > .25 && t < .75 ? 0 : 1) - y0); p(g, n === 2 ? '7' : '6', X + i, y0); } }); p(g, 'b', X, Y - 9, 1, 2); }
      const kropla = (g, x, y) => { p(g, 'y', x, y - 1, 1, 1); p(g, 'y', x, y, 2, 2); p(g, 'l', x, y); }, KAPIE = [[1, 170], [2, 170], [3, 260], [0, 700], [4, 240], [5, 170], [6, 170], [0, [900, 1900]]];
      scena('latoKapie', {
        opis: 'piętro niżej', oczy: [[7, 21, 'l', 3, 1]], klatki: [{ kap: 1 }, { kap: 3 }, { kap: 5 }, { leje: 1 }, { leje: 2 }, { zlozony: 1, bec: 1 }, { zlozony: 1, bec: 2 }], start: { kap: 5 }, chwilowe: ['leje', 'zlozony', 'bec'],
        rysuj(g, s) {
          const k = s.kap || 0, l = s.leje || 0, z = s.zlozony; sciana(g, ['j', 'i', 'h', 'g', 'f', 'e'], 28, 13, 31); podloga(g, 30); cien(g, 25, 14, 27, .88); p(g, 'b', 34, 0, 1, 4); p(g, 'n', 32, 4, 5, 1); p(g, 'o', 31, 5, 7, 2); p(g, 'l', 32, 7, 5, 1);
          p(g, 'c', 0, 16, 2, 15); p(g, 'C', 2, 23, 8, 4); p(g, 'D', 2, 23, 8, 1); if (!z) p(g, 'b', 17, 4, 1, 18); wklej(g, LOKATOR, 4, 10); if (z) { linia(g, '4', 19, 8, 19, 20); linia(g, '5', 20, 6, 20, 20); linia(g, '6', 21, 8, 21, 18); p(g, 'b', 20, 4, 1, 2); } else parasol(g, 17, 8 + (l && l < 4 ? 1 : 0));
          p(g, 'w', 5, 25, 25, 5); p(g, 'x', 5, 25, 25, 1); p(g, 'l', 14, 20, 11, 6); p(g, 'D', 19, 20, 1, 6); [22, 24].forEach(y => { p(g, 'C', 15, y, 3, 1); p(g, 'C', 21, y, 3, 1); }); p(g, 'C', 32, 25, 6, 5); p(g, 'D', 31, 24, 8, 1); p(g, 'y', 32, 24, 6, 1); p(g, 'B', 37, 25, 1, 5);
          if (!l && !z) { if (k === 1) kropla(g, 34, 11); if (k === 2) kropla(g, 34, 18); if (k === 3) [[32, 22], [34, 20], [37, 21]].forEach(q => p(g, 'y', q[0], q[1], 1, 2)); if (k === 4) [[13, 0], [16, 0], [21, 0]].forEach(q => p(g, 'z', q[0], q[1], 1, 1)); if (k > 4) [31, 1].forEach(x => kropla(g, x, k === 5 ? 11 : 18)); }
          if (l && l < 4) { p(g, 'y', 14, 0, 7, 3); p(g, 'F', 15, 0, 5, 3); p(g, 'l', 16 + l % 3, 0, 1, 3); [[11, 0], [23, 0], [8, 1], [26, 1], [5, 3], [29, 3]].forEach(([x, y]) => p(g, 'F', x + (x < 17 ? l % 2 : -(l % 2)), y, 2, 1)); } if (l > 1) [1, 2, 31, 32].forEach((x, i) => { for (let y = 10; y < 29; y++) if (l < 4 || (y + i * 3) % 4 === 0) p(g, (y + i * 2 + l * 3) % 6 ? i % 3 ? 'x' : 'y' : 'G', x, y); });
          if (s.bec === 1) kropla(g, 8, 6); if (s.bec === 2) [[6, 7], [9, 6], [12, 7], [4, 9], [14, 9]].forEach(q => p(g, 'G', q[0], q[1], 1, 2));
        },
        noc(g, s) { ciemno(g); p(g, '0', 0, 16, 2, 15); p(g, 'x', 2, 23, 9, 3); p(g, 'y', 2, 23, 9, 1); p(g, 'I', 4, 19, 5, 2); p(g, 'I', 3, 20, 2, 2); p(g, 'l', 2, 21); kolo(g, '0', 8, 22, 2); for (let x = 9; x < 34; x++) { const h = Math.round(3 + 2 * Math.sin((x - 9) / 25 * 3.14)); p(g, 'w', x, 27 - h, 1, h + 3); p(g, 'x', x, 27 - h); } if (!s.oczy) chrapie(g, 14, 14, s.z || 0, 1); linia(g, '0', 35, 12, 37, 29); },      // gdy basen zgaśnie, przestaje kapać i ktoś wreszcie śpi
        klik: { gasi: o => graj(o, [[{ zlozony: 1, kap: 0 }, 1000], [{ bec: 1 }, 190], [{ bec: 2 }, 560], [{ zlozony: 0, bec: 0 }, 0]]) },      // pierwszy klik: może już nie kapie? Kapie
      });
      zadania.push([() => S.okna('latoKapie').filter(o => !o.gra && widacOkno(o)), L => {
        const o = L[0], s = o.s; if (!swieci(pierwsze('latoBasen'))) { if (s.jest === false) { dalej(s, 'z', 6); return 1150; } s.kap = 0; o.sucho = (o.sucho || 0) + 1; if (o.sucho < 2) return 1500; if (o.sucho < 3) { s.zlozony = 1; return 1300; } Object.assign(s, { jest: false, zlozony: 0, z: 0 }); return 1100; }
        o.sucho = 0; s.zlozony = 0; if (s.jest === false) { s.jest = true; s.kap = 0; return 900; } o.n = ((o.n || 0) + 1) % KAPIE.length; s.kap = KAPIE[o.n][0]; return KAPIE[o.n][1];
      }]);

      // ------------------------------------------------------------ namiot na balkonie, ktoś i pies. W szybie za nimi odbija się niebo. Gdy zgaszą latarkę, gwiazd jest dwa razy więcej
      const DZIECKO = obrazek('..ghhg..', '.gaaaag.', 'gaaaaaeh', 'aaaaaeef', 'aaaaeeeff', '.aaeeee.', '..eeee..', '..IIII..', '.HIIIII.', 'HHIIIIII'), PIES = obrazek('...iihh...', '.cciihhcc.', 'cccihhhccc', 'cch0hh0hcc', 'cchhhhhhcc', 'cc.klkk.cc', '.c.k00k.c.', '...lkkk...', '....EE....', '..gggggg..');
      const NIEBO = [[3, 3], [9, 7], [13, 2], [27, 1], [34, 9], [38, 5], [2, 12], [36, 14], [12, 5], [31, 11], [1, 8], [16, 1], [24, 1], [38, 10], [6, 1], [33, 1], [7, 10], [29, 6], [2, 16], [37, 17], [10, 3], [26, 4]], bok = y => Math.round(Math.pow(y / 31, .9) * 19);
      const spada = (g, f) => { if (!f) return; for (let i = 0; i < 9; i++) { const n = f * 6 - i, x = 40 - n, y = Math.round(n * .4) - 1; if (n < 0 || i > (6 - f) * 3) continue; p(g, i < 2 ? 'l' : i < 5 ? 'z' : 'y', x, y); } };
      scena('latoNamiot', {
        opis: 'namiot na balkonie', balkon: 'pusty', swiatlo: ['4', '3', '2'], oczy: [[14, 15, 'l', 3, 1], [25, 14, 'u', 3]], klatki: [{ spada: 0 }, { spada: 2, palec: 1 }, { spada: 3, palec: 1 }], chwilowe: ['spada', 'palec', 'gwiazd'],
        rysuj(g, s) {
          p(g, 'v', 0, 0, 40, 32); NIEBO.slice(0, 9).forEach((q, i) => p(g, i % 3 ? 'y' : 'l', q[0], q[1])); spada(g, s.spada);
          for (let y = 1; y < 32; y++) { const w = bok(y); for (let x = 20 - w; x <= 20 + w; x++) { const t = Math.abs(x - 20) / Math.max(1, w), j = 1 - t * .75 - Math.max(0, 11 - y) * .04; p(g, raster(x, y, j * 2 - 1) ? '7' : raster(x, y, j * 2 - .2) ? '6' : raster(x, y, j * 2 + .4) ? '5' : '4', x, y); } p(g, '3', 20 - w, y); p(g, '3', 20 + w, y); }
          for (let y = 8; y < 32; y++) { const w = Math.round((y - 7) * .46); for (let x = 20 - w; x <= 20 + w; x++) p(g, raster(x, y, 1.9 - Math.hypot(x - 20, y - 13) / 9) ? 'u' : 't', x, y); p(g, '4', 20 - w - 1, y); p(g, '4', 20 + w + 1, y); }
          p(g, 'e', 20, 8, 1, 3); p(g, 'k', 19, 11, 3, 3); p(g, 'l', 20, 11, 1, 3);      // latarka wisi pod czubkiem namiotu
          if (s.palec) { linia(g, 'H', 9, 21, 5, 14); linia(g, 'I', 10, 21, 6, 14); p(g, 'h', 5, 12, 2, 2); p(g, 'i', 5, 10, 1, 2); } wklej(g, DZIECKO, 9, 11); wklej(g, PIES, 22, 12 + (s.leb && !s.palec ? 1 : 0));
        },
        noc(g, s) {
          const n = s.gwiazd === undefined ? NIEBO.length : s.gwiazd; p(g, 'v', 0, 0, 40, 32); NIEBO.slice(0, n).forEach((q, i) => p(g, i % 4 ? 'y' : 'l', q[0], q[1])); spada(g, s.spada);
          for (let y = 1; y < 32; y++) { const w = bok(y); p(g, '0', 20 - w, y, 2 * w + 1, 1); p(g, '#24375f', 20 - w, y); p(g, '#24375f', 20 + w, y); } if (s.palec) { linia(g, '#33415f', 9, 20, 6, 13); p(g, '#4a5c86', 5, 10, 2, 3); }
        },
        ruch: [cykl('leb', [1, 1400], [0, [3200, 6800]])],
        klik: { gasi: o => graj(o, [[{ jest: false, oczy: 0, gwiazd: 9 }, 380], [{ oczy: 1 }, 620], [{ oczy: 0, gwiazd: 12 }, 260], [{ gwiazd: 15 }, 260], [{ gwiazd: 18 }, 260], [{ gwiazd: 22 }, 500], [() => { if (PERSEIDY && !GWIAZDA.f) GWIAZDA.czeka = 0; }, 0]]) },
      });

      // ------------------------------------------------------------ spieczony. Posmarował się tylko tam, gdzie sięgnął. Po ciemku świeci, więc można przy nim poczytać
      const CIALO = ['......aaaa......', '.....aaaaaa.....', '.....aaaaaa.....', '....IaaaaaaI....', '.....aaaaaa.....', '......aaaa......', '......IIII......', '....IIIIIIII....', '..IIIIIIIIIIII..', '.IIIIIIIIIIIIII.', 'IIIIIIIIIIIIIIII', 'III.IIIIIIII.III', 'III.IIIIIIII.III', 'III.IIIIIIII.III', 'HII.IIIIIIII.IIH', 'HII.IIIIIIII.IIH', '.HI.IIIIIIII.IH.', '.HI.HIIIIIIH.IH.', '.HH.HIIIIIIH.HH.', '....HIIIIIIH....', '...xxxxxxxxxx...', '...xxxxxxxxxx...', '...xxxx..xxxx...'], SPIECZONY = obrazek(...CIALO), DLON = obrazek('.j.j.j.', '.j.j.jj', '.jjjjj.', 'jjjjjj.', '.jjjjj.', '..jjj..');
      const OBOK = obrazek('.....aaaa.....', '....aaaaaa....', '...ccccaaaa...', '...cccccaaa...', '..ccccccaaa...', '...ccccaaaa...', '....cccaaa....', '.....ccaa.....', '....bbbbbb....', '...bbbbbbbb...', '..bbbbbbbbbb..', '..bbbbbbbbbbb.', '....bbbbbbbbb.', '....bbbbbbbbb.', '....bbbbbbbbb.', '....bbbbbb.bb.', '....bbbbbb.bb.', '....bbbbbbbb..', '...bbbbbbbbb..', '...bbbbbbbbb..', '...bbbbbbbbbb.', '...bbbbbbbbbb.'), SMARUJE = kontur(OBOK, -1, -1, 'g', 16), CZYTA = kontur(OBOK, -1, 0, 'o', 12), MAZIAJE = [[13, 14, 5, 2], [6, 15, 5, 2], [16, 18, 2, 4]];
      scena('latoSpalony', {
        opis: 'posmarował się tam, gdzie sięgnął', klatki: [{ mazi: 0 }, { mazi: 1, reka: 1 }, { mazi: 2, syk: 1 }], start: { mazi: 0 }, chwilowe: ['syk', 'zar'],
        rysuj(g, s) {
          const h = s.syk ? 1 : 0, f = s.para || 0; sciana(g, ['k', 'j', 'h', 'g', 'f', 'e'], 22, 6, 36); podloga(g, 29); cien(g, 21, 11, 31, .86); lampaWisi(g, 22, 1, '4', '5');
          [[3, 13], [6, 10]].forEach(([x, y], n) => { for (let j = 0; j < 6; j++) p(g, 'q', x + [0, 0, 1, 1][(j + f + n) % 4], y - j); });      // aż bije od niego gorąco
          wklej(g, SPIECZONY, 4, 7 - h); wklej(g, DLON, 9, 17 - h); MAZIAJE.slice(0, s.mazi || 0).forEach(q => p(g, 'l', q[0], q[1] - h, q[2], q[3]));
          wklej(g, SMARUJE, 25, 8); if (s.reka) { linia(g, 'b', 28, 19, 19, 16); linia(g, 'b', 28, 20, 19, 17); p(g, 'c', 17, 15, 3, 3); p(g, 'l', 16, 15, 2, 2); } else { linia(g, 'b', 28, 19, 24, 22); linia(g, 'b', 28, 20, 24, 23); p(g, 'c', 22, 21, 3, 3); p(g, 'l', 21, 20, 2, 2); } p(g, 'l', 34, 21, 5, 6); p(g, 'x', 34, 23, 5, 2); p(g, 'D', 38, 21, 1, 6); p(g, 'c', 33, 24, 3, 2);      // kubek kefiru
        },
        noc(g, s) {
          ciemno(g); const z = s.zar === undefined ? 3 : s.zar; if (!z) { p(g, '0', 8, 7, 8, 7); p(g, '0', 4, 14, 16, 16); p(g, '0', 27, 8, 10, 24); return; }
          for (let y = 0; y < 32; y++) for (let x = 0; x < 40; x++) { const a = 1 - Math.hypot(x - 12, (y - 18) * 1.1) / (8 + z * 6); if (a > 0 && raster(x, y, a * 1.3)) p(g, a > .55 ? 'n' : 'm', x, y); }
          wklej(g, SPIECZONY, 4, 7); for (let y = 14; y < 27; y++) for (let x = 4; x < 20; x++) { const a = 1 - Math.hypot(x - 11.5, (y - 18) * .9) / 9; if (CIALO[y - 7][x - 4] === 'I' && raster(x, y, a * 1.7)) p(g, 'q', x, y); } wklej(g, DLON, 9, 17); p(g, 'w', 7, 27, 10, 2); wklej(g, CZYTA, 25, 8); if (z > 2) { p(g, 'r', 21, 17, 9, 7); p(g, 'q', 25, 17, 1, 7); [19, 21].forEach(y => { p(g, 'o', 22, y, 2, 1); p(g, 'o', 27, y, 2, 1); }); p(g, 'c', 29, 21, 2, 2); }
        },
        ruch: [licz('para', 4, 420), kroki([s => { s.mazi = ((s.mazi || 0) + 1) % 4; s.reka = s.mazi ? 1 : 0; }, 320], [s => { s.syk = s.reka; }, 150], [{ syk: 0 }, 150], [s => { s.syk = s.reka; }, 150], [{ syk: 0 }, 520], [{ reka: 0 }, [1500, 3200]])],      // po trzecim maźnięciu wszystko wsiąka i od nowa
        klik: { gasi: o => graj(o, [[{ jest: false, oczy: 0, zar: 0 }, 420], [{ zar: 1 }, 200], [{ zar: 2 }, 200], [{ zar: 3 }, 9000], [{}, 0]]) },      // rozżarza się powoli. Przez te parę sekund nikt inny nie zajmie tego okna
      });
    },
    glowna: { 0: 'arbuz:0|1', 5: 'latoNamiot:1|1', 7: 'latoWalizka:0', 8: 'latoBasen:0|0', 9: 'latoKapie:0|0 schody:.5|1' },      // arbuz zamiast teleskopu, reszta zamiast planszy, sztalugi, imprezy i miotły
    boczna: { 1: 'teleskop:1', 3: 'planszowka:1' },      // teleskop przenosi się o piętro niżej, do lewej szyby, a dziecko z latarką z koca na balkon, więc na jego miejscu gra się w planszę
    czekaja: ['latoKomar', 'latoSpalony', 'latoWalizka'],
    pogoda: ['cmy', 'swietliki'].concat(PERSEIDY ? [perseidy] : []),
    zadania: zadania,

    // jedzie na basen w szlafroku, z obwarzankiem zamiast koła do pływania, a wraca czerwony jak rak: jasno jest tylko tam, gdzie była maska, a z obwarzanka ktoś już ugryzł
    winda: {
      naDol: { latoNurek: ob(['I...bbb.....', 'q..bbbbb....', 'q..GGGGb....', 'qqqGGGGb....', '...iiii.....', '...iii.utu..', '.44554utluq.', '444554tu.tq.', '444554ul.up.', '444554tu.tq.', '44455iuultq.', '.ttttt.tqp..', '.44544......', '.44544......', '.44544......', '..i..i......', '..i..i......', '555.555.....', '5555.5555...'], ['I...bbb.....', 'q..bbbbb....', 'q..GGGGb....', 'qqqGGGGb....', '...iiii.....', '...iii......', '.44554.utu..', '444554utluq.', '444554tu.tq.', '444554ul.up.', '444554tu.tq.', '.ttttiuultq.', '.44544.tqp..', '.44544......', '.44544......', '..i..i......', '555..i......', '5555555.....', '.....5555...']) },
      doGory: { latoRak: ob(['...bbbb.....', '..bbbbbb....', '..IiiiiI....', '..IibibI....', '...IIII.....', '....II.utu..', '..IIIIutlu..', '.IIIIItu....', '.II.IIul....', '.II.IItu.tq.', '.II.IIuultq.', '..IIII.tqp..', '..xxxx......', '..xxxxx.....', '..xx.xx.....', '..II.II.....', '..I...I.....', '.555.555....', '.5555.5555..'], ['............', '...bbbb.....', '..bbbbbb....', '..IiiiiI....', '..IibibI....', '...IIII.utu.', '..IIIIIutlu.', '.IIIIIItu...', '.II.II.ul...', '.II.II.tu.tq', '.II.II.uultq', '..IIII..tqp.', '..xxxx......', '..xxxxx.....', '..xx.xx.....', '..II.II.....', '..I...I.....', '.555.555....', '.5555.5555..']) },
    },
  };
});
