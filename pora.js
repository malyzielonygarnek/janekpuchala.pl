(function (W, D) {
  'use strict';
  const OD = [['zima', 1, 7], ['wiosna', 3, 21], ['lato', 6, 22], ['jesien', 9, 23], ['swieta', 12, 6]], DOBA = 864e5;
  const ZWYKLY = { zima: [1, 20], jesien: [10, 10] };
  function naDzien(d) {
    const r = d.getFullYear(), dni = OD.map(q => Date.UTC(r, q[1] - 1, q[2])), dzis = Date.UTC(r, d.getMonth(), d.getDate()), i = dni.filter(x => x <= dzis).length - 1, n = OD.length;
    const od = i < 0 ? Date.UTC(r - 1, OD[n - 1][1] - 1, OD[n - 1][2]) : dni[i], potem = i < n - 1 ? dni[i + 1] : Date.UTC(r + 1, OD[0][1] - 1, OD[0][2]);
    return { nazwa: OD[(i + n) % n][0], dzien: (dzis - od) / DOBA, ile: (potem - od) / DOBA, od: new Date(new Date(od).getUTCFullYear(), new Date(od).getUTCMonth(), new Date(od).getUTCDate(), 12) };
  }
  if (!W) { module.exports = { naDzien: naDzien, OD: OD }; if (require.main === module) console.log(naDzien(process.argv[2] ? new Date(process.argv[2] + 'T12:00') : new Date()).nazwa); return; }
  const jest = n => OD.some(q => q[0] === n), zAdresu = (location.search.match(/[?&]pora=([a-z]+)/) || [])[1], q = location.search.match(/[?&]dzien=(\d{4})-(\d\d)-(\d\d)/); let zPamieci = null; try { zPamieci = sessionStorage.getItem('pora'); } catch (e) {   }
  let data = q ? new Date(+q[1], q[2] - 1, +q[3], 12) : new Date(), T = naDzien(data); const chce = jest(zAdresu) ? zAdresu : !q && jest(zPamieci) ? zPamieci : T.nazwa;
  if (chce !== T.nazwa) { const k = OD.find(q => q[0] === chce), t = naDzien(new Date(data.getFullYear(), k[1] - 1, k[2], 12)), z = ZWYKLY[chce]; data = z ? new Date(t.od.getFullYear(), z[0] - 1, z[1], 12) : new Date(t.od.getFullYear(), t.od.getMonth(), t.od.getDate() + (t.ile >> 1), 12); T = naDzien(data); }
  const PLIKI = ['wiosna', 'lato', 'jesien', 'zima'], s = D.currentScript, wszystkie = !!s && s.hasAttribute('data-wszystkie'), wpisy = {};
  W.Pora = {
    nazwa: T.nazwa, dzien: T.dzien, ile: T.ile, data: data, snieg: T.nazwa === 'swieta' || T.nazwa === 'zima', swieta: T.nazwa === 'swieta',
    naDzien: naDzien, wszystkie: wszystkie, wpisy: wpisy, wpisz: (n, f) => { wpisy[n] = f; },
    obraz: T.nazwa === 'swieta' ? '' : '-' + T.nazwa,
  };
  if (s && s.src && !D.documentElement.classList.contains('zwykla')) (wszystkie ? PLIKI : PLIKI.filter(n => n === T.nazwa)).forEach(n => { D.write('<script src="' + new URL('pora-' + n + '.js' + new URL(s.src).search, s.src) + '"><\/script>'); });
})(typeof window === 'object' ? window : null, typeof document === 'object' ? document : null);
