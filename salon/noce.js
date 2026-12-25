/* Noce: jak ulica, niebo i pogoda za oknem wyglądają w każdej porze roku. To fundament, na którym stoją pliki pór: każda pora jest tu dobra już sama z siebie, a publikacja/pora-<nazwa>.js może podmienić dowolne pole (opis na górze pora.js).
   Woła go naprzeciwko.js raz, na starcie. Bez tego pliku zostaje zwykła noc: ze śniegiem zimą i w święta, bez śniegu przez resztę roku.

     święta, zima   śnieg, bałwan i granat. Rysuje je naprzeciwko.js, tutaj nic ich nie zmienia
     wiosna         po deszczu: granat z fioletem, mokry bruk, forsycja, płatki i co jakiś czas krótki deszcz. Przy drzwiach kałuża po bałwanie, a od połowy kwietnia rower z koszykiem kwiatów
     lato           jaśniej i cieplej: nad dachami dogasa zachód, bruk jest suchy, okna uchylone, przy latarni ćmy, w krzakach świetliki. Przy drzwiach wózek z lodami
     jesień         śliwka i brąz: mokry bruk, złote i rude krzaki, lekka mgła, liście i podmuch. Przy drzwiach kopiec liści, w którym mieszka jeż

   KOLORY. Wszystko jest z palety salonu. Mur i szyby mają dziewięć tonów nocy (pole „noc”), a w cieplejszych porach ton to raster z dwóch kolorów, np. granatu i ciemnej czerwieni, bo czystej śliwki w palecie nie ma. Dzięki temu na płótnie, pod lupą i z kanapy widać to samo. */
window.Noce = function (N) {
  'use strict';
  const { p, kolo, raster, blask, obrazek, K, los, MARG, PARTER, PIETER, OW, OH } = N, teraz = N.pora.nazwa, AURA = N.aura;
  const linia = (g, k, a, b, c, d) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)) || 1; for (let i = 0; i <= n; i++) p(g, k, Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n)); };
  const okrag = (g, k, x, y, r) => { for (let a = 0; a < 6.28; a += .5 / r) p(g, k, Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)); };
  const elipsa = (g, x, y, rx, ry, k, moc) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const a = 1 - Math.hypot(i / rx, j / ry); if (a > 0 && raster(x + i, y + j, Math.pow(a, .7) * (moc || 1.15))) p(g, a > .5 ? k[0] : a > .25 ? k[1] : k[2], x + i, y + j); } };      // plama światła na ziemi

  // ------------------------------------------------------------ farba: dziewięć tonów nocy od najciemniejszego. Każdy niebieski kolor zapisany w bloku jako #... trafia do tonu o swojej jasności
  const PROGI = [.2, .245, .265, .305, .345, .39, .47, .6], lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  function ton(h) {                              // 0 do 8, a -1 dla kolorów, które nocą nie są
    if (!/^#[0-9a-f]{6}$/.test(h)) return -1; const c = parseInt(h.slice(1), 16), R = c >> 16, G = c >> 8 & 255, B = c & 255; if (B <= R * 1.18 || B < G) return -1;
    const r = lin(R), g = lin(G), b = lin(B), L = .2105 * Math.cbrt(.4122 * r + .5363 * g + .0515 * b) + .7936 * Math.cbrt(.2119 * r + .6807 * g + .1074 * b) - .0041 * Math.cbrt(.0883 * r + .2817 * g + .63 * b); return PROGI.filter(x => x <= L).length;
  }

  // ------------------------------------------------------------ niebo
  function pasy(g, x, w, kol) {                  // kol: [[y, kolor], ...] od góry. Między dwoma kolorami przechodzi raster
    for (let i = 0; i < kol.length - 1; i++) { const [a, k] = kol[i], [b, l] = kol[i + 1]; for (let y = a; y < b; y++) p(g, [l, k, Math.round((y - a) / (b - a) * 16) / 16], x, y, w, 1); } const [y, k] = kol[kol.length - 1]; p(g, k, x, y, w, 900);
  }
  function chmura(g, x, y, w, h, k, z) {         // chmura z kłębów, z równym spodem: x to lewy brzeg, y spód, h wysokość najwyższego kłębu, k: brzeg oświetlony przez księżyc, środek i spód, z: ziarno, czyli kształt
    const r = los(z), n = Math.max(3, Math.round(w / 17)), B = Array.from({ length: n }, (_, i) => [x + w * (i + .5 + (r() - .5) * .6) / n, w / n * (.62 + r() * .5), h * (.3 + .7 * Math.sin(Math.PI * (i + .5) / n)) * (.55 + r() * .6)]);
    for (let i = 0; i < w; i++) { let t = 0, bok = 1; B.forEach(([bx, br, bh]) => { const d = (x + i - bx) / br, q = d * d < 1 ? bh * Math.sqrt(1 - d * d) : 0; if (q > t) { t = q; bok = Math.abs(d - .15); } }); const top = Math.round(y - t), kon = Math.min(i, w - i) / w, dol = y + Math.round(2.4 * Math.sin(i * .11 + z) * kon * 2 + 1); for (let j = top; j <= dol; j++) { const a = (j - top) / Math.max(1, dol - top); if (!raster(x + i, j, Math.min(1, kon * 9) * (1.7 - a * 1.1))) continue; p(g, t > 1.5 && (j === top && bok < .72 || j === top + 1 && bok < .3 && t > h * .45) ? k[0] : raster(x + i, j, .95 - a) ? k[1] : k[2], x + i, j); } }      // światło kładzie się na grzbietach, a w dołkach między nimi go nie ma
  }

  // ------------------------------------------------------------ ulica bez śniegu: płyty chodnika, jezdnia z torami, kałuże światła
  function bruk(g, U, m, k) {
    const A = m.lewo, sz = m.prawo - A, GR = U.grunt, E = U.wejscie, r = los(17);
    p(g, k.plyta[0], A, GR, sz, 13); for (let j = 0; j < 2; j++) for (let x = A - 9 * j, i = 0; x < m.prawo; x += 17, i++) { if (r() < .34) p(g, k.plyta[1], x, GR + 1 + j * 6, 17, 6); p(g, k.fuga, x, GR + 1 + j * 6, 1, 6); } p(g, k.fuga, A, GR + 7, sz, 1); p(g, '0', A, GR, sz, 1);
    p(g, k.jezdnia[0], A, GR + 13, sz, 36); for (let i = 0; i < 260; i++) p(g, k.jezdnia[1 + (r() < .5 ? 1 : 0)], Math.floor(A + r() * sz), GR + 15 + Math.floor(r() * 32), 2 + Math.floor(r() * 4), 1);
    for (let y = 26; y < 42; y += 3) for (let x = A + (y % 2) * 4; x < m.prawo; x += 8) { p(g, k.jezdnia[1], x, GR + y, 7, 2); if (r() < .2) p(g, k.jezdnia[2], x + 1, GR + y, 5, 1); }      // torowisko z kostki
    p(g, k.kraw, A, GR + 13, sz, 1); p(g, '0', A, GR + 14, sz, 1); [28, 37].forEach(d => { p(g, '0', A, GR + d - 1, sz, 3); p(g, k.tor, A, GR + d, sz, 1); });
    p(g, k.plyta[2], A, GR + 49, sz, 13); for (let x = A + 4; x < m.prawo; x += 17) p(g, k.fuga, x, GR + 49, 1, 13); p(g, k.kraw, A, GR + 48, sz, 1); p(g, '0', A, GR + 62, sz, 400);
    U.lampy.forEach(l => elipsa(g, l[0], GR + 6, 34, 6, k.swiatlo)); elipsa(g, E.x + 17, GR + 4, 20, 4, k.swiatlo); U.lampy.forEach(l => elipsa(g, l[0], GR + 18, 26, 5, k.dalej));
  }
  const LUSTRA = {};
  function odbicie(g, x, y, w, h, k, moc, z) {   // światło w mokrym bruku: słup poszatkowany na poziome kreski, im dalej od lampy, tym rzadsze, węższe i ciemniejsze. k: kolory od najjaśniejszego
    const r = los(z * 991 + 7); for (let j = 0; j < h; j++) { const d = j / h, wj = w * (1 - d * .35), fala = Math.sin(j * .8 + z) * (.6 + d * 1.6), x0 = x + (w - wj) / 2 + fala; for (let i = -r() * 3; i < wj;) { const dl = 1 + Math.floor(r() * (2 + w * .13)), bok = Math.abs((i + dl / 2) / wj - .5) * 2, a = moc * (1 - d * .85) * (1.12 - bok * bok * .75) * (j % 3 === 2 ? .55 : 1); if (r() < a) p(g, k[Math.max(0, Math.min(k.length - 1, Math.floor(d * k.length * .9 + bok * 1.7 + r() * .9 - .2)))], Math.round(x0 + i), y + j, dl, 1); i += dl + (r() < .3 ? 1 : 0); } }
  }
  const CIEPLE = ['g', 'f', 'e', 'd'], CHLODNE = ['y', 'x', 'w'], ROZOWE = ['H', 'n', 'm'];
  const mokro = (g, U) => { const GR = U.grunt; U.lampy.forEach((l, i) => odbicie(g, l[0] - 5, GR + 8, 12, 39, ['l', 'j', 'i', 'h', 'g', 'f', 'e'], .95, i + 2)); odbicie(g, U.wejscie.x + 4, GR + 1, 26, 40, ['j', 'i', 'h', 'g', 'f', 'e', 'd'], .8, 5); };
  function odbicieOkna(g, x, w, k, U) {          // okno na parterze odbija się tylko wtedy, gdy ktoś w nim świeci
    const barwa = k === 'e' ? CIEPLE : k === 'H' ? ROZOWE : CHLODNE, kl = barwa[0] + w; let c = LUSTRA[kl]; if (!c) { c = LUSTRA[kl] = document.createElement('canvas'); c.width = w + 4; c.height = 30; odbicie(c.getContext('2d', { willReadFrequently: true }), 2, 0, w, 30, barwa, .5, 11); } g.drawImage(c, x - 2, U.grunt + 1);
  }

  // ------------------------------------------------------------ krzaki pod naszym oknem: kępy z listków 2 x 2, jaśniejsze od góry i przy latarni. krzewy: [kolory od cienia do światła, same litery], kwiaty: [kolor, cień, jak gęsto, jasny środek], coIle: co który krzak kwitnie
  const szum = Array.from({ length: 1024 }, los(77)), kwitnie = (i, j, z, ile) => { const q = (a, b) => szum[(a * 53 + b * 29 + z) & 1023], k = q(i, j); return k > 1 - ile && k > q(i - 1, j) && k > q(i + 1, j) && k > q(i, j - 1) && k > q(i, j + 1); };      // kwiatki nigdy się nie stykają
  const pix = k => { const c = parseInt(K[k].slice(1), 16); return (255 << 24 | (c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16) >>> 0; };
  function krzaki(g, U, m, o) {
    const r = los(23), jasno = x => Math.max(0, ...U.lampy.map(l => 1 - Math.abs(x - l[0]) / 56)), W = m.prawo - m.lewo, y0 = m.y - 40, H = 120, c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H; const im = q.createImageData(W, H), d = new Uint32Array(im.data.buffer);      // tysiące listków idą prosto do pikseli, bo fillRect na każdy trwałby kilka razy dłużej
    const kropka = (k, x, y, w, h) => { for (let j = Math.max(0, y - y0); j < Math.min(H, y - y0 + h); j++) for (let i = Math.max(0, x - m.lewo); i < Math.min(W, x - m.lewo + w); i++) d[j * W + i] = k; };
    for (let k = 0; k < 2; k++) for (let x = m.lewo; x < m.prawo; x += 10 + r() * 13) {
      const R = 8 + r() * 9, y = m.y + 9 + k * 13 + r() * 10, kol = o.krzewy[Math.floor(r() * o.krzewy.length)].map(pix), D = kol.length - 1, kw = (o.kwiaty || [])[Math.floor(r() * (o.coIle || 3))], ko = kw && kw.map(v => typeof v === 'string' ? pix(v) : v), sw = jasno(x) * (k ? .12 : .3), z = Math.floor(r() * 512);
      const B = [[x, y, R]].concat(Array.from({ length: 3 }, (_, i) => [x + (i - 1) * R * .75 + (r() - .5) * 4, y - (i === 1 ? R * .45 : -R * .15) + (r() - .5) * 4, R * (.55 + r() * .2)]));      // kępa to cztery kule: jedna duża i trzy mniejsze
      for (let j = Math.floor((y - R * 1.6) / 2); j < Math.ceil((y + R * 1.3) / 2); j++) for (let i = Math.floor((x - R * 1.7) / 2); i < (x + R * 1.7) / 2; i++) {
        const X = i * 2 + (j & 1), Y = j * 2, s = szum[(i * 37 + j * 101 + z) & 1023]; let naj = 1, b = null; for (const v of B) { const u = (X + 1 - v[0]) / v[2], w = (Y + 1 - v[1]) / v[2], e = u * u + w * w; if (e < naj) { naj = e; b = v; } } if (!b || naj > .7 && s < .42) continue;
        const l = .3 - (Y - b[1]) / b[2] * .38 - (X - b[0]) / b[2] * .12 + sw - k * .07 + (s - .5) * .46 - (naj > .81 ? .1 : 0), t = Math.max(0, Math.min(D, Math.round(l * D))); kropka(kol[t], X, Y, 2, 2); if (s > .7 && t < D) kropka(kol[t + 1], X, Y, 1, 1); if (s < .2 && t) kropka(kol[t - 1], X + 1, Y + 1, 1, 1);
        if (kw && l > .32 && kwitnie(i, j, z, kw[2])) { kropka(ko[0], X, Y, 2, 2); kropka(ko[1], X + 1, Y + 1, 1, 1); if (kw[3] && s > .4) kropka(ko[3], X, Y, 1, 1); }
      }
      kropka(kol[0], Math.round(x - R), Math.round(y + R * .8), Math.round(R * 2), 60);
    }
    q.putImageData(im, 0, 0); g.drawImage(c, m.lewo, y0);
  }

  // ------------------------------------------------------------ skrzynki i rzeczy na balkony. „za” stoi za balustradą, „przed” wisi na niej
  const DYNIE = [obrazek('.....4.....', '....45.....', '..qqpqqqp..', '.qrqpqqqpo.', 'qrqqpqqqpoo', 'qqqqpqqqpoo', 'qqqqpqqqpoo', '.qqqpqqqpo.', '..ppoppoo..'), obrazek('...4...', '..44...', '.qpqpo.', 'qrpqqpo', 'qqpqqpo', 'qqpqqpo', '.ppopo.'), obrazek('....5...', '...4....', '.tsttst.', 'tutttsts', 'tttttsts', '.sstsss.')];
  const skrzynki = f => (g, x, y) => { for (let i = 0; i < 3; i++) { const X = x + 3 + i * 16; p(g, 'f', X, y + 1, 12, 4); p(g, 'd', X, y + 4, 12, 1); f(g, X, y, i); } };

  // ------------------------------------------------------------ pogoda: warstwy malowane po kolei na szybie powietrza przed blokiem. rusz(U) to jeden krok ruchu, rysuj(g, U, S) maluje przy przewinięciu S
  const zawin = (v, n) => ((v % n) + n) % n;
  function czastki(o) {                          // spada z góry na dół całego widoku. o: ile (na 1000 pikseli), v (najwolniej i najszybciej), fala, wiatr, rysuj(g, x, y, q, k)
    const r = los(o.ziarno || 5), L = Array.from({ length: 200 }, () => ({ x: r(), y: r(), v: r(), f: r() * 6.3 }));
    return { pada: true, rusz(U) { const w = AURA.wiatr; L.forEach(q => { q.y += (o.v[0] + (o.v[1] - o.v[0]) * q.v) / (U.h + 36); q.x += (o.dryf || 0) * (.6 + q.v) / U.w + w * (o.wiatr || 0) * (.5 + q.v) / U.w; q.f += o.obrot || .2; if (q.y > 1) { q.y -= 1; q.x = (q.x + .37) % 1; } }); },
      rysuj(g, U, S) { const Z = U.h + 36, n = Math.min(200, Math.round(U.w * U.h / 1000 * o.ile)); for (let i = 0; i < n; i++) { const q = L[i]; o.rysuj(g, Math.round(zawin(q.x, 1) * (U.w + 16) - 8 + Math.sin(q.f) * o.fala), Math.round(zawin(q.y * Z - S * (.75 + q.v * .6), Z)) - 18, q, Math.floor(q.f) & 3); } } };
  }

  // ------------------------------------------------------------ ktoś z psem: ta sama osoba w innym ubraniu. ktos: dwa kroki, pies: dwa kroki, winda: jak stoi w kabinie (tam ostatni wiersz to stopy)
  const ob = (...w) => w.map(r => obrazek(...r));
  const LUDZIE = {
    wiosna: {                                    // żółty płaszcz z kapturem i czerwone kalosze, a gdy pada, parasol
      ktos: ob(['..ttt...', '.ttttt..', '.ttiit..', '.ttiit..', '..tttt..', '.ttttu..', 'tttttu..', 'ttttttii', 'tttttu..', 'tttttu..', '.ttttu..', '.I..I...', '.I..II..', '.II.....'], ['..ttt...', '.ttttt..', '.ttiit..', '.ttiit..', '..tttt..', '.ttttu..', 'tttttu..', 'ttttttii', 'tttttu..', 'tttttu..', '.ttttu..', '..II....', '..II....', '..III...']),
      pies: ob(['......d..', 'd....eddb', '.dtttdd..', '.dttt....', '.d...d...'], ['......d..', '.d...eddb', '.dtttdd..', '.dttt....', '..d.d....']),
      winda: ob(['...ttt......', '..ttttt.....', '..ttiit.....', '..ttiit.....', '..tttt......', '.tttttu.....', '.tttttu.....', '.tttttu.....', '.ttttiu.c...', '.tttttnccc..', '.tttttu.ccd.', '..tttt..ttcc', '..I..I..ttcc', '..I..I..cccc', '..II.II.c.cc'], ['...ttt......', '..ttttt.....', '..ttiit.....', '..ttiit.....', '..tttt......', '.tttttu.....', '.tttttu.....', '.tttttu.....', '.ttttiu.c...', '.tttttnccc..', '.tttttu.ccd.', '..tttt..ttc.', '..I..I..ttcc', '..I..I..ccc.', '..II.II.c.cc']),
      przy(g, x, y) { if (!AURA.deszcz) return; [[5, 3], [2, 9], [1, 11], [0, 13]].forEach(([d, w], j) => { for (let i = 0; i < w; i++) p(g, (i + d) % 5 < 2 ? 'H' : 'I', x - 3 + d + i, y - 6 + j); }); [0, 4, 8, 12].forEach(i => p(g, 'H', x - 3 + i, y - 2)); p(g, 'D', x + 3, y - 7); p(g, 'b', x + 6, y - 2, 1, 9); },
    },
    lato: {                                      // słomkowy kapelusz, marynarska koszulka, krótkie spodenki
      ktos: ob(['..jjj...', '.jjjjji.', '..iii...', '..iib...', '...i....', '.lllll..', '.xxxxx..', 'illllli.', 'ixxxxx..', '.lllll..', '.44444..', '.44.44..', '.i...i..', '.hh..hh.'], ['..jjj...', '.jjjjji.', '..iii...', '..iib...', '...i....', '.lllll..', '.xxxxx..', 'illllli.', 'ixxxxx..', '.lllll..', '.44444..', '..444...', '..ii....', '..hhh...']),
      pies: ob(['......b..', 'b....bbbb', '.bbbbbI..', '.bbbbb...', '.b...b...'], ['......b..', '.b...bbbb', '.bbbbbI..', '.bbbbb...', '..b.b....']),
      winda: ob(['...jjj......', '..jjjjj.....', '...iii......', '...iib......', '....i.......', '..llll......', '.xxxxxx.....', '.llllll.....', '.xxxxix.c...', '.lllllnccc..', '..xxxx..ccd.', '..4444..cccc', '..4..4..cccc', '..i..i..cccc', '..hh.hh.c.cc'], ['...jjj......', '..jjjjj.....', '...iii......', '...iib......', '....i.......', '..llll......', '.xxxxxx.....', '.llllll.....', '.xxxxix.c...', '.lllllnccc..', '..xxxx..ccI.', '..4444..ccc.', '..4..4..cccc', '..i..i..ccc.', '..hh.hh.c.cc']),
    },
    jesien: {                                    // beret, musztardowy płaszcz i długi szalik
      ktos: ob(['..HHH...', '.HHHHH..', '..iii...', '..iib...', '.HHHH...', '.sssHs..', 'ssssHs..', 'sssssss.', 'sssssii.', 'ssssss..', 'ssssss..', '.sssss..', '.b...b..', '.bb..bb.'], ['..HHH...', '.HHHHH..', '..iii...', '..iib...', '.HHHH...', '.sssHs..', 'ssssHs..', 'sssssss.', 'sssssii.', 'ssssss..', 'ssssss..', '.sssss..', '..bb....', '..bbb...']),
      pies: ob(['......h..', 'h....giib', '.hIIHii..', '.iHII....', '.h...h...'], ['......h..', '.h...giib', '.hIIHii..', '.iHII....', '..h.h....']),      // jasny, żeby było go widać na ciemnym bruku
      winda: ob(['...HHH......', '..HHHHH.....', '...iii......', '...iib......', '..HHHH......', '..sssH......', '.ssssHs.....', '.ssssHs.....', '.ssssis.g...', '.sssssniii..', '.ssssss.iib.', '..ssss..IIii', '..ssss..HIii', '..b..b..iiih', '..bb.bb.h.hh'], ['...HHH......', '..HHHHH.....', '...iii......', '...iib......', '..HHHH......', '..sssH......', '.ssssHs.....', '.ssssHs.....', '.ssssis.g...', '.sssssniii..', '.ssssss.iib.', '..ssss..IIi.', '..ssss..HIii', '..b..b..iii.', '..bb.bb.h.hh']),
    },
  };

  // ------------------------------------------------------------ rzecz przy drzwiach: jedna mocna na porę. x to jej środek, y chodnik
  const GARNEK = obrazek('..DDD......', '.DAAAD.B...', 'DAAAAADCB..', 'DAAAAADCCC.', 'DAAAAADCCCB', '.DAAADCCCCB', '..DDDCCCCB.'), MARCHEW = obrazek('5..qqqq...', '.5qrqqqqq.', '56qqqqqqpp', '..pppp....');
  const KALUZA = {                               // pierwsze tygodnie wiosny: tyle zostało z bałwana
    szer: 42, wys: 15,
    rysuj(g, x, y, s) {
      for (let j = -3; j <= 3; j++) { const w = Math.round(18 * Math.sqrt(1 - (j / 3.6) ** 2) + Math.sin(j * 2) * 1.2); p(g, j < -1 ? ['y', 'x', .6] : j < 2 ? 'x' : ['x', 'w', .5], x - w, y + j - 1, 2 * w, 1); } [[-15, -3, 5], [7, -3, 7], [-6, 1, 5], [9, 0, 4]].forEach(q => p(g, 'z', x + q[0], y + q[1], q[2], 1));
      p(g, ['w', 'x', .7], x - 3, y - 1, 11, 3); g.drawImage(GARNEK, x - 5, y - 8); p(g, 'x', x - 2, y - 2, 7, 1); p(g, 'z', x - 6, y - 2, 4, 1); p(g, 'z', x + 5, y - 2, 4, 1); g.drawImage(MARCHEW, x - 18, y - 2); p(g, 'x', x - 14, y + 1, 6, 1);      // garnek leży na boku, marchewka pływa
      [[9, -3], [11, -2], [13, -2], [15, -1], [16, 0], [16, 1]].forEach((q, i) => { p(g, 'I', x + q[0], y + q[1], 2, 2); p(g, 'H', x + q[0], y + q[1] + 1); if (i > 4) { p(g, 'I', x + q[0] - 1, y + q[1] + 2); p(g, 'I', x + q[0] + 1, y + q[1] + 2); } }); p(g, '0', x + 1, y + 1, 2, 1); p(g, '0', x + 6, y);
      [[-12, -5, 5], [12, -5, 4], [-20, 1, 3]].forEach(q => { p(g, 'l', x + q[0], y + q[1], q[2], 1); p(g, 'D', x + q[0] + 1, y + q[1] + 1, q[2] - 1, 1); });      // ostatnie łaty śniegu
      if (s.plusk) [[-9, -4], [-3, -7], [3, -6], [10, -5]].forEach(([i, h], n) => { const t = s.plusk; p(g, t < 3 ? 'z' : 'y', x + i + Math.sign(i) * t, y + (t === 1 ? h >> 1 : t === 2 ? h : h + 4), 1, t === 1 ? 2 : 1); if (n % 2) p(g, 'y', x + i + 2 * t, y + (h >> 1) - t); });
    },
    klik: () => [[{ plusk: 1 }, 110], [{ plusk: 2 }, 130], [{ plusk: 3 }, 120], [{ plusk: 0 }, 0]],
  };
  const ROWER = {                                // potem ktoś stawia tu rower z koszykiem kwiatów
    szer: 40, wys: 27,
    klik: () => [1, 2, 1, 2, 0].map(n => [{ dzyn: n }, 110]),
    rysuj(g, x, y, s) {
      const l = x - 10, r = x + 10; [l, r].forEach(c => { okrag(g, 'C', c, y - 6, 6); for (let i = 0; i < 4; i++) { const a = i * .785 + .4; linia(g, 'B', Math.round(c - Math.cos(a) * 4), Math.round(y - 6 - Math.sin(a) * 4), Math.round(c + Math.cos(a) * 4), Math.round(y - 6 + Math.sin(a) * 4)); } p(g, 'D', c - 1, y - 7, 2, 2); });
      linia(g, 'F', l, y - 6, l + 4, y - 16); linia(g, 'F', l + 4, y - 14, x + 1, y - 6); linia(g, 'F', l + 4, y - 13, x + 1, y - 5); linia(g, 'F', x + 1, y - 5, x + 5, y - 16); linia(g, 'F', x + 2, y - 5, r, y - 6); linia(g, 'x', x + 4, y - 12, r, y - 6); linia(g, 'G', l + 5, y - 14, x, y - 8);
      for (let a = 3.5; a < 5.6; a += .12) { p(g, 'F', Math.round(l + Math.cos(a) * 8), Math.round(y - 6 + Math.sin(a) * 8)); p(g, 'F', Math.round(r + Math.cos(a + .3) * 8), Math.round(y - 6 + Math.sin(a + .3) * 8)); } p(g, 'e', x + 2, y - 18, 7, 2); p(g, 'g', x + 2, y - 18, 6, 1); p(g, 'C', r - 4, y - 14, 10, 1); p(g, 'I', r + 6, y - 12, 1, 2); p(g, 'D', x + 1, y - 6, 2, 2);
      linia(g, 'D', l + 4, y - 16, l + 5, y - 19); p(g, 'D', l + 5, y - 19, 4, 1); p(g, 'e', l + 8, y - 19, 2, 1); p(g, 'u', l + 1, y - 13, 2, 2);
      p(g, 'g', l - 7, y - 17, 10, 6); p(g, 'i', l - 7, y - 17, 10, 1); for (let j = 0; j < 5; j++) for (let i = j % 2; i < 10; i += 2) p(g, 'e', l - 7 + i, y - 16 + j); p(g, 'd', l - 6, y - 11, 8, 1);
      [[-7, 3, '5'], [-5, 5, '4'], [-3, 4, '6'], [-1, 6, '5'], [1, 4, '4'], [2, 3, '6']].forEach(q => p(g, q[2], l + q[0], y - 17 - q[1], 1, q[1])); [[-8, -21, 'I', 'H'], [-5, -24, 'u', 't'], [-3, -21, 'E', 'I'], [-1, -25, 'I', 'H'], [1, -22, 'l', 'D'], [2, -20, 'u', 't']].forEach(q => { p(g, q[2], l + q[0], y + q[1], 3, 2); p(g, q[3], l + q[0] + 1, y + q[1] + 2); });
      if (s.dzyn) [[8, -22], [11, -21], [13, -19]].slice(s.dzyn - 1, s.dzyn + 1).forEach(q => { p(g, 'l', l + q[0], y + q[1]); p(g, 'u', l + q[0] + 1, y + q[1] - 1); });      // dzwonek
    },
  };
  const LODY = {                                 // wózek z lodami pod pasiastym parasolem
    szer: 36, wys: 28,
    klik: () => [[{ lod: 1 }, 120], [{ lod: 2 }, 1300], [{ lod: 1 }, 120], [{ lod: 0 }, 0]],
    rysuj(g, x, y, s) {
      linia(g, 'C', x + 9, y - 11, x + 14, y - 15); p(g, 'd', x + 13, y - 16, 3, 2); [x - 8, x + 5].forEach(c => { kolo(g, 'b', c, y - 3, 3); okrag(g, 'C', c, y - 3, 3); p(g, 'D', c, y - 3); });
      p(g, 'j', x - 13, y - 14, 23, 9); p(g, 'k', x - 13, y - 14, 23, 1); p(g, 'h', x + 8, y - 13, 2, 8); p(g, 'F', x - 13, y - 7, 23, 2); p(g, 'x', x - 13, y - 5, 23, 1); p(g, 'D', x - 14, y - 15, 25, 1); [x - 10, x - 1, x + 5].forEach(k => { p(g, 'C', k, y - 16, 4, 1); p(g, 'D', k + 1, y - 17, 2, 1); });
      [[-3, -13, 5, 'E'], [-3, -12, 5, 'E'], [-3, -11, 5, 'g'], [-2, -10, 3, 'f'], [-2, -9, 3, 'g'], [-1, -8, 1, 'f']].forEach(q => p(g, q[3], x + q[0], y + q[1], q[2], 1)); [[-10, 'I'], [-7, '6'], [4, 'u'], [6, 'I']].forEach(q => { p(g, q[1], x + q[0], y - 12, 1, 3); p(g, 'g', x + q[0], y - 9); });
      if (s.lod) { const h = s.lod === 1 ? 17 : 20; p(g, 'g', x + 4, y - h + 2, 3, 2); p(g, 'f', x + 5, y - h + 4); p(g, 'E', x + 3, y - h, 5, 2); p(g, 'l', x + 4, y - h - 1, 2, 1); if (s.lod === 1) p(g, 'D', x + 3, y - 15, 5, 1); }      // jedna gałka na próbę
      p(g, 'D', x - 2, y - 21, 1, 6); [[-4, 5], [-9, 15], [-12, 21], [-14, 25], [-15, 27]].forEach(([d, w], j) => { for (let i = 0; i < w; i++) { const c = (Math.floor((d + i + 20) / 4)) % 2; p(g, c ? (i > w - 5 ? 'H' : 'I') : i > w - 5 ? 'i' : 'k', x + d + i, y - 26 + j); } }); for (let i = 0; i < 27; i++) if ((Math.floor((i + 5) / 4)) % 2) p(g, 'I', x - 15 + i, y - 21); p(g, 'u', x - 2, y - 27);
    },
  };
  const JEZ = obrazek('....c.c.c.......', '..cbcgcbcgc.....', '.cbgbcbgbcbc....', 'cbcbbgbcbbgbci..', 'bgbcbbgbcbgbbii..', 'cbbgbcbbgbbiij0j.', 'bcbbgbbcbgbiijjjj0', '.cbcbbgbbbiiijjj..', '..i.i.....i.i.....');
  const kopiec = (szer, wys, sr, z) => { const c = document.createElement('canvas'), g = c.getContext('2d'), r = los(z), W = szer * 2 + 4; c.width = W; c.height = wys + 4; for (let i = 0; i < W; i++) { const u = (i - szer - 2) / szer, h = wys * Math.pow(Math.max(0, 1 - u * u), .8) * (1 + .1 * Math.sin(i * 1.3)); for (let j = 0; j < h; j++) p(g, 'n', i, wys + 3 - j); }
    for (let j = 0; j < wys + 2; j++) for (let i = (j & 1) - 1; i < W; i += 2) { const u = (i + 1 - szer - 2) / szer, h = wys * Math.pow(Math.max(0, 1 - u * u), .8), t = j / Math.max(1, h); if (t > 1.04 || r() < .1) continue; const l = .2 + t * .52 - (u - sr) * .2 + (r() - .5) * .62; p(g, 'mnoopqqtu'[Math.max(0, Math.min(8, Math.floor(l * 9)))], i, wys + 3 - j, r() < .7 ? 2 : 1, 1); } return c; };
  const KOPCE = [kopiec(17, 12, .1, 61), kopiec(17, 12, .1, 62)], PRZOD = [kopiec(13, 9, -.1, 71), kopiec(13, 9, -.1, 72)];
  const LISCIE = {                               // kopiec liści, z którego wygląda jeż. Gdy ktoś przechodzi z psem, jeż się chowa
    szer: 46, wys: 17, s: { d: 0, szum: 0 },
    rysuj(g, x, y, s) { g.drawImage(KOPCE[s.szum], x - 23, y - 15); if (s.d < 16) { const X = x - s.d, Y = y - 8 - (s.wacha || 0); g.drawImage(JEZ, X, Y); p(g, 'u', X + 5, Y, 3, 1); p(g, 't', X + 4, Y + 1, 2, 1); } g.drawImage(PRZOD[s.szum], x - 23, y - 11); [[-24, 1, 'q'], [-13, 2, 't'], [19, 1, 'p'], [21, 0, 't'], [15, 2, 'q'], [-4, 2, 'o'], [8, 2, 't']].forEach(q => p(g, q[2], x + q[0], y + q[1], 2, 1)); },
    klik: s => { s.spi = 5; },
    ruch(s) {                                    // wychyla się, węszy, chowa
      const boi = N.KTOS.x !== null && N.U().przed && Math.abs(N.KTOS.x - N.U().przed[0] + 10) < 26, cel = boi || s.spi > 0 ? 16 : 0; if (s.d !== cel) { s.d += Math.sign(cel - s.d) * 2; s.szum ^= 1; s.wacha = 0; return boi ? 70 : 150; }
      if (s.spi > 0) { s.spi--; return boi ? 900 : 700; } if (cel) { s.spi = 3; return 900; } s.n = ((s.n || 0) + 1) % 12; s.wacha = s.n < 6 ? s.n % 2 : 0; if (!s.n) s.spi = 4; return s.n < 6 ? 220 : 620;
    },
  };

  const NOCE = { swieta: {}, zima: { naBalkonach: ['pranie', 'rower', 'kwiaty', 'antena', 'rower', 'kwiaty', 'pranie'], pogoda: ['snieg'] } };      // resztę zimy rysuje naprzeciwko.js, a te dwie listy są tu po to, żeby plik pory miał co poprawiać

  // ============================================================ wiosna: po deszczu. Granat z fioletem, mokry bruk, forsycja i płatki
  NOCE.wiosna = {
    noc: ['0', 'v', ['v', 'w', .7], ['m', 'w', .25], ['m', 'w', .19], ['x', 'w', .35], 'x', ['y', 'x', .3], 'y'],
    naBalkonach: ['tulipany', 'rower', 'bratki', 'antena', 'rower', 'tulipany', 'bratki'],
    balkony: {
      tulipany: { przed: skrzynki((g, X, y, i) => { [1, 4, 7, 10].forEach((d, j) => { p(g, '5', X + d, y - 4 + (j + i) % 2, 1, 5); p(g, '4', X + d + 1, y - 2, 1, 3); const k = [['I', 'H'], ['u', 't'], ['E', 'I']][(j + i) % 3]; p(g, k[0], X + d - 1, y - 7 + (j + i) % 2, 2, 3); p(g, k[1], X + d, y - 5 + (j + i) % 2); }); }) },
      bratki: { przed: skrzynki((g, X, y, i) => { for (let k = 0; k < 12; k++) p(g, k % 3 ? '4' : '5', X + k, y - 1 - (k * 5 + i) % 2, 1, 3); [[0, -3, 'u', 'H'], [3, -2, 'z', 'x'], [6, -4, 'E', 'H'], [9, -2, 'u', 'b'], [11, -3, 'y', 'v']].forEach(q => { p(g, q[2], X + q[0], y + q[1], 2, 2); p(g, q[3], X + q[0] + 1, y + q[1] + 1); }); }) },
    },
    niebo: {
      gwiazdy: 46,
      tlo(g, U, m) { const D = m.dach; pasy(g, m.lewo, m.prawo - m.lewo, [[m.gora, 'v'], [D - 66, 'v'], [D - 30, 'w'], [D + 6, ['m', 'w', .25]], [D + 30, ['H', 'w', .44]], [D + 54, ['H', 'x', .44]], [D + 90, ['H', 'x', .5]]]); },
      ksiezyc(g, x, y) { for (let j = -15; j < 16; j++) for (let i = -15; i < 16; i++) { const d = Math.hypot(i, j); if (d < 15 && raster(x + i, y + j, Math.pow(1 - d / 15, 1.3) * 1.2)) p(g, d < 8 ? 'y' : 'x', x + i, y + j); } kolo(g, 'l', x, y, 5); kolo(g, 'k', x + 1, y + 1, 3); p(g, 'D', x - 2, y - 1, 2, 2); p(g, 'D', x + 1, y + 2, 2, 1); p(g, 'D', x + 2, y - 2, 1, 1); },
      zaMiastem(g, U, m) { const k = ['y', ['x', 'w', .62], ['w', 'H', .62]]; (m.miasto ? [[m.lewo + 8, m.dach + 14, 104, 14, 3], [m.lewo + 172, m.dach - 3, 96, 13, 8], [m.lewo + 190, m.dach + 25, 78, 9, 22]] : []).concat([[m.x - 40, m.y + 8, 66, 8, 5]]).forEach(q => chmura(g, q[0], q[1], q[2], q[3], k, q[4])); },
    },
    ulica(g, U, m) {
      bruk(g, U, m, { plyta: [['w', 'v', .55], ['w', 'v', .8], ['v', 'w', .7]], fuga: 'v', jezdnia: [['v', '0', .75], 'v', ['w', 'v', .4]], kraw: ['x', 'w', .6], tor: ['z', 'y', .4], swiatlo: ['g', 'f', 'e'], dalej: ['e', 'd', 'c'] }); mokro(g, U);
      const r = los(9), GR = U.grunt; for (let i = 0; i < 150; i++) { const x = Math.floor(m.lewo + r() * (m.prawo - m.lewo)), y = r() < .4 ? 11 + r() * 2 : r() < .5 ? 46 + r() * 3 : 2 + r() * 58; p(g, r() < .55 ? 'E' : 'l', x, GR + Math.floor(y), r() < .3 ? 2 : 1, 1); }      // płatki zebrały się przy krawężnikach
    },
    odbicie: odbicieOkna, pieszy: LUDZIE.wiosna, wejscie: [[0, KALUZA], [24, ROWER]],
    krzaki(g, U, m) { krzaki(g, U, m, { krzewy: [['1', '2', '3', '4', '5', '6'], ['0', '1', '2', '3', '4', '5', '6'], ['1', '2', '3', '4', '5', '6', '7']], kwiaty: [['u', 't', .85], ['E', 'I', .75, 'l']] }); },
    pogoda: ['platki', 'deszcz'],
  };

  // ============================================================ lato: ciepło, jaśniej, nad dachami dogasa zachód
  NOCE.lato = {
    noc: ['0', ['v', '2', .5], ['v', '2', .4], ['3', 'w', .5], ['3', 'w', .38], ['x', '3', .4], ['x', '4', .6], ['x', '5', .5], ['y', 'C', .5]],
    naBalkonach: ['pelargonie', 'rower', 'reczniki', 'antena', 'pelargonie', 'reczniki', 'pelargonie'],
    balkony: {
      pelargonie: { przed: skrzynki((g, X, y, i) => { for (let k = -1; k < 13; k++) p(g, (k + i) % 3 ? '4' : '5', X + k, y - 3 - (k * 7 + i * 3) % 3, 1, 5 + (k * 5 + i) % 5); [[0, -5], [3, -6], [6, -4], [9, -6], [11, -4], [2, 2], [8, 3], [5, 0]].forEach((q, j) => { p(g, j % 4 === 3 ? 'E' : 'I', X + q[0], y + q[1], 2, 2); p(g, 'H', X + q[0] + 1, y + q[1] + 1); }); }) },
      reczniki: { przed(g, x, y) { [[4, 11, 11, 'l', 'I'], [17, 9, 9, 'F', 'l'], [36, 10, 12, 'u', 'q']].forEach(q => { p(g, q[3], x + q[0], y - 1, q[1], q[2]); for (let j = 1; j < q[2]; j += 3) p(g, q[4], x + q[0], y - 1 + j, q[1], 1); p(g, 'rgb(16 23 43 / .3)', x + q[0] + q[1] - 1, y - 1, 1, q[2]); }); } },
    },
    niebo: {
      gwiazdy: 80,
      tlo(g, U, m) { const D = m.dach, h = m.miasto ? 58 : 4; pasy(g, m.lewo, m.prawo - m.lewo, [[m.gora, 'w'], [D + h - 96, 'w'], [D + h - 52, 'x'], [D + h - 30, ['H', 'x', .45]], [D + h - 16, ['o', 'H', .5]], [D + h - 6, 'p'], [D + h + 4, ['q', 'p', .6]], [D + h + 22, 'o']]); },
      ksiezyc(g, x, y) { for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) if (Math.hypot(i, j) < 5.4 && Math.hypot(i + 3, j + 2) > 4.6) p(g, i + j > 5 ? 'j' : 'l', x + i, y + j); },
    },
    ulica(g, U, m) { bruk(g, U, m, { plyta: [['e', 'd', .5], ['e', 'd', .8], ['d', 'c', .6]], fuga: 'c', jezdnia: [['c', 'A', .5], 'c', ['d', 'c', .5]], kraw: ['g', 'f', .5], tor: 'C', swiatlo: ['i', 'h', 'g'], dalej: ['f', 'e', 'd'] }); },
    pieszy: LUDZIE.lato, wejscie: LODY,
    krzaki(g, U, m) { krzaki(g, U, m, { krzewy: [['0', '1', '2', '3', '4', '5'], ['0', '1', '2', '3', '4'], ['0', '1', '2', '3', '4', '5', '6']], kwiaty: [['l', 'C', .1]], coIle: 5 }); },
    pogoda: ['cmy', 'swietliki'],
    ciemne: {
      ciemne(g, s, dotad) {                      // co drugie okno jest uchylone na noc: ciemna szpara, skrzydło bokiem i firanka, którą wywiało
        dotad(); if (s.r * 7.3 % 1 < .5) return; p(g, '0', 21, 0, 19, 32); for (let y = 0; y < 32; y++) p(g, y % 9 < 4 ? '#1b2848' : '#16213d', 34, y, 4, 1); p(g, '#4a5c86', 33, 0, 1, 32); p(g, '#3b4a70', 38, 0, 2, 32);
        for (let x = 21; x < 28; x++) p(g, x % 3 ? '#33415f' : '#4a5c86', x, 0, 1, 24 + Math.round(Math.sin(x * .9) * 1.4)); [[19, 22, 7], [17, 24, 7], [16, 26, 6], [16, 28, 4]].forEach(q => p(g, '#4a5c86', q[0], q[1], q[2], 2)); p(g, '#6c7da6', 17, 23, 5, 1);
      },
    },
  };

  // ============================================================ jesień: śliwka i brąz, lekka mgła, złote i rude krzaki
  NOCE.jesien = {
    noc: ['a', ['v', 'b', .55], ['v', 'm', .6], ['w', 'm', .5], ['w', 'm', .38], ['w', 'n', .5], ['B', 'm', .5], 'B', 'C'],
    naBalkonach: ['wrzosy', 'rower', 'dynie', 'antena', 'wrzosy', 'rower', 'dynie'],
    balkony: {
      wrzosy: { przed: skrzynki((g, X, y, i) => {      // trzy okrągłe kępy z drobnych kwiatków: dwie różowe jak bukiet w salonie, środkowa kremowa
        const [a, b, c] = i === 1 ? ['l', 'k', 'C'] : ['E', '#b02e78', 'H'], r = los(31 + i); for (let k = -1; k < 13; k++) { const h = Math.round(7 * Math.sqrt(1 - ((k - 5.5) / 7.4) ** 2) + (r() - .5) * 1.6); for (let j = 0; j < h; j++) { const t = j / h + (r() - .5) * .5; p(g, t < .22 ? (r() < .5 ? '3' : '4') : t < .5 ? (r() < .45 ? '4' : c) : t < .8 ? b : a, X + k, y - j); } }
      }) },
      dynie: { przed(g, x, y) { [[4, 0], [21, 2], [36, 1]].forEach(([d, k]) => { g.drawImage(DYNIE[k], x + d, y + 1 - DYNIE[k].height); p(g, 'rgb(10 6 4 / .4)', x + d + 1, y + 1, DYNIE[k].width - 2, 1); }); } },      // trzy dynie na poręczy
    },
    niebo: {
      gwiazdy: 40,
      tlo(g, U, m) { const D = m.dach; pasy(g, m.lewo, m.prawo - m.lewo, [[m.gora, 'a'], [D - 62, ['v', 'a', .7]], [D - 24, ['v', 'm', .55]], [D + 12, ['w', 'm', .5]], [D + 40, ['H', 'w', .5]], [D + 66, ['e', 'H', .45]], [D + 90, 'e']]); },
      ksiezyc(g, x, y) { for (let j = -15; j < 16; j++) for (let i = -15; i < 16; i++) { const d = Math.hypot(i, j); if (d < 15 && raster(x + i, y + j, Math.pow(1 - d / 15, 1.1) * .8)) p(g, 'n', x + i, y + j); } kolo(g, 'r', x, y, 6); kolo(g, 'i', x - 1, y - 1, 4); kolo(g, 'j', x - 2, y - 2, 1); p(g, 'h', x - 4, y, 3, 2); p(g, 'h', x + 1, y + 3, 3, 1); p(g, 'h', x + 2, y - 3, 2, 2); p(g, 'q', x + 3, y + 1, 2, 1); },
    },
    ulica(g, U, m) {
      bruk(g, U, m, { plyta: [['m', 'v', .5], ['w', 'm', .5], ['v', 'b', .5]], fuga: 'a', jezdnia: [['v', 'a', .45], ['b', 'v', .5], ['m', 'v', .4]], kraw: ['e', 'm', .5], tor: ['h', 'C', .5], swiatlo: ['g', 'f', 'e'], dalej: ['e', 'd', 'c'] }); mokro(g, U);
      const r = los(9), GR = U.grunt; for (let i = 0; i < 330; i++) { const x = Math.floor(m.lewo + r() * (m.prawo - m.lewo)), y = r() < .45 ? 9 + r() * 4 : r() < .4 ? 45 + r() * 4 : 2 + r() * 58, k = 'tqpposnut'[Math.floor(r() * 9)]; p(g, k, x, GR + Math.floor(y), r() < .5 ? 2 : 1, 1); if (r() < .3) p(g, k, x + 1, GR + Math.floor(y) - 1); }      // liście, najwięcej przy krawężnikach
    },
    odbicie: odbicieOkna, pieszy: LUDZIE.jesien, wejscie: LISCIE,
    krzaki(g, U, m) { krzaki(g, U, m, { krzewy: [['a', 'b', 'm', 'n', 'o', 'p', 'q'], ['a', 'b', 'd', 'e', 's', 't'], ['a', 'b', 'm', 'n', 'o', 'p'], ['0', '1', '2', '3', 's', 't']] }); },
    pogoda: ['liscie', 'mgla'],
  };

  // ------------------------------------------------------------ gotowe pogody, z których pora wybiera swoje
  const latarnia = (U, i) => U.lampy[i % U.lampy.length], przyZiemi = (U, S) => U.grunt - S;
  const POGODY = {
    deszcz: () => {                              // krótki deszcz co minutę albo dwie. Zaczyna się i kończy rzadziej, a wtedy ktoś z psem otwiera parasol
      const r = los(41), L = Array.from({ length: 170 }, () => [r(), r(), r()]); let t = 0, kiedy = 190, sila = 0;
      return { pada: true, rusz(U) { t++; if (!AURA.deszcz && t > kiedy) { AURA.deszcz = 1; t = 0; } else if (AURA.deszcz && t > 170) { AURA.deszcz = 0; t = 0; kiedy = 480 + r() * 520; } sila = AURA.deszcz ? Math.min(1, t / 26, (170 - t) / 34) : 0; if (sila) L.forEach(q => { q[1] += (9 + q[2] * 5) / (U.h + 20); if (q[1] > 1) { q[1] -= 1; q[0] = r(); } }); },
        rysuj(g, U, S) {
          if (!sila) return; const n = Math.min(L.length, U.w * U.h / 950) * sila, Z = U.h + 20, G = przyZiemi(U, S); for (let i = 0; i < n; i++) { const [x, y, v] = L[i], Y = Math.round(zawin(y * Z - S * (.8 + v * .5), Z)) - 12, X = Math.round(x * (U.w + 20) - Y * .12); p(g, v > .86 ? 'z' : v > .45 ? 'y' : 'x', X, Y, 1, v > .45 ? 4 : 3); }
          if (G < U.h) for (let i = 0; i < n * .3; i++) { const X = Math.round(r() * U.w), Y = Math.round(G + 3 + r() * r() * 56); p(g, 'y', X, Y); if (r() < .5) { p(g, 'x', X - 2, Y); p(g, 'x', X + 2, Y); } }      // krople odbijają się od bruku
        } };
    },
    mgla: () => {                                // długie, niskie pasma, które przesuwają się przy ziemi o piksel na sekundę
      const r = los(19), L = Array.from({ length: 6 }, (_, i) => ({ x: r() * 900, y: [2, -14, 18, -6, 10, 26][i], rx: 70 + r() * 60, ry: 8 + r() * 5, v: (i & 1 ? -1 : 1) * (.06 + r() * .08), c: null }));
      L.forEach(q => { const w = Math.round(q.rx * 2), h = Math.round(q.ry * 2) + 1, c = q.c = document.createElement('canvas'), k = c.getContext('2d'); c.width = w; c.height = h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = 1 - Math.hypot((x - w / 2) / q.rx, (y - h / 2) / q.ry); if (a > 0 && raster(x, y, Math.min(.56, a))) p(k, raster(x + 2, y + 1, .12 + a * .6) ? 'B' : (x + y) & 1 ? 'w' : 'd', x, y); } });
      return { rusz() { L.forEach(q => { q.x += q.v; }); }, rysuj(g, U, S) { const G = przyZiemi(U, S); if (G < U.h + 20) L.slice(0, Math.max(2, Math.round(U.w / 85))).forEach(q => g.drawImage(q.c, Math.round(zawin(q.x, U.w + 2 * q.rx) - 2 * q.rx), Math.round(G + q.y))); } };
    },
    cmy: () => {                                 // krążą przy latarni
      const r = los(3), L = Array.from({ length: 6 }, (_, i) => ({ l: i, a: r() * 6, b: r() * 6, R: 6 + r() * 7, v: .35 + r() * .4, f: i & 1 }));
      return { rusz() { L.forEach(q => { q.a += q.v * (.5 + r()); q.b += .13; q.f ^= 1; }); }, rysuj(g, U, S) { L.slice(0, 3 * U.lampy.length).forEach(q => { const [x, y] = latarnia(U, q.l), X = Math.round(x + .5 + Math.cos(q.a) * q.R * (1 + .3 * Math.sin(q.b))), Y = Math.round(y + 4 + Math.sin(q.a * 1.6 + q.b) * q.R * .7 - S); p(g, 'k', X, Y); p(g, q.f ? 'D' : 'C', X + (q.f ? 1 : -1), Y - 1); }); } };
    },
    swietliki: () => {                           // zapalają się i gasną powoli, każdy w swoim tempie
      const r = los(12), L = Array.from({ length: 11 }, () => ({ x: r(), y: r(), f: r(), v: .011 + r() * .008, d: r() * 6 }));
      return { rusz() { L.forEach(q => { q.f += q.v; q.x += Math.cos(q.d) * .0005; q.y += Math.sin(q.d) * .008; q.d += (r() - .5) * .5; if (q.f > 1) { q.f -= 1; q.x = r(); q.y = r(); } }); }, rysuj(g, U, S) {
        const G = przyZiemi(U, S), dol = (N.TEMPO.krzaki - 1) * (U.zakres - S); if (G > U.h) return; L.slice(0, Math.max(5, Math.round(U.w / 46))).forEach(q => { const m = q.f < .6 ? Math.sin(q.f / .6 * Math.PI) : 0, X = Math.round(q.x * U.w), Y = Math.round(G + dol + 38 + zawin(q.y, 1) * 34); if (m < .2) return; if (m > .7) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => p(g, '6', X + d[0], Y + d[1])); if (m > .9) [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0]].forEach(d => p(g, '4', X + d[0], Y + d[1])); p(g, m > .7 ? 'u' : m > .45 ? '7' : '5', X, Y); });
      } };
    },
    platki: () => czastki({ ile: .22, v: [.7, 1.2], fala: 4, dryf: -.35, wiatr: .8, obrot: .16, rysuj: (g, x, y, q, k) => p(g, q.v > .55 ? 'E' : 'l', x, y, k & 1 ? 1 : 2, k === 3 ? 2 : 1) }),
    liscie: () => {                              // spadają po jednym, a co kilkanaście sekund niesie je podmuch, razem z tymi, które leżą na ulicy
      const lisc = (g, x, y, q, k) => { const c = 'tqpouqt'[Math.floor(q.v * 7)]; if (k & 1) { p(g, c, x, y, 2, 1); p(g, c, x + 1, y + 1, 2, 1); } else { p(g, c, x + 1, y, 1, 1); p(g, c, x, y + 1, 2, 1); } };
      const C = czastki({ ile: .24, v: [.9, 1.8], fala: 3.4, dryf: -.4, wiatr: 1, obrot: .3, ziarno: 8, rysuj: lisc }), r = los(29), Z = Array.from({ length: 16 }, () => ({ x: r(), y: 4 + r() * 42, v: r(), h: 0, f: r() * 4 })); let t = 0, kiedy = 70, dl = 30;
      return { pada: true, rusz(U) {
        t++; if (t > kiedy + dl) { t = 0; kiedy = 90 + r() * 80; dl = 24 + r() * 16; } const f = t > kiedy ? Math.sin((t - kiedy) / dl * Math.PI) : 0; AURA.wiatr = -Math.round(f * 7); C.rusz(U); if (AURA.wiatr < -1) Z.forEach(q => { q.x += AURA.wiatr * (.5 + q.v * .7) / U.w; q.f += .8; q.h = Math.abs(Math.sin(q.f * .9)) * (2 + q.v * 7) * f; if (q.x < -.05) { q.x = 1.05; q.v = r(); } }); else Z.forEach(q => { q.h = Math.max(0, q.h - 1); });
      }, rysuj(g, U, S) { C.rysuj(g, U, S); const G = przyZiemi(U, S); if (G < U.h) Z.forEach(q => lisc(g, Math.round(q.x * U.w), Math.round(G + q.y - q.h), q, Math.floor(q.f) & 3)); } };
    },
  };

  // ------------------------------------------------------------ pora z fundamentu i to, co dokłada jej własny plik (publikacja/pora-<nazwa>.js; opis pól na górze pora.js)
  const PEDZLE = Object.assign({}, N, { linia: linia, okrag: okrag, elipsa: elipsa, pasy: pasy, chmura: chmura, bruk: bruk, mokro: mokro, odbicie: odbicie, odbicieOkna: odbicieOkna, krzaki: krzaki, skrzynki: skrzynki, czastki: czastki });
  const mapa = q => !!q && q.constructor === Object, dolacz = (A, B) => { const W = Object.assign({}, A); Object.keys(B).forEach(k => { const a = A[k], b = B[k]; W[k] = k === 'wejscie' ? b : typeof b === 'function' && typeof a === 'function' ? (...q) => { const dotad = q.pop(); return b(...q, () => a(...q, dotad)); } : Array.isArray(a) && mapa(b) ? Object.assign(a.slice(), b) : mapa(a) && mapa(b) ? dolacz(a, b) : b; }); return W; };      // funkcja z pliku pory dostaje na końcu dotad(): to, co w tym miejscu rysuje fundament. Rzecz przy drzwiach podmienia się zawsze cała
  function zloz(n) {
    let X = NOCE[n] || {}; const f = N.pora.wpisy[n]; if (f) try { X = dolacz(X, f(PEDZLE) || {}); } catch (e) { console.error('pora-' + n + '.js się wywraca, zostaje sam fundament.', e); }
    X = Object.assign({ pedzle: PEDZLE }, X); const noc = X.noc, L = X.pogoda && X.pogoda.map(q => q === 'snieg' ? q : typeof q === 'string' ? POGODY[q] && POGODY[q]() : q).filter(Boolean);
    const naDzis = w => Array.isArray(w) ? (w.filter(q => q[0] <= N.pora.dzien).pop() || w[0])[1] : w, stare = naDzis((NOCE[n] || {}).wejscie) || (/^(zima|swieta)$/.test(n) ? { rysuj: N.balwan } : null); if (Array.isArray(X.wejscie)) X.wejscia = X.wejscie;      // rzecz przy drzwiach może się zmieniać w trakcie pory: [[od którego dnia, rzecz], ...]
    const W = X.wejscie = naDzis(X.wejscie); if (W && W !== stare) X.wejscie = Object.assign({}, W, { rysuj: (g, x, y, s) => W.rysuj(g, x, y, s, () => { if (stare) stare.rysuj(g, x, y, Object.assign({}, stare.s)); }) });
    X.farba = noc ? h => { const t = ton(h); return t < 0 ? null : noc[t]; } : null;
    X.pogoda = L ? (g, U, S, ruch, snieg) => L.forEach(q => { if (q === 'snieg') { snieg(); return; } if (ruch && q.rusz) q.rusz(U); if (!(q.pada && N.spokoj.matches)) q.rysuj(g, U, S); }) : null; return X;      // przy ograniczonym ruchu nic nie pada
  }
  const X = zloz(teraz); if (N.pora.wszystkie) X.pory = Object.fromEntries(Object.keys(NOCE).map(n => [n, n === teraz ? X : zloz(n)])); return X;
};
