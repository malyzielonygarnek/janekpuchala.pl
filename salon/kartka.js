/* Kartka: wejście i spis strony. Rozkładanie, dopasowanie do całych pikseli i tekturowa kaczka, która wodzi dziobem za myszką, a na „teksty” zakłada okulary.
   Stan bierze z klas na <html>, które ustawia strona.js: z-gazetka = rozłożona, rozglada = złożona stoi w rogu, inaczej jej nie ma.
   Bez tego pliku kartka i tak się pokaże, tylko bez kaczki. */
(function () {
  'use strict';
  const H = document.documentElement, gaz = document.getElementById('gazetka'), mala = document.getElementById('mala'); if (!gaz || !mala || H.classList.contains('zwykla')) return;
  const BAZA = new URL('.', document.currentScript.src).href, kartka = gaz.querySelector('.u-kartka'), nav = gaz.querySelector('.u-spis'), spokoj = matchMedia('(prefers-reduced-motion: reduce)'), tel = matchMedia('(max-width: 860px) and (orientation: portrait)'), pion = matchMedia('(max-aspect-ratio: 1/1)'), spij = ms => new Promise(r => setTimeout(r, ms));
  const PI = Math.PI, NOGI = { n1: [-66, 213], n2: [36, 220] }, K = {"cialo": "M480.4 1.0L481.7 -10.0L475.2 -17.5L466.1 -23.3L432.4 -26.6L405.6 -32.0L387.4 -38.0L365.8 -49.5L344.8 -67.8L315.0 -108.0L311.0 -62.0L303.7 -81.8L293.4 -96.4L276.5 -112.9L260.3 -121.6L240.4 -125.8L222.8 -124.9L202.0 -119.2L183.4 -107.7L176.0 -113.4L164.0 -134.0L166.0 -112.0L134.0 -150.0L116.3 -181.2L95.5 -199.8L74.4 -212.3L46.6 -223.3L18.7 -231.3L-10.0 -236.0L-61.7 -233.8L-90.0 -228.0L-117.9 -218.8L-168.4 -193.1L-202.9 -161.0L-214.0 -154.0L-220.7 -157.4L-230.0 -184.0L-253.3 -209.5L-275.2 -215.6L-298.0 -212.0L-308.7 -202.9L-317.0 -189.9L-320.1 -177.7L-317.5 -167.5L-310.4 -155.6L-302.4 -149.5L-294.4 -151.0L-278.0 -160.0L-282.2 -143.6L-282.0 -134.0L-275.8 -126.9L-262.0 -118.0L-314.0 -124.0L-368.0 -118.0L-332.0 -84.0L-384.0 -64.0L-340.0 -34.0L-374.0 -4.0L-314.0 14.0L-233.9 132.5L-188.4 179.6L-156.0 204.0L-114.4 225.5L-70.0 240.0L-30.8 246.1L15.5 246.5L61.1 239.7L104.4 226.3L141.5 207.1L168.4 186.9L185.6 169.2L229.8 90.0L240.3 83.5L273.3 75.3L296.0 58.1L306.5 43.7L314.0 18.0L448.3 8.4Z", "zuchwa": "M280.0 14.0L385.0 12.0L469.3 5.0L451.5 17.1L413.0 28.7L383.9 41.6L364.7 52.7L343.6 72.1L315.0 108.0L307.0 54.0L277.8 48.8L268.4 42.4L262.6 33.9L262.0 30.0L264.1 26.2Z", "noga": "M-12.0 -12.0L-6.7 -16.5L0.9 -18.0L8.6 -15.5L12.7 -10.4L8.1 49.0L9.0 58.0L11.4 62.6L30.0 68.0L80.0 94.0L64.4 95.6L56.0 98.0L51.6 103.2L48.0 113.0L34.5 104.6L26.0 102.0L18.5 105.4L8.0 115.0L-15.0 93.7L-17.5 89.3L-17.9 84.8L-11.3 71.3L-9.9 60.9L-13.4 -5.1Z", "piasta": "M191.1 0.0L189.8 25.0L186.1 49.9L177.6 73.5L165.5 95.6L152.2 116.8L135.7 135.7L116.4 151.7L96.3 166.7L73.1 176.6L49.6 185.2L25.1 190.4L0.0 191.8L-25.1 190.5L-49.8 186.0L-73.9 178.3L-95.8 165.9L-117.1 152.6L-136.1 136.1L-152.0 116.6L-165.3 95.5L-178.3 73.9L-185.0 49.6L-190.0 25.0L-192.9 0.0L-190.5 -25.1L-185.4 -49.7L-177.9 -73.7L-165.4 -95.5L-152.7 -117.2L-135.6 -135.6L-116.3 -151.6L-96.2 -166.6L-73.8 -178.3L-49.5 -184.8L-25.1 -190.6L-0.0 -191.6L25.1 -190.9L49.8 -185.9L73.2 -176.8L96.4 -166.9L117.1 -152.6L136.0 -136.0L152.9 -117.3L166.1 -95.9L177.9 -73.7L186.3 -49.9L189.5 -24.9Z", "dziob": "M480.4 1.0L481.7 -10.0L475.2 -17.5L466.1 -23.3L432.4 -26.6L405.6 -32.0L387.4 -38.0L365.8 -49.5L344.8 -67.8L315.0 -108.0L314.0 18.0L448.3 8.4Z", "okna": {"cialo": [-390, -246, 486, 252], "zuchwa": [252, -6, 486, 120], "noga": [-30, -30, 90, 126]}};

  /* kolejność dla klawiatury i czytnika: na komputerze lewa strona, potem prawa; na telefonie rzędami */
  const linki = [...nav.querySelectorAll('a')], KOLEJ = { d: 'portret lawa regal fotel kanapa okno ramy biurko cv stolek drzwi', m: 'portret lawa okno fotel kanapa biurko ramy cv regal stolek drzwi' }; if (kartka.classList.contains('u-malo')) KOLEJ.d = KOLEJ.m = 'portret regal okno cv drzwi kanapa';      // spis czyta się z góry na dół
  const ulozenie = () => { const f = document.activeElement; KOLEJ[tel.matches ? 'm' : 'd'].split(' ').forEach(k => { const a = nav.querySelector('.u-' + k); if (a) nav.append(a); }); if (nav.contains(f)) f.focus({ preventScroll: true }); };
  if (tel.matches || kartka.classList.contains('u-malo')) ulozenie(); tel.addEventListener('change', ulozenie);

  /* jeden piksel rysunku = całkowita liczba pikseli ekranu, jeśli kartka zmieni się przez to najwyżej trochę i nadal się zmieści */
  function dopasuj() {
    const W = innerWidth, H = innerHeight, niski = !tel.matches && H <= 520, j = tel.matches ? Math.min(W / 390, H / 770) : niski ? Math.min(W / 1160, H / 760, (W - 264) / 900) : Math.min(W / 1440, H / 900), p = j * (tel.matches ? 1 : 2) * devicePixelRatio, wys = tel.matches ? 730 : niski ? 760 : 770;      // niski: telefon trzymany poziomo. Kartka zajmuje wtedy prawie całą wysokość ekranu, bo inaczej spis miał litery po 12 pikseli, ale zostawia miejsce na przyciski w lewym rogu
    const r = [Math.round(p), Math.floor(p), Math.ceil(p)].map(x => x / p).find(r => r > (niski ? .97 : .8) && r < 1.22 && wys * j * r < H && (tel.matches ? 376 : 1030) * j * r < W);
    const o = j * (r || 1) * 1.3334 * devicePixelRatio, drobne = tel.matches ? !r : o < 1 && Math.abs(Math.round(o) - o) > o * .2; gaz.style.setProperty('--dpr', devicePixelRatio * (drobne ? 16 : 1)); [gaz, mala].forEach(e => r || niski ? e.style.setProperty('--uj', j * (r || 1) + 'px') : e.style.removeProperty('--uj'));      // złożona też: kaczka ma na niej tę samą wielkość
    if (!tel.matches && o >= 1 && Math.round(o) > o * 1.08) kartka.style.setProperty('--skala', Math.floor(o) / o * 1.3334); else kartka.style.removeProperty('--skala');      // obrazki w spisie rosną całymi pikselami: gdy wyszłyby za duże i wchodziły na siebie i na słowa (niskie okno, MacBook z ekranem Retina), zostają mniejsze. Przy bardzo małej kartce (drobne) cały piksel to za dużo albo zero, więc rosną płynnie. Tak samo na telefonie, gdy kartka nie trafia w całe piksele (zwykle przy widocznym pasku przeglądarki): zaokrąglone obrazki albo na siebie nachodziły, albo robiły się drobne
    const s = getComputedStyle(mala), u = parseFloat(s.width) / (pion.matches ? 228 : 220) || .75 * j * (r || 1); mala.style.setProperty('--kan', 68 * Math.max(1, Math.floor(2 * u * devicePixelRatio + .3)) / devicePixelRatio + 'px');
  }
  dopasuj(); addEventListener('resize', dopasuj);

  // ------------------------------------------------------------ kaczka
  /* okulary do czytania: oprawki Janka ze zdjęcia w lustrze (okrągły, cienki szylkret, mostek wysoko, dwa nity przy zauszniku, niebieski odblask). Plamki to dwie przerywane nitki na brązowym drucie. Drugie szkło stoi za głową, więc zza dzioba widać tylko jego brzeg */
  const drut = (d, szklo) => [['var(--ciemne)', 17], ['#55321b', 9], ['#935f31', 9, '10 19 22 27 6 24'], ['#d9aa38', 5, '7 48 4 39 10 57']].map(([k, g, plamki], i) => '<path d="' + d + '" style="fill:var(--papier);fill-opacity:' + (i ? 0 : szklo || 0) + ';stroke:' + k + ';stroke-width:' + g + (plamki ? ';stroke-dasharray:' + plamki : '') + ';stroke-linecap:round;stroke-linejoin:round"/>').join(''),
    OKULARY = { tyl: drut('M317 -87Q341 -106 365 -87Q372 -78 374 -57C374 -22 361 -5 341 -5C321 -5 308 -22 308 -57Q310 -78 317 -87Z', .5),
      przod: drut('M228 -87Q262 -106 296 -87Q307 -78 309 -57C309 -22 290 -5 262 -5C234 -5 215 -22 215 -57Q217 -78 228 -87ZM303 -78Q316 -89 330 -80M219 -79L205 -80L174 -82Q159 -83 156 -66') + '<path d="M233 -69Q236 -82 248 -87" style="fill:none;stroke:#5688c4;stroke-width:8;stroke-linecap:round"/><path d="M203 -81h.1M213 -80.500h.1" style="fill:none;stroke:var(--papier);stroke-width:6.500;stroke-linecap:round"/>' };
  function zbuduj(svg, p, zOkularami) {
    svg.setAttribute('viewBox', '-480 -480 960 960'); svg.setAttribute('aria-hidden', 'true');
    const WARSTWY = [[13, 'ciemne'], [10, 'krem'], [6, 'stary-mosiadz'], [3, 'krem']], czesc = (n, k) => '<path class="r-' + n + '" d="' + K[k] + '" style="fill:var(--ciemne);stroke:var(--ciemne);stroke-width:11;stroke-linejoin:round"/>' + WARSTWY.map(([o, c]) => '<g transform="translate(' + o * .8 + ' ' + o + ')"><path class="r-' + n + '" d="' + K[k] + '" style="fill:var(--' + c + ');stroke:none"/></g>').join('')
      + '<g class="r-' + n + '"><path d="' + K[k] + '" style="fill:var(--' + (k === 'zuchwa' ? 'sztruks' : 'mosiadz') + ');stroke:none"/>' + (k === 'cialo' ? '<path d="' + K.dziob + '" style="fill:var(--sztruks);stroke:none"/>' : '') + '<image href="' + BAZA + 'img/kartka/druk-' + k + '-7.png" x="' + K.okna[k][0] + '" y="' + K.okna[k][1] + '" width="' + (K.okna[k][2] - K.okna[k][0]) + '" height="' + (K.okna[k][3] - K.okna[k][1]) + '" preserveAspectRatio="none"/></g>';
    svg.innerHTML = '<defs><pattern id="' + p + 'ras" patternUnits="userSpaceOnUse" width="14" height="14"><path d="M0 0h7v7h-7zM7 7h7v7h-7z" style="fill:rgb(40 24 15 / .5);stroke:none"/></pattern><clipPath id="' + p + 'cien"><path class="r-c" d="' + K.cialo + '"/><path class="r-z" d="' + K.zuchwa + '"/><path class="r-n1" d="' + K.noga + '"/><path class="r-n2" d="' + K.noga + '"/></clipPath></defs>'
      + '<g transform="translate(30 38)"><g clip-path="url(#' + p + 'cien)"><rect x="-600" y="-600" width="1200" height="1200" style="fill:url(#' + p + 'ras);stroke:none"/></g></g>' + czesc('n2', 'noga') + czesc('z', 'zuchwa') + (zOkularami ? '<g class="r-c"><g class="oku">' + OKULARY.tyl + '</g></g>' : '') + czesc('c', 'cialo')
      + '<g class="r-c"><g class="oko"><circle cx="262" cy="-52" r="31" style="fill:var(--ciemne)"/><circle cx="262" cy="-52" r="25" style="fill:var(--papier)"/><circle class="zr" r="14" style="fill:var(--ciemne)"/></g><path class="pow1" d="M232 -46A31 31 0 1 1 292 -46Z" style="fill:var(--mech);stroke:var(--ciemne);stroke-width:7;stroke-linejoin:round"/>' + (zOkularami ? '<g class="oku">' + OKULARY.przod + '</g>' : '') + '</g>' + czesc('n1', 'noga')
      + '<circle r="30" style="fill:var(--ciemne)"/><circle r="25" style="fill:var(--mosiadz)"/><path d="M-15 -4A16 16 0 0 1 3 -16" style="fill:none;stroke:var(--zolta);stroke-width:7;stroke-linecap:round"/>';
    const d = {}; ['c', 'z', 'n1', 'n2'].forEach(n => d[n] = [...svg.querySelectorAll('.r-' + n)]); d.zr = svg.querySelector('.zr'); d.pow = svg.querySelector('.pow1'); d.oko = svg.querySelector('.oko'); d.oku = svg.querySelectorAll('.oku'); return d;
  }
  function ustaw(d, kat, obrot, fi, paszcza, senna) {
    const deg = Math.round(kat * 180 / PI / 3) * 3, r = deg * PI / 180, C = Math.cos(r), S = Math.sin(r), T = 'rotate(' + deg + ') scale(1 ' + obrot + ')';
    d.c.forEach(e => e.setAttribute('transform', T)); d.z.forEach(e => e.setAttribute('transform', T + ' rotate(' + paszcza + ' 284 26)'));
    for (const n in NOGI) { const x = NOGI[n][0], y = NOGI[n][1] * obrot, f = Math.round((n === 'n1' ? fi : fi * .8) * 180 / PI / 5) * 5, t = 'translate(' + (x * C - y * S).toFixed(1) + ' ' + (x * S + y * C).toFixed(1) + ') rotate(' + f + ') scale(' + (obrot < 0 ? -1 : 1) + ' 1)'; d[n].forEach(e => e.setAttribute('transform', t)); }
    d.zr.setAttribute('cx', 262 + 9); d.zr.setAttribute('cy', -52 + 5); d.pow.style.display = senna ? '' : 'none';
  }
  const os = gaz.querySelector('.u-ptak'), duza = zbuduj(os.querySelector('svg'), 'u-p', true), sen = zbuduj(mala.querySelector('.u-drzemie svg'), 'u-s');
  const norm = a => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; }, bok = k => Math.cos(k) < 0 ? -1 : 1;
  let kat = 0, om = 0, cel = 0, sila = 95, tlum = 10.5, strona = 1, obrot = 1, fi = 0, fo = 0, paszcza = 0, kwak = 0, tik = 0, bieg = 0, ost = 0, reszta = 0;
  const srodekOsi = () => { const r = kartka.getBoundingClientRect(); return [r.left + os.offsetLeft, r.top + os.offsetTop]; };
  const rzecz = a => { const o = srodekOsi(), r = a.querySelector('i').getBoundingClientRect(); return { x: r.left + r.width / 2 - o[0], y: r.top + r.height / 2 - o[1], w: r.width, h: r.height }; };
  const doRzeczy = a => { const q = rzecz(a); return Math.atan2(q.y, q.x); };
  const pokaz = () => ustaw(duza, kat, obrot, fi, paszcza, false);
  function krok() {                                                          // luźna tektura na nicie: sprężyna z wahnięciem, nogi zwisają
    const dt = 1 / 60, roz = norm(cel - kat); om += (roz * sila - om * tlum) * dt; kat = norm(kat + om * dt);
    const vx = -om * (Math.sin(kat) * -66 + Math.cos(kat) * 213 * strona), ku = Math.max(-1, Math.min(1, vx * .0011)); fo += ((ku - fi) * 80 - fo * 5.5) * dt; fi += fo * dt;
    const c = Math.cos(kat); if (strona > 0 ? c < -.1 : c > .1) strona = -strona; return Math.abs(roz) < .004 && Math.abs(om) < .02 && Math.abs(fi) < .02 && Math.abs(fo) < .05 && obrot === strona && !kwak;
  }
  function klatka(t) {
    let stop = false, maluj = false; reszta = Math.min(150, reszta + (ost ? Math.max(0, t - ost) : 17)); ost = t; while (reszta >= 16.6 && !stop) { reszta -= 16.6; stop = krok(); if (++tik % 4 === 0) maluj = true; }
    if (maluj || stop) { if (obrot !== strona) obrot = strona > 0 ? (obrot < -.5 ? -.45 : obrot < 0 ? .45 : 1) : (obrot > .5 ? .45 : obrot > 0 ? -.45 : -1); paszcza = kwak ? [0, 12, 24, 24, 12][kwak] || 0 : 0; if (kwak) kwak--; pokaz(); }
    bieg = stop ? 0 : requestAnimationFrame(klatka); if (stop) { om = fo = ost = reszta = 0; }
  }
  const rusz = () => { if (spokoj.matches) { kat = norm(cel); om = fi = fo = paszcza = kwak = 0; strona = obrot = bok(kat); pokaz(); } else if (!bieg) bieg = requestAnimationFrame(klatka); };
  const jest = () => gaz.classList.contains('u-jest') && !zajeta; let zajeta = false;
  /* na „teksty” zakłada okulary: znad głowy, za nisko na dziób, dosunięte na miejsce. Za szkłem oko robi się większe. Gdy patrzy gdzie indziej, zdejmuje je tą samą drogą */
  const NOS = [null, 'translate(-34 -148) rotate(-26 262 -52)', 'translate(-8 -74) rotate(-13 262 -52)', 'translate(26 14) rotate(9 262 -52)', '']; let szkla = 0, doSzkiel = 0, czas = 0, bezOkularow = false;
  function okulary(tak, odRazu) {
    doSzkiel = tak ? NOS.length - 1 : 0; clearTimeout(czas); szkla = odRazu || spokoj.matches ? doSzkiel : szkla + Math.sign(doSzkiel - szkla);
    duza.oku.forEach(g => { g.style.display = szkla ? '' : 'none'; g.setAttribute('transform', NOS[szkla] || ''); }); duza.oko.setAttribute('transform', szkla === NOS.length - 1 ? 'translate(262 -52) scale(1.2) translate(-262 52)' : '');
    if (szkla !== doSzkiel) czas = setTimeout(okulary, 75, tak);
  }
  window.Kaczka = { okulary: n => { bezOkularow = n === 'brak'; doCzytania(null); if (!bezOkularow) doCzytania(czytanka); } };      // przewodnik po próbach pokazuje kaczkę w okularach i bez
  okulary(false, true); const czytanka = nav.querySelector('.u-regal'), doCzytania = a => { const t = !!czytanka && a === czytanka && !bezOkularow; if (t !== !!doSzkiel) okulary(t); };
  function wskaz(a) { cel = doRzeczy(a); sila = 95; tlum = 10.5; rusz(); doCzytania(a); }
  linki.forEach(a => { a.addEventListener('focus', () => { if (a.matches(':focus-visible') && jest()) wskaz(a); }); a.addEventListener('blur', () => { if (!a.matches(':hover')) doCzytania(null); }); });
  addEventListener('pointermove', e => {                                     // dziób idzie za myszką; tuż przy nicie kąt skacze, więc tam kaczka czeka
    if (e.pointerType !== 'mouse' || !jest() || spokoj.matches && !e.target.closest('.u-spis a')) return; const o = srodekOsi(), x = e.clientX - o[0], y = e.clientY - o[1]; doCzytania(e.target.closest('.u-spis a')); if (Math.hypot(x, y) < 34) return; cel = Math.atan2(y, x); sila = 120; tlum = 17; rusz();
  });
  nav.addEventListener('click', e => {                                       // palec i klawiatura: najpierw dziób trafia w rzecz, potem wejście. Myszka już tam jest
    const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || spokoj.matches || a.dataset.puszcza || Math.abs(norm(doRzeczy(a) - kat)) < .2 && (a !== czytanka || szkla)) return; e.preventDefault(); wskaz(a); sila = 480; tlum = 32; setTimeout(() => { a.dataset.puszcza = 1; a.click(); delete a.dataset.puszcza; }, a === czytanka ? 420 : 270);      // okulary trzeba jeszcze zdążyć zobaczyć
  });
  const poza = b => ustaw(sen, b ? PI + .16 : PI - .3, -1, 0, b ? 18 : 0, !b), czuj = () => poza(mala.matches(':hover, :focus-visible')); ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach(z => mala.addEventListener(z, czuj)); poza(false);
  let siega = 0; const lawa = nav.querySelector('.u-lawa') || nav.querySelector('.u-regal') || linki[0], patrzNaLawe = () => { kat = cel = doRzeczy(lawa); om = 0; if (!spokoj.matches) { kat = norm(cel + .5); } strona = obrot = bok(kat); pokaz(); rusz(); clearTimeout(siega); siega = setTimeout(() => { if (jest() && Math.abs(norm(cel - doRzeczy(lawa))) < .02) doCzytania(lawa); }, spokoj.matches ? 0 : 700); };      // skoro na wejściu patrzy na teksty, po chwili sama sięga po okulary

  // ------------------------------------------------------------ składanie i rozkładanie: uchylona, zamknięta w pełnym rozmiarze, w drodze, podniesiona nad rogiem. Kartka maleje, a kaczka przez całą drogę jest tej samej wielkości
  const drzemka = mala.querySelector('.u-drzemie');
  const poza3 = (t, uchylona) => {                // t: 0 leży w rogu, 1 zamknięta w pełnym rozmiarze tam, gdzie rozłożona
    const a = kartka.getBoundingClientRect(), g = tel.matches, R = g ? { x: a.left, y: a.top + a.height / 2, h: a.height / 2 } : { x: a.left + a.width / 2, y: a.top, h: a.height }, m = mala, X = m.offsetLeft, Y = m.offsetTop, u = m.offsetHeight / (g ? 198 : 290), S = R.h / (u * (g ? 168 : 250)), dx = R.x - X - (g ? 10 : 20) * u * S, dy = R.y - Y - (g ? 12 : 26) * u * S, s = 1 + (S - 1) * t;
    m.style.transform = t ? 'translate(' + dx * t + 'px,' + dy * t + 'px) scale(' + s + ')' + (t < 1 ? ' rotate(-2deg)' : '') : 'translate(' + -8 * u + 'px,' + -20 * u + 'px) rotate(-3deg)';
    const q = srodekOsi(), kx = drzemka.offsetLeft, ky = drzemka.offsetTop, brzeg = (g ? 10 : 29) * u, siedzi = brzeg + (ky - brzeg) / s, nitX = (q[0] - X - dx) / S, nitY = g ? siedzi - (uchylona ? R.h * .5 / S : 0) : (q[1] - Y - dy) / S;      // na rozłożonej wisi na nicie, na złożonej siedzi na brzegu
    drzemka.style.transform = 'translate(' + (nitX - kx) * t + 'px,' + (siedzi + (nitY - siedzi) * t - ky) + 'px) scale(' + 1 / s + ')'; };
  const KROKI = [[0, 60], [.22, 60], [.58, 65], [1, 80], [1, 90, true]]; let stan = '', zeton = 0, skrzydlo = null, bylo = false, zSali = '';
  addEventListener('hashchange', e => { try { zSali = new URL(e.oldURL).hash.slice(1); } catch (x) {} });
  const skup = skad => { if (skad === 'mala') linki.concat().sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1)[0].focus({ preventScroll: true }); else { const a = zSali && nav.querySelector('a[href="#' + CSS.escape(zSali) + '"]'); if (a) a.focus({ preventScroll: true }); } };      // po powrocie klawiatura stoi tam, skąd się wyszło
  function sprzataj() { if (skrzydlo) { skrzydlo.remove(); skrzydlo = null; } mala.classList.remove('u-rusza', 'u-sama-kaczka'); mala.style.transform = drzemka.style.transform = ''; gaz.classList.remove('u-rusza', 'u-zamknieta', 'u-uchylona'); zajeta = false; }
  async function ruszaj(naCo, skad) {
    const moj = ++zeton; sprzataj(); gaz.classList.toggle('u-jest', naCo === 'otwarta'); mala.classList.toggle('u-jest', naCo === 'mala'); if (naCo !== 'otwarta') okulary(false, true); if (!naCo) return; dopasuj();
    const pierwszy = !bylo; bylo = true;
    if (spokoj.matches || !skad && (naCo === 'mala' || !pierwszy)) { if (naCo === 'otwarta') { patrzNaLawe(); if (!pierwszy) skup(skad); } return; }
    zajeta = true; mala.classList.remove('u-jest'); gaz.classList.add('u-jest', 'u-rusza', 'u-zamknieta'); if (H.classList.contains('po-drzwiach')) { await spij(330); if (moj !== zeton) return; }      // najpierw salon, potem kartka
    for (const [t, ms, u = false] of naCo === 'mala' ? KROKI.slice().reverse() : KROKI) {
      mala.classList.add('u-rusza'); mala.classList.toggle('u-sama-kaczka', u); poza3(t, u); gaz.classList.toggle('u-zamknieta', !u); gaz.classList.toggle('u-uchylona', u);
      if (u) { skrzydlo = kartka.cloneNode(true); skrzydlo.classList.add('u-skrzydlo'); skrzydlo.inert = true; skrzydlo.style.left = kartka.offsetLeft + 'px'; skrzydlo.style.top = kartka.offsetTop + 'px'; gaz.append(skrzydlo); } else if (skrzydlo) { skrzydlo.remove(); skrzydlo = null; }
      await spij(ms); if (moj !== zeton) return;
    }
    sprzataj(); gaz.classList.toggle('u-jest', naCo === 'otwarta'); mala.classList.toggle('u-jest', naCo === 'mala'); if (naCo === 'otwarta') { patrzNaLawe(); if (!pierwszy) skup(skad); } else mala.focus({ preventScroll: true });
  }
  const sprawdz = () => { const n = H.classList.contains('przed-drzwiami') ? '' : H.classList.contains('z-gazetka') ? 'otwarta' : H.classList.contains('rozglada') ? 'mala' : ''; if (n === stan) return; const s = stan; stan = n; ruszaj(n, s); };
  new MutationObserver(sprawdz).observe(H, { attributes: true, attributeFilter: ['class'] }); sprawdz();
  addEventListener('resize', () => { if (stan === 'otwarta') { cel = doRzeczy(lawa); rusz(); } });
  gaz.querySelector('.u-zloz').addEventListener('click', () => { location.hash = 'pokoj'; });
})();
