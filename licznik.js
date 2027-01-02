(function () {
  const KOD = 'janekpuchala';
  let nie = false; try { if (/[?&]niemnie\b/.test(location.search)) localStorage.setItem('skipgc', 't'); if (/[?&]licz\b/.test(location.search)) localStorage.removeItem('skipgc'); nie = localStorage.getItem('skipgc') === 't'; } catch (e) {   }
  const czeka = [], byly = {}; let gotowy = false;
  const licz = function (co) { if (gotowy) window.goatcounter.count(co); else czeka.push(co); };
  const dziala = KOD && !nie && location.hostname === 'janekpuchala.pl';
  window.Licznik = { sala: function (id) { if (!dziala || !id || byly[id]) return; byly[id] = true; licz({ path: 'sala: ' + (id === 'pokoj' ? 'salon' : id === 'naprzeciwko' ? 'projekty' : id), title: 'sala', event: true }); } };
  if (!dziala) return;
  licz({ path: location.pathname + (/^\/en$/.test(location.pathname) && document.documentElement.classList.contains('zwykla') ? '/zwykla' : ''), title: document.title }); window.goatcounter = { no_onload: true, endpoint: 'https://' + KOD + '.goatcounter.com/count' };
  const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.onload = function () { if (!window.goatcounter.count) return; gotowy = true; czeka.splice(0).forEach(licz); }; document.head.append(s);
})();
