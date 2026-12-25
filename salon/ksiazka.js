// Zin jako książeczka: okładka, rozkładówki i przewracanie kartek. Tekst zostaje w HTML-u, a tu są tylko jego odbicia,
// więc bez tego pliku (i dla czytników ekranu) esej jest zwykłym artykułem.
window.Ksiazka = (function () {
  'use strict';
  const zakladki = new Map();                    // gdzie ktoś skończył: miejsce w tekście od 0 do 1, a nie numer kartki, bo po obróceniu telefonu kartek jest inaczej. Brak zakładki to okładka, 1 to koniec
  const nowy = function (t, k, h) { const e = document.createElement(t); if (k) e.className = k; if (h) e.innerHTML = h; return e; };

  function otworz(art, o) {
    const zrodlo = art.querySelector('.strona-zina'), id = art.id, okl = document.querySelector('.zin a[href="#' + id + '"]'), stopka = zrodlo.querySelector('footer'), glowa = zrodlo.querySelector('header');
    const K = nowy('div', 'ksiazka'), bryla = nowy('div', 'bryla'), lewa = nowy('div', 'strona lewa'), prawa = nowy('div', 'strona prawa'), lisc = nowy('div', 'lisc'), przod = nowy('div', 'strona przod'), tyl = nowy('div', 'strona tyl');
    const tresc = Array.from(zrodlo.children).filter(function (e) { return e !== stopka && e !== glowa; }).map(function (e) { return e.outerHTML; }).join('');
    [lewa, prawa, przod, tyl].forEach(function (s) { s.innerHTML = '<div class="okno"><div class="tekst">' + tresc + '</div></div><div class="inne"></div><span class="nr"></span>'; s.setAttribute('aria-hidden', 'true'); });
    lisc.append(przod, tyl); bryla.append(lewa, prawa, lisc);
    const ster = nowy('div', 'ster', '<button type="button" class="wstecz" aria-label="Poprzednia kartka">←</button><span class="ktora" aria-live="polite"></span><button type="button" class="naprzod" aria-label="Następna kartka">→</button><button type="button" class="ciagiem">czytaj jednym ciągiem</button>');
    K.append(bryla, ster); art.append(K); art.classList.add('w-ksiazce');
    const wst = ster.querySelector('.wstecz'), nap = ster.querySelector('.naprzod'), kt = ster.querySelector('.ktora');
    let W = 0, Hs = 0, dwie = true, n = 0, kon = 0, k = 0, leci = null, zywa = true;
    const podSpodem = zrodlo.querySelectorAll('a, button'); podSpodem.forEach(function (e) { e.tabIndex = -1; });      // pod książeczką leży cały tekst dla czytnika ekranu. Klawisz Tab go omija, bo fokus znikałby z oczu

    function typ(i) { return i < 0 || i > kon ? 'nic' : i === 0 ? 'okladka' : i === kon ? 'koniec' : dwie && i === 1 ? 'wewn' : i < (dwie ? 2 : 1) + n ? 'tekst' : 'pusta'; }
    function wypelnij(el, i) {
      const t = typ(i), inne = el.querySelector('.inne'); el.dataset.typ = t; el.querySelector('.nr').textContent = t === 'tekst' ? i - (dwie ? 1 : 0) : '';
      if (t === 'tekst') el.querySelector('.tekst').style.transform = 'translateX(' + -(i - (dwie ? 2 : 1)) * (el.oW + el.oG) + 'px)';
      inne.innerHTML = t === 'okladka' ? okl.innerHTML : t === 'wewn' ? '<p class="tyt">' + glowa.querySelector('h2').innerHTML + '</p><p>' + glowa.querySelector('.podtytul').innerHTML + '</p><p class="stopa">' + glowa.querySelector('.meta').innerHTML + '</p>' : t === 'koniec' ? '<p class="tyt">koniec</p>' + stopka.innerHTML : '';
      const zywe = t === 'koniec' && el === prawa; inne.querySelectorAll('a').forEach(function (a) { a.tabIndex = zywe ? 0 : -1; }); if (el !== prawa) return;      // na ostatniej kartce działają te linki, które widać, a ich bliźniaki pod spodem milkną
      if (zywe) { el.removeAttribute('aria-hidden'); stopka.setAttribute('aria-hidden', 'true'); } else { el.setAttribute('aria-hidden', 'true'); stopka.removeAttribute('aria-hidden'); }
    }
    function strony() { return dwie ? [2 * k - 1, 2 * k] : [-1, k]; }
    function ile() { return dwie ? kon / 2 : kon; }
    function miejsce() { return k === 0 ? undefined : k === ile() ? 1 : (dwie ? Math.max(0, 2 * k - 3) : k - 1) / n; }      // od którego miejsca tekstu zaczyna się ta kartka
    function kartka(m) { const j = Math.min(n - 1, Math.floor(m * n + .12)); return m === undefined ? 0 : m >= 1 ? ile() : dwie ? Math.ceil(j / 2) + 1 : j + 1; }      // i odwrotnie. Gdy do następnej kartki brakuje kilku wierszy, otwiera się już ona
    function pokaz() {
      const s = strony(); wypelnij(lewa, s[0]); wypelnij(prawa, s[1]); lisc.hidden = true; K.classList.toggle('zamknieta', k === 0); K.classList.toggle('bez-lewej', k === 0);
      K.style.setProperty('--zostalo', 1 - k / ile()); K.style.setProperty('--przeczytane', k / ile());
      wst.setAttribute('aria-disabled', k === 0); nap.setAttribute('aria-disabled', k === ile()); kt.textContent = k === 0 ? 'okładka' : (k + ' z ' + ile()); zakladki.set(id, miejsce());
    }
    function idz(o1) {
      const na = Math.max(0, Math.min(ile(), k + o1)); if (na === k) return; if (leci) { leci.finish(); }
      const st = strony(), wPrzod = na > k; k = na; const no = strony();
      if (o.spokoj()) { pokaz(); return; }
      if (dwie) { if (wPrzod) { wypelnij(przod, st[1]); wypelnij(tyl, no[0]); wypelnij(lewa, st[0]); wypelnij(prawa, no[1]); } else { wypelnij(przod, no[1]); wypelnij(tyl, st[0]); wypelnij(lewa, no[0]); wypelnij(prawa, st[1]); } }
      else { wypelnij(przod, wPrzod ? st[1] : no[1]); wypelnij(tyl, -1); wypelnij(prawa, wPrzod ? no[1] : st[1]); }
      lisc.hidden = false; K.classList.toggle('zamknieta', k === 0); K.classList.toggle('bez-lewej', lewa.dataset.typ === 'nic');
      const kat = wPrzod ? [0, -180] : [-180, 0];
      const a = leci = lisc.animate([{ transform: 'rotateY(' + kat[0] + 'deg)' }, { transform: 'rotateY(' + kat[1] + 'deg)' }], { duration: dwie ? 640 : 520, easing: 'steps(9, end)', fill: 'both' });
      a.onfinish = function () { if (leci === a) leci = null; a.cancel(); if (zywa) pokaz(); };
    }
    function uloz() {
      const w = innerWidth, h = innerHeight; dwie = w >= 861; const m = zakladki.get(id);
      Hs = Math.round(dwie ? Math.min(740, h - 158) : h - 150); W = Math.round(dwie ? Math.min(Hs * .74, (w - 170) / 2) : Math.min(w - 34, Hs * .74));
      K.style.setProperty('--W', W + 'px'); K.style.setProperty('--H', Hs + 'px'); K.classList.toggle('jedna', !dwie);
      [lewa, prawa, przod, tyl].forEach(function (s) { s.dataset.typ = 'tekst'; const ok = s.querySelector('.okno'), te = s.querySelector('.tekst'); s.oW = ok.clientWidth || s.oW; s.oG = 40; te.style.columnWidth = s.oW + 'px'; });
      const te = prawa.querySelector('.tekst'); te.style.transform = 'none'; n = Math.max(1, Math.round((te.scrollWidth + 40) / (prawa.oW + 40)));
      lisc.hidden = false; [przod, tyl].forEach(function (s) { s.oW = prawa.oW; s.querySelector('.tekst').style.columnWidth = s.oW + 'px'; });
      lewa.oW = prawa.oW; lewa.querySelector('.tekst').style.columnWidth = prawa.oW + 'px';
      kon = dwie ? 2 + n + (n % 2) : 1 + n; k = kartka(m); pokaz(); zakladki.set(id, m);      // sama zmiana rozmiaru okna zakładki nie przesuwa
    }
    wst.addEventListener('click', function () { idz(-1); }); nap.addEventListener('click', function () { idz(1); });
    ster.querySelector('.ciagiem').addEventListener('click', function () { o.ciagiem(); });
    let p0 = null;
    bryla.addEventListener('pointerdown', function (e) { p0 = [e.clientX, e.clientY]; });
    bryla.addEventListener('click', function (e) {
      if (e.target.closest('.inne[data-x], .brak') || (e.target.closest('a') && typ(strony()[1]) === 'koniec')) return; e.preventDefault(); e.stopPropagation();
      if (String(getSelection()) || (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 12)) return; const b = bryla.getBoundingClientRect(); idz(k === 0 || e.clientX > b.left + b.width * (dwie ? .5 : .3) ? 1 : -1);
    });
    let d0 = null; bryla.addEventListener('touchstart', function (e) { d0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    bryla.addEventListener('touchend', function (e) { if (!d0) return; const t = e.changedTouches[0], dx = t.clientX - d0[0], dy = t.clientY - d0[1]; d0 = null; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) idz(dx < 0 ? 1 : -1); }, { passive: true });
    const klaw = function (e) { if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('[contenteditable], input, textarea'))) return; if (/^(ArrowRight|PageDown)$/.test(e.key)) { e.preventDefault(); idz(1); } if (/^(ArrowLeft|PageUp)$/.test(e.key)) { e.preventDefault(); idz(-1); } };
    if (o.miejsce !== undefined) zakladki.set(id, o.miejsce); addEventListener('keydown', klaw); uloz();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (zywa) uloz(); });
    if (k === 0) setTimeout(function () { if (zywa && k === 0) idz(1); }, o.spokoj() ? 0 : 620);    // okładka otwiera się sama
    return { uloz: uloz, idz: idz, miejsce: function () { return zakladki.get(id); }, zamknij: function () { zywa = false; if (leci) leci.cancel(); removeEventListener('keydown', klaw); K.remove(); podSpodem.forEach(function (e) { e.removeAttribute('tabindex'); }); stopka.removeAttribute('aria-hidden'); art.classList.remove('w-ksiazce'); } };
  }
  return { otworz: otworz };
})();
