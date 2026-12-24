/* Wierzba: długa ściana z jednym drzewem. W złotej ramie pod lampką zawsze wisi najnowszy spacer, starsze niżej, od najnowszego do najstarszego. Klik bierze zdjęcie do ręki (strona.js), a na ścianie nic się nie zmienia.
   Ścianę, lampkę, podłogę i ławkę z kaczką rysuje ten plik: ten sam piksel, paleta, światło i raster co w salon.js. Ostre są tylko zdjęcia, daty i tabliczka, a ramy składa ramy.js.
   Bez tego pliku i w wersji ?zwykla zostaje zwykła lista zdjęć z datami. */
window.Wierzba = (function () {
  'use strict';
  const H = document.documentElement, sala = document.getElementById('wierzba'), zlota = sala && sala.querySelector('.zlota'); if (!zlota || H.classList.contains('zwykla')) return null;
  const $ = (s, k) => (k || sala).querySelector(s), spij = ms => new Promise(r => setTimeout(r, ms)), spokoj = matchMedia('(prefers-reduced-motion: reduce)'), karta = sala.querySelector('.przy-ramie'), STARSZE = [...sala.querySelectorAll('.spacery > li')];      // w roboczej razem z pustymi ramkami na brakujące miesiące
  const ulamek = v => v - Math.floor(v), hasz = (a, b) => ulamek(Math.sin(a * 127.1 + b * 311.7) * 43758.5453), miedzy = (a, v, b) => Math.max(a, Math.min(b, v)), gladko = (a, b, v) => { v = miedzy(0, (v - a) / (b - a), 1); return v * v * (3 - 2 * v); };

  // ------------------------------------------------------------ kolory salonu i światło: to samo przeliczenie co FRAG w salon.js, tylko na zwykłym płótnie
  const PALETA = '0c110e 161f19 21322a 2c4636 3d5e48 577a4e 7f9c58 b1bd78 170e09 28180f 3c2415 55321b 734624 935f31 b17d45 c99a60 dcb67e ecd2a2 f6e6c4 fdf6e2 4a180f 762814 a03d1b c65a28 e38140 f2aa62 a87a22 d9aa38 f7d65f 34342f 5f5b52'.split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)));
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), prosto = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, lin = h => [1, 3, 5].map(i => prosto(parseInt(h.slice(i, i + 2), 16)));
  const lab = c => { const [r, g, b] = c.map(prosto), l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; };
  const LUT = new Uint32Array(32768), TON = new Float32Array(2049), SZUM = new Float32Array(4096); let policzone = 0, KOL = null;      // TON: krzywa światła z salonu, od 0 do 4. SZUM: drobna nierówność, żeby raster nie układał się w pasy
  function przygotuj(ile) {                      // najbliższy kolor palety dla każdego odcienia; liczy się po kawałku w wolnej chwili, a przy wejściu tylko reszta
    if (!KOL) { KOL = PALETA.map(c => [lab(c), 255 << 24 | c[2] << 16 | c[1] << 8 | c[0]]); utkaj(); for (let i = 0; i <= 2048; i++) { const c = i / 512; TON[i] = Math.pow(miedzy(0, c * (1 + c * .12) / (1 + c * .62), 1), 1 / 2.2); } for (let i = 0; i < 4096; i++) SZUM[i] = (hasz(i & 63, i >> 6) - .5) * .022; }
    const P = KOL, koniec = Math.min(32, policzone + (ile || 32)); for (let r = policzone; r < koniec; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) { const q = lab([r, g, b].map(v => v * 255 / 31)); let bl = 9, kto = 0; for (const [p, k] of P) { const d = (q[0] - p[0]) ** 2 * 1.1 + ((q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2) * 2.2; if (d < bl) { bl = d; kto = k; } } LUT[r << 10 | g << 5 | b] = kto; } policzone = koniec; return policzone < 32;
  }

  // ------------------------------------------------------------ układ: złota rama na środku, niżej rzędy. Zdjęcia z tego samego miesiąca wiszą bliżej siebie, a rząd najchętniej kończy się razem z porą roku
  const plotno = document.createElement('canvas'), pedzel = plotno.getContext('2d', { willReadFrequently: true }); plotno.className = 'mur'; plotno.setAttribute('aria-hidden', 'true'); sala.prepend(plotno);
  const DANE = JSON.parse(document.getElementById('ramy-dane').textContent), GR = n => DANE[n].N[0]; let U = null, ostatni = '';
  const pora = m => { const [r, k] = m.split('-').map(Number); return k === 12 ? r + 1 + 'z' : r + 'zzwwwllljjj'[k - 1]; }, miesiac = l => l.dataset.id.slice(0, 7);
  function rzedy(szer, L, wsp, rozne, waski) {   // podział na rzędy: równo wypełnione, bez rozcinania miesięcy i bez samotnego zdjęcia na końcu
    const n = szer.length, koszt = [0], skad = [0], m = STARSZE.map(miesiac);
    for (let j = 1; j <= n; j++) { koszt[j] = 1e9; let w = 0; for (let i = j - 1; i >= 0; i--) {
      w += szer[i] + (i < j - 1 ? m[i] === m[i + 1] ? wsp : rozne : 0); if (w > L && i < j - 1) break; const luz = Math.max(0, 1 - w / L), ost = j === n;
      const k = koszt[i] + 100 * luz * luz * (ost ? .45 : 1) + (ost ? j - i === 1 && n > 2 ? 9 : 0 : m[j - 1] === m[j] ? waski ? 5 : 13 : pora(m[j - 1]) === pora(m[j]) ? 2.6 : 0); if (k < koszt[j]) { koszt[j] = k; skad[j] = i; }
    } }
    const R = []; for (let j = n; j > 0; j = skad[j]) R.unshift([skad[j], j]); return R;
  }
  const kartaH = () => karta ? karta.offsetHeight : 0, stan = () => [H.clientWidth, innerHeight, devicePixelRatio, kartaH()].join();
  function uloz() {
    const W = H.clientWidth, VH = innerHeight, dpr = devicePixelRatio || 1, waski = W < 861, sam = !STARSZE.length; if (!W || stan() === ostatni || waski && U && U.W === W && U.kh === kartaH() && Math.abs(U.VH - VH) < 220) return;      // na telefonie pasek adresu chowa się przy przewijaniu: ściana ma wtedy stać w miejscu
    const px = Math.max(1, Math.round(VH / Math.max(170, Math.min(300, VH / 3)) * dpr)) / dpr, naPx = v => Math.round(v / px) * px, naEkran = v => Math.round(v * dpr) / dpr, piks = v => Math.max(1, Math.round(v * dpr)) / dpr;
    const podloga = naPx(sam ? Math.max(46 * px, miedzy(112, VH * .165, 190)) : miedzy(112, VH * .205, 190)), marg = waski ? 16 : Math.max(76, W * .09), L = W - 2 * marg, glowa = 23 * px;      // glowa: tyle nad podłogę wystaje kaczka na ławce, więc tyle zostaje pod ramą
    // złota rama: cała na pierwszym ekranie. Gdy wisi sama, razem z ławką i kaczką, chyba że musiałaby przez to wyraźnie zmaleć
    let yz = naPx(waski && VH > 500 ? miedzy(88, VH * .14, 118) : Math.max(80, VH * .105)); const chce = Math.min(Math.max(VH * (sam ? .64 : .67), 340), 840, (W - (waski ? 40 : 200)) * 1.13, Math.max(VH - yz - 12, 280)), dost = VH - podloga - yz - glowa;
    const Hz0 = sam && dost > chce * .86 ? Math.min(chce, dost) : chce, t = piks(Hz0 / 236), hz = Math.round((Hz0 - 52 * t) / t) * t, wz = Math.round(hz * 6 / 7 / t) * t, ZW = wz + 52 * t, ZH = hz + 52 * t, zx = naEkran((W - ZW) / 2);
    // karteczka ze słowami: na ścianie obok ramy, a gdzie nie ma miejsca, pod nią
    const kx = zx + ZW + 14 * t + 24, wolne = W - kx - 30, obok = !waski && wolne > 200; if (karta) { karta.style.maxWidth = Math.min(obok ? wolne : W - 2 * marg, 19.4 * parseFloat(getComputedStyle(karta).fontSize)) + 'px'; karta.style.left = (obok ? kx : naEkran((W - karta.offsetWidth) / 2)) + 'px'; } const kh = kartaH(), pod = karta && !obok ? kh + 30 : 0;
    // starsze
    const cel = W >= 1250 ? STARSZE.length > (W >= 1900 ? 24 : 52) ? 6 : 5 : W >= 960 ? 4 : W >= 700 ? 3 : 2, ile = Math.min(cel, Math.max(3, STARSZE.length)), rozne = waski ? 16 : Math.round(W * .029), wsp = Math.round(rozne * (waski ? .65 : .42)), t2 = piks(waski ? 1.2 : 1.34);
    const sz0 = Math.min((L * (waski ? .97 : .95) - (ile - 1) * rozne) / ile / (waski ? 1.03 : 1), waski ? 210 : 300), passe = piks(miedzy(7, sz0 * .062, 17)), S = waski ? [1.03, .97, 1, .98] : [1, .94, 1.05, .97, 1.03, .92];
    const K = STARSZE.map((l, i) => { const r = $('.ramka', l).dataset.ramka, q = GR(r) * t2, mat = Math.max(3, passe - (r === 'czarna' ? 4 * t2 : 0)), w = Math.round(sz0 * S[(STARSZE.length - i) % S.length] / t2) * t2, f = naEkran(w - 2 * (q + mat)); return { l, r, w: f + 2 * (q + mat), h: naEkran(f * 7 / 6) + 2 * (q + mat) + Math.round(passe * .3), mat }; });
    const RZ = rzedy(K.map(k => k.w), L, wsp, rozne, waski), etyk = waski ? 25 : 27, odst = waski ? 34 : Math.round(miedzy(40, VH * .072, 62)); let y = yz + ZH + pod + (waski ? 58 : Math.round(miedzy(58, VH * .1, 92))), osie = [];
    RZ.forEach(([a, b]) => {
      const r = K.slice(a, b), wys = Math.max(...r.map(k => k.h)), szer = r.reduce((s, k, i) => s + k.w + (i ? miesiac(r[i - 1].l) === miesiac(k.l) ? wsp : rozne : 0), 0); let x = (W - szer) / 2;
      r.forEach((k, i) => { if (i) x += miesiac(r[i - 1].l) === miesiac(k.l) ? wsp : rozne; const s = k.l.style; s.left = naEkran(x) + 'px'; s.top = naEkran(y) + 'px'; s.width = k.w + 'px'; s.setProperty('--wys', wys + 'px'); s.setProperty('--gora', naEkran((wys - k.h) / 2) + 'px'); s.setProperty('--mat', k.mat + 'px'); s.setProperty('--dol', k.mat + Math.round(passe * .3) + 'px'); WYMIARY.set(k.l, [k.r, Math.round(k.w / t2), Math.round(k.h / t2), t2]); x += k.w; });
      osie.push([(y + wys / 2) / px, wys / px]); y += wys + etyk + odst;
    });
    const prog = naPx(Math.max(VH - podloga, sam ? yz + ZH + pod + glowa : y - odst + (waski ? 84 : 116))), razem = Math.abs(prog + podloga - VH) < 3 * px ? VH : prog + podloga;      // różnica paru pikseli nie robi przewijania
    if (sam) yz = naPx(Math.max(yz, Math.min((prog - pod - ZH) / 2 + (waski ? 6 : 14), prog - glowa - pod - ZH)));
    if (karta) karta.style.top = naEkran(obok ? yz + ZH - 26 * t - kh : yz + ZH + 30) + 'px';
    const s = sala.style; s.setProperty('--px', px + 'px'); s.setProperty('--ts', t2 + 'px'); s.height = razem + 'px';
    const zs = zlota.style; zs.left = zx + 'px'; zs.top = yz + 'px'; zs.setProperty('--t', t + 'px'); zs.setProperty('--w', wz + 'px'); zs.setProperty('--h', hz + 'px');
    const w = Math.ceil(W / px), h = Math.ceil(Math.max(razem, prog + podloga) / px); if (plotno.width !== w || plotno.height !== h) { plotno.width = w; plotno.height = h; } plotno.style.width = w * px + 'px'; plotno.style.height = h * px + 'px';
    ostatni = stan(); U = { W, VH, kh, px, w, h, waski, osie, prog: Math.round(prog / px), rama: [zx / px, yz / px, (zx + ZW) / px, (yz + ZH) / px], ekran: Math.ceil(VH / px), lampa: { x: Math.round(W / 2 / px), y: Math.round((yz - (waski ? 13 : 15)) / px), dl: Math.round(miedzy(34, ZW / px * .34, 58)) } };
    rysujLampke(); rysujKaczke(); namaluj(); STARSZE.forEach(l => { blisko.unobserve(l); blisko.observe(l); });
  }
  if (karta) new ResizeObserver(() => { if (U && kartaH()) uloz(); }).observe(karta);      // w roboczej karteczka rośnie razem z tym, co się w nią wpisuje. Wysokość zero znaczy tylko, że wyszło się z sali
  const WYMIARY = new Map(), blisko = new IntersectionObserver(W => W.forEach(w => { const m = WYMIARY.get(w.target); if (w.isIntersecting && m && window.Ramy) { blisko.unobserve(w.target); window.Ramy.naWymiar($('.ramka', w.target), ...m); } }), { rootMargin: '70% 0px' });      // ramka powstaje, zanim się do niej dojedzie, a nie wszystkie naraz przy wejściu

  // ------------------------------------------------------------ mur, podłoga i światło
  let zar = 1, mrok = 1, gestosc = 1, planowane = 0;      // zar: ile świeci lampka nad obrazem; mrok: ile światła jest w sali bez niej; gestosc: ile kratek rastra już widać przy wejściu
  const CIEMNO = () => H.classList.contains('zgaszone');
  function namaluj() { if (planowane) return; planowane = requestAnimationFrame(() => { planowane = 0; if (U) malujOdSrodka(); }); }
  async function malujOdSrodka() {               // najpierw to, co widać, a reszta ściany kawałkami
    przygotuj(); const co = U, moj = ++malowanie, g = Math.max(0, Math.floor(scrollY / U.px) - 4), d = Math.min(U.h, g + U.ekran + 8); maluj(g, d);
    for (let a = g, b = d; a > 0 || b < co.h;) { await spij(12); if (moj !== malowanie || co !== U) return; if (b < co.h) { maluj(b, b + 90); b += 90; } else { a -= 90; maluj(a, a + 90); } }
  }
  let malowanie = 0;
  // tapeta: zwisające gałązki wierzby. W cieniu ledwo je widać, a pod lampką listki łapią światło, jakby były drukowane złotem
  const TW = 60, TH = 96, ILE = [0, .4, .5, 1]; let TAPETA = null;      // 0 tło, 1 gałązka, 2 i 3 ciemna i jasna połowa listka
  function utkaj() {
    TAPETA = new Uint8Array(TW * TH); const pkt = (x, y, k) => { TAPETA[(y + TH * 2) % TH * TW + (Math.round(x) + TW * 2) % TW] = k; };
    [[9, 0, 3.6, 1], [29, .37, 4.2, -1], [50, .71, 3.4, 1]].forEach(([x0, f, a, s0], nr) => {
      const X = y => x0 + a * Math.sin((y / TH + f) * 2 * Math.PI); for (let y = 0; y < TH; y++) pkt(X(y), y, 1);
      for (let i = 0; i < 14; i++) { const y = Math.round((i + nr * .4) * TH / 14), s = (i % 2 ? 1 : -1) * s0, dl = 13 + Math.floor(hasz(i, nr) * 4), k = 5.6 + hasz(nr, i) * 2.4; for (let j = 0; j < dl; j++) { const u = (j + .5) / dl, x = X(y) + s * k * Math.pow(u, .72), g = 1.75 * Math.sin(Math.PI * Math.pow(u, .8)); for (let q = Math.round(x - g); q <= Math.round(x + g); q++) pkt(q, y + j, q < x ? 3 : 2); } }      // listek odchodzi w bok i zaraz zwisa
    });
  }
  const MUR = lin('#2f5140'), LISTWA = lin('#5a3a20'), JASNA = lin('#8a5a30'), CIEN = lin('#1c1009'), D1 = [122, 74, 38].map(prosto), D2 = [172, 112, 62].map(prosto), SZPARA = [70, 40, 20].map(prosto);
  function maluj(od, do_) {
    noc = CIEMNO(); const { w, prog, lampa, osie, ekran, rama } = U; od = Math.max(0, od); do_ = Math.min(U.h, do_); if (do_ <= od) return; const im = pedzel.createImageData(w, do_ - od), O = new Uint32Array(im.data.buffer), L = CIEMNO() ? 0 : zar, TLO = CIEMNO() ? .3 : mrok;
    const bok = new Float32Array(w), rzad = new Float32Array(w); for (let x = 0; x < w; x++) { const u = Math.abs((x + .5) / w * 2 - 1); bok[x] = 1 - .46 * u * u; rzad[x] = Math.exp(-Math.pow(u / .82, 4)); }
    const hor = prog - ekran * .55, zasieg = lampa.y + ekran * 1.25, ZAS = 1 / Math.pow((rama[2] - rama[0]) * .29, 2), latX = lampion().x, srodek = TW * 40 - (w >> 1), law = lawka();      // hor: oko gościa jest pół ekranu nad podłogą
    for (let y = od, i = 0; y < do_; y++) {
      let pas = 0; for (const o of osie) { const d = (y - o[0] + o[1] * .16) / (o[1] * .8); if (d > -2.4 && d < 2.4) pas += Math.exp(-d * d); }
      const dy = y - lampa.y, moc = 16 * (1 - gladko(zasieg * .5, zasieg, y)), nisko = y > prog - 150;
      const dol = gladko(prog - 60, prog, y), listwa = y < 13 ? y : -1, cok = y >= prog - 9 && y < prog;
      for (let x = 0; x < w; x++, i++) {
        if (gestosc < 1 && B4[(y & 3) << 2 | x & 3] >= gestosc) continue;
        let r, g, b, lr, lg, lb;
        if (y < prog) {
          const A = (.7 - .14 * dol) * bok[x] * TLO, R = .55 * pas * rzad[x] * TLO; let tap = .16 + R;      // ile widać tapety: w cieniu ledwo, pod lampką wyraźnie
          lr = A * .95 + R; lg = A + R * .86; lb = A * 1.02 + R * .6;
          if (L && y < zasieg) {                 // lampka świeci w dół i na boki: najmocniej tuż pod kloszem, dalej coraz słabiej. Na zielonym ciepłe światło musi być prawie pomarańczowe
            const dx = Math.max(0, Math.abs(x + .5 - lampa.x) - lampa.dl * .4), q = dx * dx + dy * dy, I = L * (moc * gladko(-.06, .42, dy / Math.sqrt(q + 1)) / (1 + q * ZAS) + .5 * Math.exp(-q / 160));
            lr += I * 1.4; lg += I * .72; lb += I * .22; tap = Math.min(1.8, tap + .42 * I);
          }
          if (nisko) { const D = lampionWokol(x, y, latX); lr += D; lg += D * .7; lb += D * .3; tap += D * .4; }
          let k = MUR, j = 1, lisc = 0;
          if (listwa >= 0) { if (y < 4) { k = CIEN; j = .9; } else if (y < 11) { k = y === 4 || y === 5 ? JASNA : LISTWA; j = y === 10 ? .5 : 1.15; } else j = .55; }      // listwa, na której wisi obraz, i jej cień
          else if (cok) { k = y === prog - 9 ? JASNA : LISTWA; j = y === prog - 1 ? .45 : y === prog - 3 ? .7 : 1; } else if (y === prog - 10) j = .7;
          else if (y < prog - 10) lisc = ILE[TAPETA[y % TH * TW + (x + srodek) % TW]] * tap;
          const zl = lisc > 1 ? lisc - 1 : 0; r = k[0] * j * (1 + lisc * 2.1 + zl * 6); g = k[1] * j * (1 + lisc * 1.25 + zl * 1.6); b = k[2] * j * (1 + lisc * .55 - zl);      // najbliżej lampki listki są już złote
        } else {                                 // jodełka w perspektywie, ta sama co w salonie
          const q = (y + .5 - hor) / (prog - hor), X = (x + .5 - w / 2) / q / 52 + 40, V = (1 - 1 / q) * 5.2, u = X * 3.4, c = Math.floor(u), f = u - c, t = V * 7.4 + (c % 2 ? f : 1 - f) * 1.15, n = Math.floor(t), e = t - n, H1 = hasz(n + 1, c + 3) * .75 + hasz(Math.floor(X * 30), Math.floor(V * 12)) * .12;
          const sz = e < .1 || f < .05 || f > .96; r = sz ? SZPARA[0] : D1[0] + (D2[0] - D1[0]) * H1; g = sz ? SZPARA[1] : D1[1] + (D2[1] - D1[1]) * H1; b = sz ? SZPARA[2] : D1[2] + (D2[2] - D1[2]) * H1;
          const A = .5 * bok[x] * (1 - .3 * (y - prog) / (U.h - prog)) * TLO * (y < prog + 2 ? .5 : 1), D = lampionWokol(x, y, latX) * 1.5; lr = A * 1.05 + D; lg = A * .92 + D * .72; lb = A * .8 + D * .34; const c0 = y > law.y + 20 ? cienLawki(x, y, law) : 1; lr *= c0; lg *= c0; lb *= c0;
        }
        const e = (B4[(y & 3) << 2 | x & 3] - .5) * .115 + SZUM[(y & 63) << 6 | x & 63], R5 = miedzy(0, TON[Math.min(2048, r * lr * 512) | 0] + e, 1), G5 = miedzy(0, TON[Math.min(2048, g * lg * 512) | 0] + e, 1), B5 = miedzy(0, TON[Math.min(2048, b * lb * 512) | 0] + e, 1);
        O[i] = LUT[(R5 * 31 + .5 | 0) << 10 | (G5 * 31 + .5 | 0) << 5 | (B5 * 31 + .5 | 0)];
      }
    }
    pedzel.putImageData(im, 0, od); if (gestosc < 1) return;
    if (od < 14) { const c = Math.round(rama[0] + (rama[2] - rama[0]) * (U.waski ? .24 : .17)), e = Math.round(rama[0] + rama[2]) - c, [k1, k2, k3] = noc || mrok < 1 ? ['#55321b', '#734624', '#734624'] : ['#a87a22', '#d9aa38', '#f7d65f']; [c, e].forEach(x => { for (let y = 9; y < rama[1] + 4; y++) { p('#28180f', x + 1, y); p(y % 3 ? k1 : k2, x, y); } p(k2, x - 1, 7, 3, 3); p(k3, x - 1, 7, 2, 1); }); }      // obraz wisi na dwóch sznurkach
    if (do_ > prog - 24) { liscie(); rysujLampion(); rysujLawke(); }
  }
  const p = (k, x, y, w, h) => { pedzel.fillStyle = k; pedzel.fillRect(x, y, w === undefined ? 1 : w, h === undefined ? 1 : h); };

  // ------------------------------------------------------------ na dole: ławka obita sztruksem z kanapy, papierowy lampion i kaczka, która ogląda obrazy
  let noc = false; const lawka = () => { const s = Math.round(miedzy(U.waski ? 78 : 84, U.w * .24, 132)); return { x: Math.round(U.w / 2) + (U.waski ? 8 : 0), y: U.prog + (U.waski ? 4 : 7), w: s }; };
  const lampion = () => { const l = lawka(); return { x: l.x - Math.round(l.w / 2) - (U.waski ? 13 : 26), y: U.prog + (U.waski ? 16 : 20) }; };
  const lampionWokol = (x, y, lx) => { const c = noc ? 2.4 : 1, dy = y - U.prog + 2, dx = x - lx, d = (dx * dx / 2600 + dy * dy / (dy < 0 ? 1500 : 700)) / c; return d > 6 ? 0 : (c > 1 ? 1.7 : 1.35) * Math.exp(-d); };      // gdy lampka nad obrazem gaśnie, zostaje tylko on
  const cienLawki = (x, y, l) => { const a = (x - l.x) / (l.w * .56), b = (y - l.y - 33) / 5, d = a * a + b * b; return d < 1 ? .38 : d < 1.35 ? .66 : 1; };
  function liscie() {                            // parę wierzbowych liści przy ławce, w kolorze pory roku z najnowszego zdjęcia. Zimą nie ma żadnego
    const m = +$('time', zlota).dateTime.slice(5, 7), l = lawka(), ZOLTY = ['#f7d65f', '#d9aa38', '#a87a22'], ZIELONY = ['#b1bd78', '#7f9c58', '#577a4e'], K = m > 8 && m < 12 ? [ZOLTY, ZIELONY, ZOLTY] : m > 3 && m < 9 ? [ZIELONY, ZIELONY] : [];
    K.forEach(([jasny, sredni, ciemny], nr) => {
      const [a, dx, y0, z, luk] = [[.5, 10, 25, .3, -.02], [.5, 25, 35, -.34, .014], [-.62, 0, 37, -.2, -.012]][nr], x0 = Math.min(U.w - 21, l.x + Math.round(l.w * a) + dx), y1 = U.prog + y0; if (U.waski && !nr || x0 < 2 || y1 > U.h - 4) return;
      for (let j = 0; j < 19; j++) { const f = y1 + Math.round((j - 9) * z + (j - 9) * (j - 9) * luk), g = j > 5 && j < 15; p('#170e09', x0 + j + 1, f + (g ? 2 : 1)); p(j < 3 ? '#734624' : jasny, x0 + j, f); if (g) { p(jasny, x0 + j, f - 1); p(sredni, x0 + j, f); p(ciemny, x0 + j, f + 1); } }      // wąski liść z ogonkiem: jaśniejszy brzeg, nerw i cień
    });
  }
  const R4 = (x, y, v) => B4[(y & 3) << 2 | x & 3] < v;
  function rysujLawke() {
    const { x, y, w } = lawka(), ZEB = ['#762814', '#a03d1b', '#c65a28', '#e38140', '#f2aa62'], d = 10, f = 8;
    [-1, 1].forEach(s => { p('#170e09', x + s * (w / 2 - 15) - 1, y + d, 3, 21); });      // dalsze nogi
    for (let j = 0; j < d; j++) { const a = Math.round(w / 2 - 5 + j * .5); for (let i = -a; i < a; i++) { const zb = ulamek((i / a) * (w / 8) + 100), sw = 2.15 + (j < 1 ? .9 : 0) - Math.abs(i / a + .4) * 1.1 - (zb < .36 ? 1.1 : 0) + (R4(x + i, y + j, .5) ? .35 : 0); p(ZEB[miedzy(0, Math.floor(sw), 4)], x + i, y + j); } }
    for (let j = 0; j < f; j++) { const a = Math.round(w / 2) - (j === f - 1 ? 1 : 0); for (let i = -a; i < a; i++) { const zb = ulamek((i / a) * (w / 8) + 100), sw = (j < 1 ? 2.2 : 1.45) - Math.abs(i / a + .4) * .7 - (zb < .36 ? 1 : 0) - j * .05 + (R4(x + i, y + d + j, .5) ? .3 : 0); p(j === f - 1 ? '#4a180f' : ZEB[miedzy(0, Math.floor(sw), 3)], x + i, y + d + j); } }
    p('#734624', x - w / 2 + 3, y + d + f, w - 6, 1); p('#55321b', x - w / 2 + 3, y + d + f + 1, w - 6, 1); p('#28180f', x - w / 2 + 3, y + d + f + 2, w - 6, 1);
    [-1, 1].forEach(s => { const a = x + s * (w / 2 - 8); for (let j = 0; j < 14; j++) { const q = j > 9 ? 1 : 0; p('#935f31', a - 2 + q, y + d + f + 3 + j); p('#734624', a - 1, y + d + f + 3 + j, 2 - q); p('#28180f', a + 1, y + d + f + 3 + j); } });
  }
  function rysujLampion() {
    const { x, y } = lampion(), sk = U.waski ? .8 : 1, P = [.062, .104, .132, .146, .143, .124, .094, .056], wys = Math.round(30 * sk), r = v => { const q = v * 7, i = Math.min(6, Math.floor(q)); return (P[i] + (P[i + 1] - P[i]) * (q - i) + .012 * Math.sin((q - i) * Math.PI)) * 92 * sk; };
    for (let j = 0; j < wys; j++) { const v = 1 - (j + .5) / wys, a = Math.round(r(v)); for (let i = -a; i < a; i++) { const s = Math.sqrt(Math.max(0, 1 - (i + .5) * (i + .5) / (a * a + .1))), cz = ulamek(v * 7), k = s * 4.4 - (cz < .3 ? 1.7 : cz > .72 ? .7 : 0) - Math.abs(v - .45) * 2 + (B4[(y - wys + j & 3) << 2 | x + i & 3] - .5) * .8; p(['#a03d1b', '#c65a28', '#e38140', '#f2aa62', '#ecd2a2', '#fdf6e2'][miedzy(0, Math.round(k + .5), 5)], x + i, y - wys + j); } }
    p('#28180f', x - Math.round(6 * sk), y - wys - 1, Math.round(12 * sk), 2); p('#28180f', x - Math.round(6 * sk), y, Math.round(12 * sk), 2); const u = Math.round(4 * sk); p('#28180f', x - u, y - wys - 6, 1, 5); p('#28180f', x + u - 1, y - wys - 6, 1, 5); p('#28180f', x - u, y - wys - 7, u * 2);
  }

  // ------------------------------------------------------------ lampka nad obrazem: osobne płótno, bo stoi przed ramą
  const lampka = document.createElement('canvas'); lampka.className = 'lampka'; lampka.setAttribute('aria-hidden', 'true'); sala.append(lampka);
  function rysujLampke() {
    if (!U) return; const { px, lampa: { x, y, dl } } = U, w = dl + 4, wys = 21, g = lampka.getContext('2d'), k = (c, a, b, s, h) => { g.fillStyle = c; g.fillRect(a, b, s === undefined ? 1 : s, h || 1); }, m = w / 2, L = CIEMNO() ? 0 : zar;
    lampka.width = w; lampka.height = wys; lampka.style.cssText = 'left:' + (x - m) * px + 'px;top:' + (y - 16) * px + 'px;width:' + w * px + 'px;height:' + wys * px + 'px';
    k('#170e09', m - 6, 0, 12, 5); k('#a87a22', m - 5, 1, 10, 3); k('#d9aa38', m - 5, 1, 10, 1); k('#5c3b12', m - 4, 2); k('#5c3b12', m + 3, 2);      // blaszka na ścianie i ramię
    k('#170e09', m - 2, 5, 4, 5); k('#d9aa38', m - 1, 5, 1, 5); k('#a87a22', m, 5, 1, 5);
    const PAS = [['#f7d65f', 4], ['#f7d65f', 2], ['#d9aa38', 1], ['#d9aa38', 1], ['#a87a22', 1], ['#a87a22', 1], ['#734624', 1]], JASNIEJ = { '#734624': '#a87a22', '#a87a22': '#d9aa38', '#d9aa38': '#f7d65f', '#f7d65f': '#fdf6e2' }, CIEMNIEJ = { '#f7d65f': '#d9aa38', '#d9aa38': '#a87a22', '#a87a22': '#734624', '#734624': '#55321b' };
    k('#170e09', 5, 9, w - 10); PAS.forEach(([c, o], j) => { k('#170e09', o - 1 + (j ? 0 : 1), 10 + j, w - 2 * o + 2 - (j ? 0 : 2)); for (let i = o; i < w - o; i++) { const u = (i + .5) / w, b = j === 1 && (u > .14 && u < .4 || u > .46 && u < .5) || j === 2 && u > .18 && u < .3 || j === 4 && u > .1 && u < .78 && R4(i, j, .4), c2 = b ? JASNIEJ[c] : u > .9 || u < .05 || u > .78 && R4(i, j, .5) ? CIEMNIEJ[c] : c; k(c2, i, 10 + j); } });
    k('#28180f', 1, 17, w - 2); if (L > .1) { k(L > .6 ? '#fdf6e2' : '#f7d65f', 3, 17, w - 6); for (let i = 4; i < w - 4; i++) if ((i & 1) === 0) k('rgb(247 214 95 / ' + (.75 * L).toFixed(2) + ')', i, 18); }
  }

  // ------------------------------------------------------------ kaczka na ławce: te same bryły co kaczki w salonie, tylko policzone tutaj. Patrzy na obraz, a głową wodzi za myszką
  const ptak = document.createElement('canvas'); ptak.className = 'ptak'; ptak.setAttribute('aria-hidden', 'true'); sala.append(ptak);
  const KACZKA = [[.03, [0, .024, -.004], [1, .82, 1.25], 'z', 0], [.013, [0, .036, -.041], [.72, .8, 1], 'z', 0], [.019, [.021, .027, -.008], [.42, .55, .95], 'c', 0], [.019, [-.021, .027, -.008], [.42, .55, .95], 'c', 0], [.0205, [0, .059, .013], [1, 1, 1], 'j', 1], [.0112, [0, .0555, .034], [1.08, .52, 1], 'p', 1], [.0036, [.0118, .0645, .0255], [1, 1, 1], 'o', 1], [.0036, [-.0118, .0645, .0255], [1, 1, 1], 'o', 1]];
  const BARWY = { z: ['#734624', '#a87a22', '#d9aa38', '#f7d65f', '#f7d65f'], c: ['#734624', '#a87a22', '#a87a22', '#d9aa38', '#f7d65f'], j: ['#734624', '#a87a22', '#d9aa38', '#f7d65f', '#fdf6e2'], p: ['#762814', '#a03d1b', '#c65a28', '#e38140', '#f2aa62'], o: ['#170e09', '#170e09', '#170e09', '#170e09', '#170e09'] };
  let poza = { t: 3.95, g: 0, w: -.42 }, narysowana = '';      // t: dokąd zwrócona cała kaczka, g: skręt głowy, w: głowa w górę
  function rysujKaczke() {
    if (!U) return; const l = lawka(), W = 38, sk = U.waski ? 300 : 345, k = [poza.t, poza.g, poza.w, U.px, l.x, l.y].join(); ptak.style.cssText = 'left:' + (l.x + Math.round(l.w * .2) - W / 2) * U.px + 'px;top:' + (l.y + 6 - W + 4) * U.px + 'px;width:' + W * U.px + 'px;height:' + W * U.px + 'px'; if (k === narysowana) return; narysowana = k; ptak.width = ptak.height = W;
    const ob = (y, x) => { const a = Math.cos(y), b = Math.sin(y), c = Math.cos(x), d = Math.sin(x); return [[a, b * d, b * c], [0, c, -d], [-b, a * d, a * c]]; }, raz = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), pkt = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
    const KAM = ob(0, .2), CALA = raz(KAM, ob(poza.t, 0)), GLOWA = raz(CALA, ob(poza.g, poza.w)), SZYJA = [0, .05, .006], B = KACZKA.map(([r, s, q, kol, gl]) => { const M = gl ? GLOWA : CALA, s0 = gl ? pkt(CALA, SZYJA) : [0, 0, 0], c = pkt(M, gl ? s.map((v, i) => v - SZYJA[i]) : s).map((v, i) => v + s0[i]); return { c, kol, T: [0, 1, 2].map(i => [0, 1, 2].map(j => M[j][i] / (r * q[i]))) }; });      // T: z ekranu do kuli o promieniu 1
    const g = ptak.getContext('2d'), SW = [-.62, .68, .4], cala = (x, y) => { let naj = -9, kto = null, n = null; for (const b of B) { const o = pkt(b.T, [x - b.c[0], y - b.c[1], -b.c[2]]), d = [b.T[0][2], b.T[1][2], b.T[2][2]], a = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], h = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], q = h * h - a * (o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - 1); if (q < 0) continue; const z = (-h + Math.sqrt(q)) / a; if (z > naj) { naj = z; kto = b; const s = [0, 1, 2].map(i => o[i] + z * d[i]); n = [0, 1, 2].map(j => b.T[0][j] * s[0] + b.T[1][j] * s[1] + b.T[2][j] * s[2]); } } return kto && [kto.kol, n]; };
    const T = []; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const q = cala((i + .5 - W / 2) / sk, (W - 4 - j - .5) / sk); T.push(q); }
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const q = T[j * W + i]; if (q) { const n = q[1], dl = Math.hypot(...n), s = (n[0] * SW[0] + n[1] * SW[1] + n[2] * SW[2]) / dl, v = 1.35 + Math.max(0, s) * 2.5 + Math.max(0, n[1] / dl) * .35 - Math.max(0, -n[1] / dl) * 1.2; g.fillStyle = BARWY[q[0]][miedzy(0, Math.floor(v + (B4[(j & 3) << 2 | i & 3] - .5) * .9), 4)]; g.fillRect(i, j, 1, 1); } else if (T[j * W + i - 1] && i || T[j * W + i + 1] && i < W - 1 || j && T[(j - 1) * W + i] || j < W - 1 && T[(j + 1) * W + i]) { g.fillStyle = '#170e09'; g.fillRect(i, j, 1, 1); } }
    g.fillStyle = 'rgb(40 12 6 / .7)'; g.globalCompositeOperation = 'destination-over'; for (let i = 6; i < W - 4; i++) for (let j = W - 5; j < W - 1; j++) if ((i + j & 1) && Math.pow((i - W / 2 - 1) / 13, 2) + Math.pow((j - W + 4.5) / 2.4, 2) < 1) g.fillRect(i, j, 1, 1); g.globalCompositeOperation = 'source-over';
  }
  function patrz(x, y) {                         // skąd patrzy: w skokach, jak kaczka na kartce
    if (!U || zajeta) return; const r = ptak.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const dx = x - r.left - r.width / 2, dy = r.top + r.height * .35 - y, lewo = dx < r.width * .1;
    const kr = (v, k) => Math.round(v / k) * k; poza = { t: lewo ? 3.95 : 2.34, g: kr(miedzy(-.5, (lewo ? -1 : 1) * (Math.min(Math.abs(dx), 700) / 700 - .45) * .9, .5), .25), w: -kr(miedzy(-.1, Math.atan2(dy, Math.abs(dx) + 160), .75), .2) }; rysujKaczke();
  }
  let zajeta = false; sala.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !spokoj.matches) patrz(e.clientX, e.clientY); });
  sala.addEventListener('focusin', e => { if (spokoj.matches || !e.target.matches(':focus-visible')) return; const r = e.target.getBoundingClientRect(); patrz(r.left + r.width / 2, r.top + r.height / 2); });
  ptak.addEventListener('click', async () => { if (zajeta) return; zajeta = true; const s = poza; for (const t of spokoj.matches ? [.5] : [s.t < 3 ? 1.5 : 4.9, .5]) { poza = { t, g: 0, w: -.05 }; rysujKaczke(); await spij(80); } await spij(1100); if (!spokoj.matches) { poza = { t: s.t < 3 ? 1.5 : 4.9, g: 0, w: -.2 }; rysujKaczke(); await spij(80); } poza = s; zajeta = false; rysujKaczke(); });      // zagadnięta, zerka na gościa i wraca do oglądania

  // ------------------------------------------------------------ wejście: z obrazu na kanapie wychodzi się w ciemną salę, a lampka nad ramą zapala się z mignięciem
  let zeton = 0, wSali = false;
  async function wejdz() {
    zar = 1; const moj = ++zeton; if (spokoj.matches || !U) return; const dol = Math.min(U.h, Math.ceil((scrollY + innerHeight) / U.px)), gora = Math.floor(scrollY / U.px); cancelAnimationFrame(planowane); planowane = 0; malowanie++; przygotuj(); zar = 0; mrok = .5; sala.classList.add('wchodzi', 'ciemna'); rysujLampke(); pedzel.clearRect(0, 0, U.w, U.h);
    for (const v of [.3, .62, 1]) { gestosc = v; maluj(gora, dol); if (v === 1) sala.classList.remove('wchodzi'); await spij(55); if (moj !== zeton) break; } gestosc = 1; if (moj === zeton) await spij(150);
    const swiec = v => { zar = v; mrok = v < .5 ? .5 : 1; sala.classList.toggle('ciemna', v < .5); rysujLampke(); maluj(gora, dol); }; if (moj === zeton && !CIEMNO()) for (const [v, ms] of [[.8, 60], [.1, 110], [.6, 60]]) { swiec(v); await spij(ms); if (moj !== zeton) break; }
    zar = mrok = 1; sala.classList.remove('wchodzi', 'ciemna'); rysujLampke(); malujOdSrodka();
  }
  new MutationObserver(() => { const t = sala.classList.contains('tu'); if (t === wSali) return; wSali = t; if (t) wejdz(); else zeton++; }).observe(sala, { attributes: true, attributeFilter: ['class'] });
  let bylo = CIEMNO(); new MutationObserver(() => { if (CIEMNO() === bylo) return; bylo = CIEMNO(); if (wSali) { namaluj(); rysujLampke(); } }).observe(H, { attributes: true, attributeFilter: ['class'] });
  const wWolnej = window.requestIdleCallback || (f => setTimeout(f, 300)), policz = () => { if (H.classList.contains('laduje')) setTimeout(policz, 1500); else if (przygotuj(2)) wWolnej(policz); }; setTimeout(policz, 4000);
  return { uloz };
})();
