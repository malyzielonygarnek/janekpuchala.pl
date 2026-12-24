/* Hafty w „o mnie”: małe rysunki krzyżykami między słowami i kaczka, która dociąga nitkę podpisu.
   Rysunki leżą gotowe w HTML-u (sale/o-mnie/hafty.txt, składa je narzedzia/haft.py) jako gładkie plamy kolorów. Ten plik robi z nich haft: rysuje ścieg co do piksela ekranu,
   kładzie wszystko na siatce płótna, pilnuje, żeby list zmieścił się w ramie, prowadzi nitkę do igły w dziobie, a przy pierwszym wejściu na wizytę wyszywa krzyżyk po krzyżyku. */
(function () {
  'use strict';
  const H = document.documentElement, sala = document.getElementById('o-mnie'), kanwa = sala && sala.querySelector('.kanwa'); if (!kanwa) return;
  if (/[?&]makatka/.test(location.search)) sala.classList.replace('haft-w-tekscie', 'haft-makatka');      // drugi układ, do porównania
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)'), druk = matchMedia('print'), zwykla = H.classList.contains('zwykla'), robocza = H.hasAttribute('data-robocza');
  const podpis = kanwa.querySelector('.podpis'), ptak = kanwa.querySelector('.haft-kaczka'), kaczka = ptak.firstElementChild, hafty = () => Array.from(kanwa.querySelectorAll('.haft')), kolumn = s => s.viewBox.baseVal.width;
  ptak.insertAdjacentHTML('beforebegin', '<svg class="wzory" width="0" height="0" aria-hidden="true"></svg><svg class="igla" aria-hidden="true"></svg>');
  const wzory = kanwa.querySelector('.wzory'), igla = kanwa.querySelector('.igla');

  // ------------------------------------------------------------ ścieg: na wierzchu nitka w prawo, pod nią w lewo, a między krzyżykami prześwituje płótno. N to piksele ekranu na krzyżyk, zawsze całe, więc każdy „x” jest równy.
  // Przy 3 i 4 pikselach na prześwit nie ma miejsca i jest ciemna dziurka; jeszcze mniejsze hafty zostają gładkie
  const ILE = {};
  function scieg(kolor, N) {
    const id = 'x' + N + '-' + kolor.slice(1); if (ILE[id]) return ILE[id];
    const v = [1, 3, 5].map(i => parseInt(kolor.slice(i, i + 2), 16)), jasny = Math.min(1, Math.max(0, (v[0] * .299 + v[1] * .587 + v[2] * .114 - 128) / 76)), rgb = (razy, plus) => 'rgb(' + v.map(x => Math.min(255, Math.round(x * razy + plus))) + ')';
    const W = N < 5 ? 0 : Math.max(1, Math.round(N * .32 - 1)), ROG = N < 8 ? 0 : N < 12 ? 1 : 2, K = [rgb(1.12, 14), rgb(1.02, 4), rgb(1.05, 8), rgb(.94, 0), rgb(.76, 0), N < 5 ? rgb(.52 + .1 * jasny, 0) : 'rgb(40 24 15 / ' + (.3 * jasny).toFixed(2) + ')'], P = K.map(() => '');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = Math.abs(x - y), q = Math.abs(x + y - N + 1), rog = Math.min(x, N - 1 - x) + Math.min(y, N - 1 - y);
      P[rog < ROG ? 5 : p <= W ? +(W > 0 && p === W) : q <= W ? (p === W + 1 && N > 6 ? 4 : W > 0 && q === W ? 3 : 2) : 5] += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    wzory.insertAdjacentHTML('beforeend', '<pattern id="' + id + '" width="' + N + '" height="' + N + '" patternTransform="scale(' + 1 / N + ')" patternUnits="userSpaceOnUse" shape-rendering="crispEdges">' + K.map((k, i) => '<path fill="' + k + '" d="' + P[i] + '"/>').join('') + '</pattern>');
    return ILE[id] = 'url(#' + id + ')';
  }

  // ------------------------------------------------------------ układanie: wielkość krzyżyka, wysokość wiersza, hafty na siatce płótna
  function uloz() {
    const r = kanwa.getBoundingClientRect(), d = devicePixelRatio || 1, S = kanwa.style, kot = sala.classList.contains('kotwica'), mak = sala.classList.contains('haft-makatka'), dno = n => n.getBoundingClientRect().bottom; if (!r.width) return;
    const n = (kot ? r.width * (mak ? .0059 : .00595) : 3) * d, N0 = n < 2.7 ? Math.max(4, Math.round(n * 2)) / 2 : mak && kot ? Math.floor(n) : Math.round(n), makatka = kanwa.querySelector('.makatka');
    function sprobuj(N, pismo) {                     // jeden krzyżyk = N pikseli ekranu. Zmniejsza wysokość wiersza, aż wszystko się zmieści, ale nie tak, żeby hafty wchodziły na sąsiednie wiersze
      const k = N / d, o = document.createRange(); o.selectNodeContents(podpis); S.setProperty('--k', k + 'px'); S.setProperty('--pismo', pismo);
      const c = getComputedStyle(kanwa), em = parseFloat(c.fontSize), wolne = r.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - o.getBoundingClientRect().width, M = Math.max(5, Math.min(Math.round(N * 2), Math.floor((wolne - 14 * k) * d / kolumn(kaczka))));      // kaczka ma podwójny ścieg, chyba że obok podpisu nie ma na nią miejsca
      S.setProperty('--kk', M / d + 'px'); S.setProperty('--oczko', Math.max(1, Math.round(M / 6.5)) / d + 'px');
      for (let w = Math.round(em * 1.8 / k * 2) / 2; w >= Math.max(10, em * 1.4 / k); w -= .5) { S.setProperty('--wiersz', w); if (!kot || Math.max(dno(podpis), dno(ptak), dno(makatka)) <= r.bottom - 10) return true; }
      return false;
    }
    const mniej = Math.max(2, N0 - (N0 > 3 ? 1 : .5)); [[N0, 1], [mniej, 1], [mniej, .95], [mniej, .9], [mniej, .85], [mniej, .8], [mniej, .75]].some(x => sprobuj(x[0], x[1]));      // tekstu przybyło: najpierw ciaśniejsze wiersze, potem mniejsze hafty, na końcu mniejsze pismo
    const X = Math.round(r.left * d) / d, Y = Math.round(r.top * d) / d;
    hafty().forEach(s => {
      s.style.left = s.style.top = ''; const q = s.getBoundingClientRect(), g = q.width / kolumn(s), G = Math.round(g * d), rowno = G > 2 && Math.abs(g * d - G) < .02 && !druk.matches; if (!g) return;
      s.querySelectorAll(':scope > path:not(.n-e)').forEach(p => { p.style.fill = rowno ? scieg(p.getAttribute('fill'), G) : ''; });
      if (!zwykla) { s.style.left = Math.floor((q.left - X) / g + .02) * g + X - q.left + 'px'; s.style.top = Math.round((q.top - Y) / g) * g + Y - q.top + 'px'; }      // w bok zawsze ku swojemu słowu
    });
    nitka(0);
  }

  // ------------------------------------------------------------ prawdziwa igła i nitka na haftowanym obrazku: nitka biegnie od ostatniej litery podpisu, przechodzi przez uszko i zostaje jej krótki koniec. Miary w krzyżykach kaczki; c: jak mocno kaczka ciągnie
  function nitka(c) {
    const q = kaczka.getBoundingClientRect(), p = kanwa.getBoundingClientRect(), u = q.width / kolumn(kaczka), o = document.createRange(); if (!u) return; o.selectNodeContents(podpis);
    const r = o.getBoundingClientRect(), pt = parseFloat(getComputedStyle(podpis).fontSize), L = (...v) => v.map(x => x.toFixed(2)).join(' '), X = (r.right - p.left - pt * .05) / u, Y = (r.bottom - p.top - pt * .27) / u, x = (q.left - p.left) / u + .35, y = (q.top - p.top) / u + 10.4 - c, D = x - X, z = 1 - c * .55, m = X + D * .43;
    const d = 'M' + L(X, Y) + 'C' + (D > 13 ? L(X + 3.5, Y + 2.2 * z, X + D * .3, Y + 2.5 * z, X + D * .46, Y - .6) + 'C' + L(m + D * .11 * z, Y - .6 - 1.9 * z, m + D * .01, Y - .6 - 3.6 * z, m - D * .05 * z, Y - .6 - 1.7 * z) + 'C' + L(m - D * .1 * z, Y - .3, X + D * .74, Y + 4 * z, x - 1.1, y + 1.7)      // długa nitka robi po drodze pętelkę
      : L(X + D * .6, Y + 2, X + D * .5, Y - 1.5, x - 1.1, y + 1.3)) + 'Q' + L(x - .6, y + .7, x, y), koniec = 'M' + L(x, y) + 'q.95 .1 1.1 1.2t-.5 1.5';
    igla.innerHTML = '<g transform="scale(' + u.toFixed(4) + ')"><g class="cien" transform="translate(.2 .45)"><path d="' + d + '"/><path d="M' + L(x, y) + 'L' + L(x + 2.5, y - 8.8) + '"/></g><path class="nitka" d="' + d + '"/><path class="skret" d="' + d + '"/><g transform="translate(' + L(x, y) + ') rotate(16)"><path class="stal" fill-rule="evenodd" d="M0 1.1C.55 1.1 .68 .45 .66 -.1C.64 -.85 .36 -1.35 .31 -2.3C.27 -4.6 .15 -7 0 -9.2C-.15 -7 -.27 -4.6 -.31 -2.3C-.36 -1.35 -.64 -.85 -.66 -.1C-.68 .45 -.55 1.1 0 1.1ZM0 .56C-.25 .56 -.32 .2 -.31 -.1C-.3 -.55 -.12 -1 0 -1C.12 -1 .3 -.55 .31 -.1C.32 .2 .25 .56 0 .56Z"/><path class="blask" d="M-.07 -2.5L-.03 -5.4"/></g><path class="nitka" d="' + koniec + '"/><path class="skret" d="' + koniec + '"/></g>';
  }
  new ResizeObserver(() => { if (sala.classList.contains('kotwica')) uloz(); else requestAnimationFrame(uloz); }).observe(kanwa); addEventListener('resize', () => requestAnimationFrame(uloz)); new MutationObserver(() => requestAnimationFrame(uloz)).observe(sala, { attributes: true, attributeFilter: ['class'] }); if (document.fonts) document.fonts.addEventListener('loadingdone', uloz);
  if (robocza) { const m = new MutationObserver(uloz); kanwa.querySelectorAll('p').forEach(p => m.observe(p, { childList: true, characterData: true, subtree: true })); }      // Janek pisze prosto w liście

  // ------------------------------------------------------------ kot w oknie patrzy tam, gdzie myszka. Tuż przy nim patrzy prosto na ciebie. Trącona kaczka pociąga nitkę
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !spokoj.matches) kanwa.querySelectorAll('.n-e').forEach(o => { const r = o.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2; o.setAttribute('transform', 'translate(' + (Math.abs(x) < 60 ? 0 : Math.sign(x)) + ')'); }); });
  let ciagnie = false; const pociagnij = () => { if (ciagnie || spokoj.matches || kanwa.classList.contains('szyje')) return; ciagnie = true; [.6, 1, 1, .5, .2, 0].forEach((c, i) => setTimeout(() => { nitka(c); if (!c) ciagnie = false; }, i * 85)); };
  ['pointerenter', 'pointerdown'].forEach(z => ptak.addEventListener(z, pociagnij));

  // ------------------------------------------------------------ wyszywanie: nitka po nitce, raz na wizytę. Jeden haft to 11 klatek, następny rusza półtorej klatki później, a na koniec nitka od podpisu dobiega do gotowej kaczki: razem 1,6 s
  const KLATKA = 70, KLATEK = 11, ODSTEP = 110, NIEUSZYTE = new Map();
  let byly = null; try { byly = sessionStorage.getItem('wyszyte'); } catch (e) { /* tryb prywatny */ }
  addEventListener('beforeprint', () => { NIEUSZYTE.forEach(h => h.gotowe()); kanwa.classList.remove('szyje'); hafty().forEach(s => s.querySelectorAll('path').forEach(p => { p.style.fill = ''; })); }); addEventListener('afterprint', uloz);      // na papierze gładkie krzyżyki: ze wzorami jedna strona waży 20 MB
  if (byly || spokoj.matches || zwykla || robocza) return;      // w roboczej tekst wkleja się od nowa, więc hafty stoją tam od razu gotowe
  const kwadrat = c => 'M' + c[1] + ' ' + c[2] + 'h1v1h-1z', dopisz = (p, d) => p.setAttribute('d', p.getAttribute('d') + d);
  hafty().forEach(s => {                           // spruj, ale zapamiętaj każdy krzyżyk. Na płótnie zostaje blady nadruk, jak w zestawie do haftowania: po nim się szyje
    const nici = [...s.children], wzor = nici.map(p => p.getAttribute('d')), kolej = []; s.insertAdjacentHTML('afterbegin', '<g class="nadruk">' + s.innerHTML.replace(/ (class|style)="[^"]*"/g, '') + '</g>');
    nici.forEach((p, n) => { for (const m of wzor[n].matchAll(/M(\d+) (\d+)h(\d+)/g)) for (let i = 0; i < +m[3]; i++) kolej.push([p, +m[1] + i, +m[2]]); });
    nici.forEach(p => p.setAttribute('d', '')); NIEUSZYTE.set(s, { kolej: kolej, gotowe: () => { if (!NIEUSZYTE.delete(s)) return; nici.forEach((p, n) => p.setAttribute('d', wzor[n])); s.querySelector('.nadruk').remove(); } });
  });
  function szyj(s) {
    const h = NIEUSZYTE.get(s); if (!h) return; let n = 0, ile = 0;
    s.insertAdjacentHTML('beforeend', '<g class="igielka"><path class="nitka"/><path class="stal"/><path class="blask"/></g>'); const ig = s.lastChild, [nic, stal, blask] = ig.children, mala = s === kaczka ? ' scale(.6)' : '';
    (function klatka() {
      if (!NIEUSZYTE.has(s) || ++n >= KLATEK) { ig.remove(); h.gotowe(); return; }
      const nowe = h.kolej.slice(ile, ile = Math.round(h.kolej.length * n / KLATEK)), [p, x, y] = nowe[nowe.length - 1], w = n % 2 * 2.6;      // igła raz wchodzi w płótno, raz z niego wychodzi
      nowe.forEach(c => dopisz(c[0], kwadrat(c)));
      ig.setAttribute('transform', 'translate(' + (x + .5) + ' ' + (y + .5) + ')' + mala); nic.style.stroke = p.getAttribute('fill'); nic.setAttribute('d', 'M0 0Q' + (9 - w) + ' 3 ' + (8 - w) + ' ' + (w - 8));
      stal.setAttribute('d', 'M0 0L' + (8.6 - w) + ' ' + (w - 9.2) + 'l.6 .6z'); blask.setAttribute('d', 'M3 -3.1L' + (8 - w) + ' ' + (w - 8.4)); setTimeout(klatka, KLATKA);
    })();
  }
  kanwa.classList.add('szyje'); let ostatni = 0;
  kanwa.addEventListener('animationend', e => { if (!/^(nitka|dookola)$/.test(e.animationName)) return; kanwa.classList.remove('szyje', 'rusza', 'uszyte'); if (e.animationName === 'nitka') pociagnij(); });      // bez klas, żeby przy następnym wejściu do sali nic się nie rysowało drugi raz
  const widac = new IntersectionObserver(W => W.forEach(w => {      // na telefonie każdy haft czeka, aż do niego dojedziesz
    if (!w.isIntersecting) return; widac.unobserve(w.target); kanwa.classList.add('rusza'); try { sessionStorage.setItem('wyszyte', '1'); } catch (e) { /* tryb prywatny */ }
    const teraz = performance.now(); ostatni = Math.max(teraz, ostatni + ODSTEP); setTimeout(szyj, ostatni - teraz, w.target);
    if (w.target === kaczka) setTimeout(() => kanwa.classList.replace('szyje', 'uszyte'), ostatni - teraz + KLATKA * KLATEK);      // na koniec nitka od podpisu dobiega do dzioba
  }), { threshold: .5 });
  hafty().forEach(s => widac.observe(s));
})();
