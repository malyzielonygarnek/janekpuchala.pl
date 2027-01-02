window.Ksiazka = (function () {
  'use strict';
  const T = window.T || function (s) { return s; };
  const zakladki = new Map();
  const nowy = function (t, k, h) { const e = document.createElement(t); if (k) e.className = k; if (h) e.innerHTML = h; return e; };
  function otworz(art, o) {
    const zrodlo = art.querySelector('.strona-zina'), id = art.id, okl = document.querySelector('.ziny .zin a[href="#' + id + '"]'), stopka = zrodlo.querySelector('footer'), glowa = zrodlo.querySelector('header'), sub = glowa.querySelector('.na-substack'), foto = glowa.querySelector('.w-okladce'), ma = sub || foto;
    const K = nowy('div', 'ksiazka'), bryla = nowy('div', 'bryla'), lewa = nowy('div', 'strona lewa'), prawa = nowy('div', 'strona prawa'), lisc = nowy('div', 'lisc'), przod = nowy('div', 'strona przod'), tyl = nowy('div', 'strona tyl');
    const tresc = Array.from(zrodlo.children).filter(function (e) { return e !== stopka && e !== glowa; }).map(function (e) { return e.outerHTML; }).join('');
    [lewa, prawa, przod, tyl].forEach(function (s) { s.innerHTML = '<div class="okno"><div class="tekst">' + tresc + '</div></div><div class="inne"></div><span class="nr"></span>'; s.setAttribute('aria-hidden', 'true'); });
    lisc.append(przod, tyl); bryla.append(lewa, prawa, lisc);
    const ster = nowy('div', 'ster', '<a class="wroc tasma" href="#teksty">' + art.querySelector('.wroc').innerHTML + '</a><button type="button" class="wstecz" aria-label="' + T('Poprzednia kartka') + '"><i class="strzalka lewa"></i></button><span class="ktora" aria-live="polite"></span><button type="button" class="naprzod" aria-label="' + T('Następna kartka') + '"><i class="strzalka"></i></button><button type="button" class="ciagiem tasma">' + T('czytaj jednym ciągiem') + '</button>');
    const jezyk = document.documentElement.lang; ster.lang = jezyk; [lewa, prawa, przod, tyl].forEach(function (s) { s.querySelector('.inne').lang = jezyk; });
    K.append(bryla, ster); art.append(K); art.classList.add('w-ksiazce');
    const wst = ster.querySelector('.wstecz'), nap = ster.querySelector('.naprzod'), kt = ster.querySelector('.ktora');
    let W = 0, Hs = 0, dwie = true, przed = 2, n = 0, kon = 0, k = 0, leci = null, zywa = true;
    const podSpodem = zrodlo.querySelectorAll('a, button'); podSpodem.forEach(function (e) { e.tabIndex = -1; });
    function typ(i) { return i < 0 || i > kon ? 'nic' : i === 0 ? 'okladka' : i === kon ? 'koniec' : i < przed ? 'wewn' : i < przed + n ? 'tekst' : 'pusta'; }
    function wypelnij(el, i) {
      const t = typ(i), inne = el.querySelector('.inne'); el.dataset.typ = t; el.querySelector('.nr').textContent = t === 'tekst' ? i - przed + 1 : '';
      if (t === 'tekst') el.querySelector('.tekst').style.transform = 'translateX(' + -(i - przed) * (el.oW + el.oG) + 'px)';
      inne.innerHTML = t === 'okladka' ? okl.innerHTML : t === 'wewn' ? wewnatrz() : t === 'koniec' ? '<p class="tyt">' + T('koniec') + '</p>' + stopka.innerHTML : '';
      const zywe = dziala(el); inne.querySelectorAll('a, button').forEach(function (a) { a.tabIndex = zywe ? 0 : -1; }); if (el !== prawa && el !== lewa) return;
      ukryj(el, !zywe); ukryj(stopka, dziala(prawa) && prawa.dataset.typ === 'koniec'); [sub, foto].filter(Boolean).forEach(function (x) { ukryj(x, [lewa, prawa].some(function (s) { return dziala(s) && s.dataset.typ === 'wewn'; })); });
    }
    function dziala(el) { const t = el.dataset.typ; return t === 'koniec' ? el === prawa : t === 'wewn' && !!ma && el === (dwie ? lewa : prawa); }
    function ukryj(e, tak) { if (tak) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden'); }
    function wewnatrz() {
      return '<p class="tyt" lang="pl" aria-hidden="true">' + glowa.querySelector('h2').innerHTML + '</p><p aria-hidden="true">' + glowa.querySelector('.podtytul').innerHTML + '</p>' + (sub ? '<div class="guziki">' + '<a class="guzik na-substack" href="' + sub.getAttribute('href') + '" target="_blank" rel="noopener">' + sub.innerHTML + '</a></div>' : '') + (foto ? foto.outerHTML.replace(' aria-hidden="true"', '').replace('loading="lazy"', '') : '') + '<p class="stopa" aria-hidden="true">' + glowa.querySelector('.meta').innerHTML + '</p>';
    }
    function strony() { return dwie ? [2 * k - 1, 2 * k] : [-1, k]; }
    function ile() { return dwie ? kon / 2 : kon; }
    function miejsce() { return k === 0 ? undefined : k === ile() ? 1 : !dwie && k < przed ? -1 : (dwie ? Math.max(0, 2 * k - 3) : k - przed) / n; }
    function kartka(m) { const j = Math.min(n - 1, Math.floor(m * n + .12)); return m === undefined ? 0 : m < 0 ? 1 : m >= 1 ? ile() : dwie ? Math.ceil(j / 2) + 1 : j + przed; }
    function pokaz() {
      const s = strony(); wypelnij(lewa, s[0]); wypelnij(prawa, s[1]); lisc.hidden = true; K.classList.toggle('zamknieta', k === 0); K.classList.toggle('bez-lewej', k === 0);
      K.style.setProperty('--zostalo', 1 - k / ile()); K.style.setProperty('--przeczytane', k / ile());
      wst.setAttribute('aria-disabled', k === 0); nap.setAttribute('aria-disabled', k === ile()); const o0 = dwie ? 0 : przed - 1; kt.textContent = k <= o0 ? T('okładka') : (k - o0 + ' ' + T('z') + ' ' + (ile() - o0)); zakladki.set(id, miejsce());
    }
    function idz(o1) {
      const na = Math.max(0, Math.min(ile(), k + o1)); if (na === k) return; if (leci) { leci.finish(); }
      const st = strony(), wPrzod = na > k; k = na; zakladki.set(id, miejsce()); const no = strony();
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
      przed = dwie || ma ? 2 : 1; kon = przed + n + (dwie ? n % 2 : 0); k = kartka(m); pokaz(); zakladki.set(id, m);
    }
    wst.addEventListener('click', function () { idz(-1); }); nap.addEventListener('click', function () { idz(1); }); ster.querySelector('.ciagiem').addEventListener('click', function () { o.ciagiem(); });
    let p0 = null;
    bryla.addEventListener('pointerdown', function (e) { p0 = [e.clientX, e.clientY]; });
    bryla.addEventListener('click', function (e) {
      if (e.target.closest('.na-substack, .w-okladce a')) return;
      if (e.target.closest('.inne[data-x], .brak') || (e.target.closest('a') && typ(strony()[1]) === 'koniec')) return; e.preventDefault(); e.stopPropagation();
      if (String(getSelection()) || (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 12)) return; const b = bryla.getBoundingClientRect(); idz(k === 0 || e.clientX > b.left + b.width * (dwie ? .5 : .3) ? 1 : -1);
    });
    let d0 = null; bryla.addEventListener('touchstart', function (e) { d0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    bryla.addEventListener('touchend', function (e) { if (!d0) return; const t = e.changedTouches[0], dx = t.clientX - d0[0], dy = t.clientY - d0[1]; d0 = null; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) idz(dx < 0 ? 1 : -1); }, { passive: true });
    const obok = function (e) {
      const s = ster.getBoundingClientRect(); if (e.target.closest('.bryla, .ster, a, button') || e.clientX > s.left - 28 && e.clientX < s.right + 28 && e.clientY > s.top - 10) return; const w = art.querySelector('.wroc'); if (w) w.click();
    }; K.addEventListener('click', obok);
    const klaw = function (e) { if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('[contenteditable], input, textarea'))) return; if (/^(ArrowRight|PageDown)$/.test(e.key)) { e.preventDefault(); idz(1); } if (/^(ArrowLeft|PageUp)$/.test(e.key)) { e.preventDefault(); idz(-1); } };
    if (o.miejsce !== undefined) zakladki.set(id, o.miejsce); addEventListener('keydown', klaw); uloz();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (zywa) uloz(); });
    if (k === 0) setTimeout(function () { if (zywa && k === 0) idz(1); }, o.spokoj() ? 0 : 620);
    return { uloz: uloz, idz: idz, miejsce: function () { return zakladki.get(id); }, zamknij: function () { zywa = false; if (leci) leci.cancel(); removeEventListener('keydown', klaw); K.remove(); podSpodem.forEach(function (e) { e.removeAttribute('tabindex'); }); ukryj(stopka, false); [sub, foto].filter(Boolean).forEach(function (x) { ukryj(x, false); }); art.classList.remove('w-ksiazce'); } };
  }
  return { otworz: otworz };
})();
