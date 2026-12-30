// YKS Rotam — Plan, Aralıklı Tekrar, Rank ve Sıra Tahmin Motoru
// Saf fonksiyonlar; DOM veya localStorage içermez. Tarihler 'YYYY-AA-GG' biçimindedir.

const TYT_GUN = '2027-06-19', AYT_GUN = '2027-06-20';
const BASLANGIC = '2026-12-31', BLOK = 50, KISA_DK = 80;

const gunEkle = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const haftaGunu = d => new Date(d + 'T12:00:00Z').getUTCDay(); // 0:Paz, 1:Pzt, 2:Sal, 3:Çar, 4:Per, 5:Cum, 6:Cmt
const gunFarki = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5);
const haftaBasi = d => gunEkle(d, -((haftaGunu(d) + 6) % 7));

const VARSAYILAN = {
  hedefId: 'tju-ceng',     // Varsayılan TJÜ Bilgisayar (25.642); EE (22.288) vb. seçilebilir
  tema: 'koyu',            // 'koyu' (Gece Mürekkebi) veya 'acik' (Washi Manga Kağıdı)
  basDershane: '14:30',    // Pzt-Sal-Çar dershane sonrası başlangıç
  basSerbest: '09:30',     // Cum-Cmt-Paz kütüphane başlangıç
  basDeneme: '10:00',      // Perşembe dershane deneme saati
  cikis: '09:00',          // Serbest günlerde kapıdan çıkış hedefi
  pazarTatil: 0,           // 0: Pazar 3 saat tekrar/ödev, 1: Pazar tam tatil
  paragrafHerGun: 0,       // 0: Gün aşırı 25 dk paragraf/branş, 1: Her ders günü
  not: 88                  // OBP / Diploma notu
};

/* Kademeli Süre Sistemi:
   Kullanıcı başlangıçta 3-4 saate adapte:
   - Dershane günleri (Pzt, Sal, Çar): 200 dk (3 sa 20 dk) -> tavan 260 dk
   - Serbest kütüphane günleri (Cum, Cmt): 250 dk (4 sa 10 dk) -> tavan 420 dk (7 saat)
   - Pazar (Tekrar & Ödev): 180 dk (3 sa) -> tavan 250 dk
   - Perşembe (Deneme + Analiz + Yanlış): ~260 dk
   Zümrüt (%80) veya üstü biten her 2 haftada bir kademe (0..4) +1 artar. Tutturulmayan hafta düşürmez, bekletir. */
const KADEME_DK = {
  dershane: [200, 210, 230, 250, 260],
  serbest:  [250, 300, 350, 390, 420],
  pazar:    [180, 200, 220, 240, 250],
  deneme:   [260, 260, 275, 285, 300]
};
const IYI_HAFTA = 2, MAX_KADEME = 4;

const ilkPzt = a => {
  const b = a?.yeni || BASLANGIC;
  return haftaGunu(b) === 1 ? b : gunEkle(b, (8 - haftaGunu(b)) % 7);
};

function seviye(d, a = {}) {
  const ilk = ilkPzt(a);
  if (d < ilk) return [0, 0];
  const k = Object.keys(a).filter(x => x.startsWith('lv:') && x.slice(3) <= d).sort().at(-1);
  const [lv, n] = k ? a[k] : [0, 0];
  const gecenHafta = Math.max(0, Math.floor(gunFarki(k ? k.slice(3) : ilk, d) / 7));
  const top = n + gecenHafta;
  return [Math.min(MAX_KADEME, lv + Math.floor(top / IYI_HAFTA)), top % IYI_HAFTA];
}

function gunTuru(d, a = {}) {
  if (d === TYT_GUN) return 'tyt';
  if (d === AYT_GUN) return 'ayt';
  if (d > AYT_GUN) return 'bitti';
  if (d === gunEkle(TYT_GUN, -1)) return 'dinlen';
  if (d >= gunEkle(TYT_GUN, -12)) return 'son';
  const g = haftaGunu(d);
  if (g === 4) return 'deneme'; // Perşembe 10:00 dershane denemesi
  if (g === 0) return (+a.pazarTatil) ? 'tatil' : 'pazar';
  if (g >= 1 && g <= 3) return 'dershane'; // Pzt, Sal, Çar 08-13 dershane
  return 'serbest'; // Cuma, Cumartesi tam kütüphane günü
}

function gunlukDk(d, a = {}) {
  const tur = gunTuru(d, a);
  if (!KADEME_DK[tur]) return tur === 'son' ? (gunFarki(d, TYT_GUN) <= 2 ? 150 : 280) : 0;
  const [lv] = seviye(d, a);
  return KADEME_DK[tur][lv];
}

// Perşembe denemesi: varsayılan olarak 3 haftada 2 TYT, 1 AYT (Mart'tan sonra 1 TYT, 1 AYT dönüşümlü).
// Kullanıcı o güne özel 'denemeTur:{tarih:"ayt"|"tyt"}' seçtiyse o geçerlidir!
function aytDenemeMi(d, a = {}) {
  const ozel = a?.denemeTur?.[d];
  if (ozel) return ozel === 'ayt';
  if (haftaGunu(d) !== 4) return haftaGunu(d) === 6 && d >= gunEkle(TYT_GUN, -12);
  const w = Math.max(0, Math.floor(gunFarki('2027-01-01', d) / 7));
  return d >= '2027-03-01' ? (w % 2 === 1) : (w % 3 === 2);
}

/* Konuları 40-55 dakikalık yapılabilir parçalara böler:
   vdk > 0 ise önce YouTube konu/tekrar parçaları, hemen arkasından soru bankası parçaları gelir. */
function isler(units, hz = {}) {
  const q = {};
  for (const u of units) {
    const l = (q[u.s] ??= []);
    const vKat = hz[u.s + 'v'] || 1, qKat = hz[u.s + 'q'] || 1;
    const vPar = u.vdk > 0 ? Math.max(1, Math.round(u.vdk / 45)) : 0;
    const qPar = Math.max(1, Math.round(u.p / 45));
    const vAdim = vPar ? Math.round(u.vdk / vPar / 5) * 5 : 0;
    const qAdim = Math.round(u.p / qPar / 5) * 5;
    let qEklenen = 0;
    for (let i = 0; i < vPar; i++) {
      const ham = i < vPar - 1 ? vAdim : Math.max(20, u.vdk - vAdim * (vPar - 1));
      l.push({
        id: `${u.id}:v${i + 1}`, u: u.id, s: u.s, t: 'video',
        no: i + 1, kac: vPar, ham, dk: Math.max(15, Math.round(ham * vKat)),
        yt: u.yt
      });
      // Her konu videosunun arkasına orantılı soru bloğu girsin
      const hedefQ = Math.floor(((i + 1) / vPar) * qPar);
      while (qEklenen < hedefQ) {
        qEklenen++;
        const qHam = qEklenen < qPar ? qAdim : Math.max(25, u.p - qAdim * (qPar - 1));
        l.push({
          id: `${u.id}:s${qEklenen}`, u: u.id, s: u.s, t: 'soru',
          no: qEklenen, kac: qPar, ham: qHam, dk: Math.max(20, Math.round(qHam * qKat))
        });
      }
    }
    while (qEklenen < qPar) {
      qEklenen++;
      const qHam = qEklenen < qPar ? qAdim : Math.max(25, u.p - qAdim * (qPar - 1));
      l.push({
        id: `${u.id}:s${qEklenen}`, u: u.id, s: u.s, t: 'soru',
        no: qEklenen, kac: qPar, ham: qHam, dk: Math.max(20, Math.round(qHam * qKat))
      });
    }
  }
  return q;
}

function harcanan(olcum = {}, d, elle = true) {
  const g = {}, o = {};
  for (const k in olcum) {
    const z = k.startsWith('z:');
    if (olcum[k] && (z || (elle && k.startsWith('p:'))) && k.slice(2, 12) < d) {
      const a = k.slice(2);
      g[a] = Math.max(g[a] || 0, z ? ((+olcum[k][0] || 0) + (+olcum[k][1] || 0)) / 6e4 : +olcum[k]);
    }
  }
  for (const a in g) o[a.slice(11)] = (o[a.slice(11)] || 0) + g[a];
  return o;
}

const kalanIs = (i, h = {}) => Math.max(Math.min(10, i.dk), Math.round(i.dk - (h[i.id] || 0)));

/* Soru Defteri (Kitapta yapılamayan soru: ertesi gün + 10 gün sonra) */
const DEFTER_ARA = [1, 10], DEFTER_TAVAN = 10, DEFTER_DK = 4, COZ_TAVAN = 8;
const defterHal = (x, d) => x.eski?.g === d ? x.eski : x;
const defterGun = h => h.f > 2 || h.k >= DEFTER_ARA.length ? null : gunEkle(h.son, DEFTER_ARA[h.k]);

function defterBekleyen(analiz, d) {
  const l = Object.entries(analiz || {})
    .filter(([, x]) => x && x.d)
    .map(([id, x]) => { const h = defterHal(x, d); return [id, x, h.k, defterGun(h)]; })
    .filter(x => x[3] && x[3] <= d);
  return l.sort((a, b) => a[2] - b[2] || a[3].localeCompare(b[3]) || a[0].localeCompare(b[0], 'tr', { numeric: true })).map(x => [x[0], x[1]]);
}

function defterListe(analiz, d, tavan = DEFTER_TAVAN) {
  const n = {};
  return defterBekleyen(analiz, d).slice(0, tavan)
    .map(x => [n[x[1].u] = (n[x[1].u] || 0) + 1, x])
    .sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

const cozListe = (net, analiz, d) => Object.entries(analiz || {})
  .filter(([, x]) => x && !x.d && net?.[x.dn] && (x.yaz || x.dn.slice(0, 10)) < d && (!x.son || x.coz === d))
  .sort((a, b) => a[1].dn.localeCompare(b[1].dn) || a[0].localeCompare(b[0], 'tr', { numeric: true }))
  .slice(0, COZ_TAVAN);

const gunDefter = (net, analiz, d) => defterListe(analiz, d, Math.max(2, DEFTER_TAVAN - cozListe(net, analiz, d).length));

function defterCevap(x, yapti, d) {
  const { k, f, son } = defterHal(x, d);
  const ilk = !k && !f ? { ilk: yapti ? 1 : 0, ig: d } : {};
  return { ...x, ...ilk, k: yapti ? k + 1 : 0, f: yapti ? f : f + 1, son: d, eski: { g: d, k, f, son } };
}

/* Haftalık Şablonlar:
   TYT 75-83, AYT 30-40 olduğu için blokların ~%68'i AYT + Geometri, ~%32'si TYT tekrar/tarama (özellikle TYT Kimya YouTube tekrarı).
   Dershane günleri (3-4 blok), Serbest kütüphane günleri (5+ blok). */
const DERSHANE_SABLON = [
  [['amat', 2], ['kim', 1]],          // AYT Mat + TYT Kimya konu tekrarı
  [['amat', 1], ['afiz', 1], ['geo', 1]], // AYT Mat + AYT Fizik + Geometri
  [['akim', 1], ['abiy', 1], ['mat', 1]], // AYT Kimya + AYT Biyoloji + TYT Mat Hız
  [['amat', 2], ['fiz', 1]],          // AYT Mat + TYT Fizik
  [['afiz', 1], ['akim', 1], ['geo', 1]], // AYT Fen + Geometri
  [['amat', 1], ['abiy', 1], ['biy', 1]]  // AYT Mat + Biyoloji
];

const SERBEST_SABLON = [
  [['amat', 2], ['akim', 1], ['afiz', 1], ['kim', 1]],
  [['amat', 2], ['geo', 1], ['abiy', 1], ['mat', 1]],
  [['amat', 2], ['afiz', 1], ['akim', 1], ['tur', 1]],
  [['amat', 1], ['geo', 1], ['akim', 1], ['abiy', 1], ['fiz', 1]]
];

// Yedek ders geçiş sırası (bir dersin tüm üniteleri biterse hangisine devretsin)
const YEDEK_SIRA = {
  kim: ['akim', 'amat'],
  fiz: ['afiz', 'amat'],
  biy: ['abiy', 'akim'],
  tur: ['mat', 'geo'],
  mat: ['amat', 'geo'],
  geo: ['amat', 'afiz'],
  abiy: ['akim', 'afiz', 'amat'],
  akim: ['afiz', 'amat', 'abiy'],
  afiz: ['amat', 'akim', 'abiy'],
  amat: ['afiz', 'akim', 'geo']
};

function paragrafGunuMu(d, a, net, bugun) {
  if (+a.paragrafHerGun) return true;
  // Son TYT denemelerinde Türkçe 32 altıysa her ders günü paragraf/branş koy
  const l = Object.entries(net || {}).filter(([k, n]) => n && !k.endsWith(':ayt') && k < bugun).sort((x, y) => x[0] < y[0] ? 1 : -1).slice(0, 3);
  if (l.length && l.reduce((t, [, n]) => t + (+n.t || 0), 0) / l.length < 32) return true;
  return gunFarki(BASLANGIC, d) % 2 === 0;
}

const ARTIK = 10, EK_SORU = 30;
const DERS_KODLARI = ['amat', 'afiz', 'akim', 'abiy', 'geo', 'kim', 'mat', 'fiz', 'biy', 'tur'];

function plan(units, durum, bugun, bitis = AYT_GUN) {
  const a = { ...VARSAYILAN, ...durum.ayar };
  const done = durum.done || {}, oc = durum.olcum || {}, odevMap = durum.odev || {};
  const q = isler(units);
  const harc = harcanan(oc, bugun);
  for (const s of DERS_KODLARI) q[s] ??= [];

  // Bitmiş işleri çıkar, yarım kalanları öne al
  for (const s of DERS_KODLARI) {
    q[s] = q[s].filter(i => !(done[i.id] && done[i.id] < bugun)).map(i => ({ ...i, kal: kalanIs(i, harc) }));
    q[s] = [...q[s].filter(i => i.kal < i.dk), ...q[s].filter(i => i.kal >= i.dk)];
  }

  // Konu sonu 0-9 doğru ("oturmadı") işaretlenenlere 30 dk ek soru
  for (const u of units) {
    const zId = u.id + ':z1';
    if (done[zId] === bugun || (!done[zId] && oc['k:' + u.id] === 0)) {
      const x = { id: zId, u: u.id, s: u.s, t: 'soru', dk: EK_SORU, ham: EK_SORU, no: 1, kac: 1, ek: 1 };
      q[u.s].unshift({ ...x, kal: kalanIs(x, harc) });
    }
  }

  // Aktif dershane ödevleri: silinmemiş, bugünden önce bitmemiş olanlar son gününe göre sıralı
  const odevKuyruk = Object.values(odevMap)
    .filter(o => o && !o.sil && !(done['o:' + o.id] && done['o:' + o.id] < bugun))
    .sort((x, y) => (x.sonGun || '9999').localeCompare(y.sonGun || '9999') || x.id.localeCompare(y.id))
    .map(o => ({ ...o, kal: Math.max(15, +o.dk || 45) }));

  const tikli = (d, ad) => d === bugun && Object.keys(done).find(k => done[k] && k.startsWith(`r:${d}:${ad}`));
  const rutin = (d, ad, s, dk) => {
    const e = tikli(d, ad), n = (e || '').split(':')[3];
    return { s, rutin: ad, isler: [{ id: e || `r:${d}:${ad}:${dk}`, s, t: 'rutin', ad, dk: +n || dk }] };
  };

  let dSira = 0, sSira = 0;
  for (let d = a.yeni || BASLANGIC; d < bugun; d = gunEkle(d, 1)) {
    const t = gunTuru(d, a);
    if (t === 'dershane') dSira++;
    else if (t === 'serbest') sSira++;
  }

  const gunler = [];
  for (let d = bugun; d <= bitis; d = gunEkle(d, 1)) {
    const tur = gunTuru(d, a), b = [], kutu = [], gunde = new Set();
    const kisa = !!durum.kisa?.[d] && ['dershane', 'serbest', 'pazar'].includes(tur);
    const M = kisa ? KISA_DK : gunlukDk(d, a);
    const topla = l => l.reduce((t, i) => t + i.dk, 0);

    const bolum = (id, dk, l, opt) => {
      const gecerli = l.filter(x => x && x.isler && x.isler.length);
      if (!gecerli.length) return;
      for (const x of gecerli) x.k = id;
      b.push(...gecerli);
      kutu.push({ id, s: gecerli[0].s, dk: gecerli.reduce((t, x) => t + topla(x.isler), 0), ...opt });
    };

    // Bugünün soru defteri + deneme yanlışları
    const ilkDefter = () => {
      if (d !== bugun || kisa) return [];
      const tk = tikli(d, 'defter');
      const say = cozListe(durum.net, durum.analiz, d).length + gunDefter(durum.net, durum.analiz, d).length;
      const dk = tk ? (+tk.split(':')[3] || 20) : Math.min(40, say * DEFTER_DK);
      return dk >= 4 ? [rutin(d, 'defter', 'tek', dk)] : [];
    };

    // Dershane ödevlerinden bugüne pay ayır (günde en fazla 1-2 ödev bloğu, diğer dersleri boğmasın)
    const odevAl = (maxDk) => {
      const alinan = [];
      let kalan = maxDk;
      while (kalan >= 20 && odevKuyruk.length) {
        const o = odevKuyruk[0];
        if (o.ekGun && o.ekGun > d) break;
        const dk = o.kal;
        if (dk > kalan + 15 && alinan.length > 0) break;
        odevKuyruk.shift();
        const isId = 'o:' + o.id;
        alinan.push({
          s: o.s || 'amat',
          odev: o,
          isler: [{ id: isId, s: o.s || 'amat', t: 'odev', odevId: o.id, baslik: o.baslik, kaynak: o.kaynak, sonGun: o.sonGun, dk }]
        });
        kalan -= dk;
      }
      return alinan;
    };

    // İlgili dersten sıradaki konu/soru işini çek; bittiyse yedek derse veya branş taramasına geç
    const dersDoldur = (hedefDers, butceDk, ekTag = '') => {
      let kal = butceDk;
      const parcalar = [];
      const adaylar = [hedefDers, ...(YEDEK_SIRA[hedefDers] || []), ...DERS_KODLARI];
      while (kal >= 20) {
        const secilen = adaylar.find(s => q[s]?.some(x => !gunde.has(x.id)));
        if (!secilen) {
          // Tüm konular bittiyse branş denemesi / genel soru taraması ver
          const bransId = `brans:${hedefDers}:${d}:${ekTag || parcalar.length}:${kal}`;
          const eski = d === bugun && Object.keys(done).find(x => x.startsWith(`brans:${hedefDers}:${d}:`));
          parcalar.push({
            s: hedefDers,
            isler: [{ id: eski || bransId, s: hedefDers, t: 'brans', dk: kal }],
            ...(ekTag && { ek: 1 })
          });
          kal = 0;
          break;
        }
        const i = q[secilen].find(x => !gunde.has(x.id));
        const sigar = i.kal <= kal + ARTIK;
        const dk = sigar ? i.kal : kal;
        gunde.add(i.id);
        const isKaydi = { ...i, dk, tam: i.dk, ...(!sigar && { yarim: 1 }) };
        i.kal -= dk;
        kal -= dk;
        if (i.kal <= 0) q[secilen].splice(q[secilen].indexOf(i), 1);
        const son = parcalar.at(-1);
        if (son && son.u === i.u) son.isler.push(isKaydi);
        else parcalar.push({ s: i.s, u: i.u, isler: [isKaydi], ...(ekTag && { ek: 1 }) });
      }
      return parcalar;
    };

    if (kisa) {
      // Zor günde 80 dk: 1 AYT Mat / Ödev + 25 dk Paragraf/Tekrar
      const od = odevAl(55);
      if (od.length) bolum('kisa1', topla(od[0].isler), od);
      else bolum('kisa1', 55, dersDoldur('amat', 55));
      bolum('kisa2', 25, [rutin(d, 'paragraf', 'tur', 25)]);
    } else if (tur === 'deneme') {
      // Perşembe: 10:00 Dershane Denemesi + Akşam Kör Tur Analizi + Yanlış Defteri
      const ayt = aytDenemeMi(d, a);
      const ad = ayt ? 'aytdeneme' : 'deneme';
      const sinavDk = ayt ? 180 : 165;
      bolum('den', sinavDk, [rutin(d, ad, 'den', sinavDk)], { sinav: 1 });
      bolum('analiz', 50, [rutin(d, 'analiz', 'den', 50)]);
      const kalan = Math.max(35, M - sinavDk - 50);
      bolum('yanlis', kalan, [rutin(d, 'yanlis', 'tek', kalan)]);
    } else if (tur === 'son') {
      // Son 12 gün: deneme + analiz + yanlış + tekrar
      const g = haftaGunu(d);
      const ad = gunFarki(d, TYT_GUN) <= 2 ? null : (g === 2 || g === 5 ? 'aytdeneme' : g === 1 || g === 4 ? 'deneme' : null);
      if (ad) {
        const dk = ad === 'deneme' ? 165 : 180;
        bolum('den', dk, [rutin(d, ad, 'den', dk)], { sinav: 1 });
        bolum('analiz', 50, [rutin(d, 'analiz', 'den', 50)]);
        bolum('yanlis', 45, [rutin(d, 'yanlis', 'tek', 45)]);
      } else {
        const def = ilkDefter();
        if (def.length) bolum('def', def[0].isler[0].dk, def);
        bolum('yanlis', 100, [rutin(d, 'yanlis', 'tek', 100)]);
        bolum('tur', 25, [rutin(d, 'paragraf', 'tur', 25)]);
        bolum('tek', 50, [rutin(d, 'tekrar45', 'tek', 50)]);
      }
    } else if (tur === 'pazar') {
      // Pazar (3 saat başlangıç): Önce bitmeyen dershane ödevleri + Haftalık Tekrar/Kasa + AYT Matematik
      const def = ilkDefter();
      let butce = M;
      if (def.length) { bolum('def', def[0].isler[0].dk, def); butce -= def[0].isler[0].dk; }
      const od = odevAl(Math.min(100, butce - 80));
      if (od.length) { const odk = od.reduce((t, x) => t + topla(x.isler), 0); bolum('odev', odk, od); butce -= odk; }
      const tekDk = 45;
      const matButce = Math.max(45, butce - tekDk);
      bolum('amat', matButce, dersDoldur('amat', matButce));
      bolum('tek', tekDk, [rutin(d, 'tekrar45', 'tek', tekDk)]);
    } else if (tur === 'dershane' || tur === 'serbest') {
      // Ana çalışma günleri
      let butce = M;
      const def = ilkDefter();
      if (def.length) { bolum('def', def[0].isler[0].dk, def); butce -= def[0].isler[0].dk; }

      const prVar = tikli(d, 'paragraf') || paragrafGunuMu(d, a, durum.net, bugun);
      const prDk = prVar ? 25 : 0;
      const tekDk = tur === 'serbest' ? 30 : 20;
      butce -= (prDk + tekDk);

      // Dershane ödevi varsa ilk bloğu ona ver
      const od = odevAl(tur === 'serbest' ? 90 : 60);
      if (od.length) {
        const odk = od.reduce((t, x) => t + topla(x.isler), 0);
        bolum('odev', odk, od);
        butce -= odk;
      }

      // Şablondan ders ağırlıklarını al ve kalan bütçeye orantılı dağıt
      const sab = tur === 'dershane'
        ? DERSHANE_SABLON[dSira++ % DERSHANE_SABLON.length]
        : SERBEST_SABLON[sSira++ % SERBEST_SABLON.length];
      const topBirim = sab.reduce((t, [, w]) => t + w, 0);
      let dagitilan = 0;
      sab.forEach(([s, w], idx) => {
        const pay = idx === sab.length - 1
          ? Math.max(0, butce - dagitilan)
          : Math.round((butce * w / topBirim) / 5) * 5;
        dagitilan += pay;
        if (pay >= 25) bolum(`${s}_${idx}`, pay, dersDoldur(s, pay));
      });

      if (prVar) bolum('paragraf', 25, [rutin(d, 'paragraf', 'tur', 25)]);
      bolum('tek', tekDk, [rutin(d, tekDk >= 35 ? 'tekrar45' : 'tekrar', 'tek', tekDk)]);
    }

    // "Bir görev daha" (+50 dk ek bloklar)
    const ekSay = !kisa && ['dershane', 'serbest', 'pazar', 'deneme', 'son'].includes(tur) ? (durum.ek?.[d] || 0) : 0;
    const ekRotasyon = ['amat', 'akim', 'afiz', 'geo', 'abiy'];
    for (let e = 0; e < ekSay; e++) {
      const s = ekRotasyon[(gunFarki(BASLANGIC, d) + e) % ekRotasyon.length];
      bolum('ek' + e, BLOK, dersDoldur(s, BLOK, 'ek' + e));
    }

    for (const x of b) x.dk = topla(x.isler);
    gunler.push({ d, tur, b, kutu, dk: topla(b) });
  }
  return gunler;
}

// Günün 50 dakikalık blok ve mola çizelgesi
function bloklar(g) {
  const o = g.kutu.flatMap(x => x.sinav
    ? [{ k: x.id, s: x.s, dk: x.dk, sinav: 1 }]
    : Array.from({ length: Math.max(1, Math.ceil(x.dk / BLOK)) }, (_, i) => ({
        k: x.id, s: x.s, dk: Math.min(BLOK, x.dk - i * BLOK)
      })).filter(p => p.dk >= 10)
  );
  o.forEach((b, i) => {
    b.mola = i === o.length - 1 ? 0 : b.sinav ? 25 : (i === 2 && o.length >= 5 ? 20 : 10);
  });
  return o;
}

/* Aralıklı Konu Tekrarı: 0-9 doğru -> [1,4,10,30], 10-14 -> [3,10,30], 15-20 -> [10,30] */
const ARALAR = [[1, 4, 10, 30], [3, 10, 30], [10, 30]];
const tekrarSay = dk => Math.max(2, Math.round(dk / 8));

function tekrarlar(units, done, d, olcum = {}, n = 3) {
  const q = isler(units), kuyruk = [];
  for (const u of units) {
    const l = q[u.s].filter(i => i.u === u.id);
    if (!l.length || !l.every(i => done[i.id])) continue;
    const son = l.map(i => done[i.id].slice(0, 10)).sort().at(-1);
    for (const x of ARALAR[olcum['k:' + u.id] ?? 1]) kuyruk.push([gunEkle(son, x), u]);
  }
  kuyruk.sort((a, b) => a[0].localeCompare(b[0]));
  const cek = (g, k, yapilan) => {
    const o = yapilan ? units.filter(u => yapilan.split(' ').includes(u.id)) : [];
    if (!yapilan) for (const [f, u] of kuyruk) if (f <= g && !o.includes(u) && o.length < k) o.push(u);
    for (let i = kuyruk.length; i--;) if (kuyruk[i][0] <= g && o.includes(kuyruk[i][1])) kuyruk.splice(i, 1);
    return o;
  };
  for (const k of Object.keys(done).filter(k => /^r:[^:]+:tekrar(45)?(:\d+)?$/.test(k) && done[k] && k.slice(2, 12) < d).sort()) {
    const [, g, , dk] = k.split(':');
    cek(g, tekrarSay(+dk || 25), olcum['t:' + k]);
  }
  return cek(d, n);
}

/* Rank Sistemi — Japon Akademi / Samuray Rütbeleri */
// [Türkçe Ad, Japonca Damga, haftalık hedef oranı, hedef üstü ek dk]
const RANK = [
  ['Başlangıç', '初心', 0, 0],
  ['Çırak', '見習', 0.25, 0],
  ['Gezgin', '旅人', 0.45, 0],
  ['Odak', '集中', 0.65, 0],
  ['Zümrüt Kalkan', '翡翠', 0.80, 0],
  ['Kızıl Mühür', '朱印', 0.90, 0],
  ['Tam İsabet', '皆伝', 1.00, 0],
  ['Yıldırım', '雷神', 1.00, 250],
  ['Gōkaku Ustası', '合格', 1.00, 420]
];

function gunHedefi(d, ayar = {}) {
  if (d < (ayar.yeni || BASLANGIC)) return 0;
  const a = { ...VARSAYILAN, ...ayar }, tur = gunTuru(d, a);
  const dk = gunlukDk(d, a);
  if (!dk) return 0;
  // Kütüphane serbest günlerinde kapı+kütüphane (+20 puan), dershane günlerinde masa tiki (+10 puan)
  const yolPuan = tur === 'serbest' || tur === 'pazar' ? 20 : 10;
  return dk + yolPuan;
}

const haftaHedefi = (pz, ayar) => [0, 1, 2, 3, 4, 5, 6].reduce((t, i) => t + gunHedefi(gunEkle(pz, i), ayar), 0);

function isPuani(id, g, ayar, isMap, odevMap = {}) {
  if (isMap[id]) return isMap[id].dk;
  if (id.startsWith('o:')) return +(odevMap[id.slice(2)]?.dk) || 45;
  const [t, , ad, dk] = id.split(':');
  if (t === 'y') return 10;
  if (ad === 'z1' || id.endsWith(':z1')) return EK_SORU;
  if (t === 'r') return +dk || 30;
  if (t === 'brans') return +id.split(':').at(-1) || 50;
  return 0;
}

function haftaPuanlari(done, ayar, isMap, odevMap = {}) {
  const o = {};
  for (const id in done) {
    const g = done[id];
    if (g && !String(g).endsWith('t')) {
      const p = haftaBasi(g.slice(0, 10));
      o[p] = (o[p] || 0) + isPuani(id, g, ayar, isMap, odevMap);
    }
  }
  return o;
}

const rankEsik = (i, hedef) => {
  const [, , oran, ek] = RANK[i];
  return Math.max(0, Math.ceil(hedef * oran - 1e-6) + (oran === 1 && !ek ? -15 : ek));
};
const rankNo = (puan, hedef) => hedef ? RANK.filter((_, i) => puan >= rankEsik(i, hedef)).length - 1 : 0;

function seviyeYaz(done, ayar, isMap, odevMap, bugun) {
  const hp = haftaPuanlari(done, ayar, isMap, odevMap), o = {};
  for (let w = ilkPzt(ayar); w <= haftaBasi(bugun); w = gunEkle(w, 7)) {
    if (!ayar['lv:' + w]) {
      const a = { ...ayar, ...o }, g = gunEkle(w, -7);
      if (w === ilkPzt(ayar)) { o['lv:' + w] = [0, 0]; continue; }
      const [lv, n] = seviye(g, a);
      const ok = rankNo(hp[g] || 0, haftaHedefi(g, a)) >= 4 ? 1 : 0;
      const t = n + ok;
      o['lv:' + w] = t < IYI_HAFTA ? [lv, t] : [Math.min(MAX_KADEME, lv + 1), 0];
    }
  }
  return o;
}

/* Sıra ve Hedef Çizgisi:
   2025-2026 SAY Mühendislik (20k - 110k) noktalarına kalibre edilmiş log-lineer sıra modeli:
   - 88 TYT, 67 AYT -> ~22.3k (TJÜ EE)
   - 86 TYT, 65.5 AYT -> ~25.6k (TJÜ Bilgisayar)
   - 85 TYT, 61 AYT -> ~36.9k (TJÜ Malzeme / Ankara Bilgisayar)
   - 79 TYT, 35 AYT (bugünkü başlangıç) -> ~125k */
const siraTahmin = (tyt, ayt) => Math.max(1500, Math.exp(14.185 - 0.0205 * tyt - 0.0352 * ayt));

// Kullanıcının başlangıç çizgisi (79 TYT, 35 AYT -> 88 TYT, 66.5 AYT)
const CIZGI = [
  ['2026-12-31', 79, 35],
  ['2027-02-01', 81, 41],
  ['2027-03-01', 83, 48],
  ['2027-04-01', 85, 55],
  ['2027-05-01', 86.5, 61],
  ['2027-06-01', 87.5, 65],
  ['2027-06-19', 88, 66.5]
];

function cizgi(d, n) {
  const i = CIZGI.findIndex(x => x[0] >= d);
  if (i < 1) return CIZGI.at(i < 0 ? -1 : 0)[n];
  const [a, b] = [CIZGI[i - 1], CIZGI[i]];
  return a[n] + (b[n] - a[n]) * gunFarki(a[0], d) / Math.max(1, gunFarki(a[0], b[0]));
}

function ozet(gunler) {
  let sonKonuGun = null, aytDk = 0, tytDk = 0, yeniDk = 0;
  for (const g of gunler) {
    for (const b of g.b) {
      for (const i of b.isler) {
        if (i.t === 'video' || i.t === 'soru') { sonKonuGun = g.d; yeniDk += i.dk; }
        if (['amat', 'afiz', 'akim', 'abiy', 'geo'].includes(i.s)) aytDk += i.dk;
        else if (['mat', 'fiz', 'kim', 'biy', 'tur'].includes(i.s)) tytDk += i.dk;
      }
    }
  }
  return { sonKonuGun, aytSaat: Math.round(aytDk / 60), tytSaat: Math.round(tytDk / 60), yeniDk };
}

// Tempo simülasyonu: haftalık rank oranına göre sınava kadar kaç saat AYT/TYT birikir ve sıra ne olur
function tempoTahmin(gunler, oran, ekHaftalikDk, bazTyt, bazAyt, obpKat = 1) {
  let aytDk = 0, tytDk = 0;
  const haftaSay = Math.max(1, gunler.length / 7);
  for (const g of gunler) {
    for (const b of g.b) {
      for (const i of b.isler) {
        if (i.t === 'rutin' && ['deneme', 'aytdeneme'].includes(i.ad)) continue;
        if (['amat', 'afiz', 'akim', 'abiy', 'geo'].includes(i.s)) aytDk += i.dk * oran;
        else tytDk += i.dk * oran;
      }
    }
  }
  aytDk += ekHaftalikDk * haftaSay * 0.75;
  tytDk += ekHaftalikDk * haftaSay * 0.25;
  const aytSaat = aytDk / 60, tytSaat = tytDk / 60;
  // 35 AYT'den sonra her ~9-13 saat odaklanmış AYT çalışması +1 AYT neti getirir (72'ye yaklaştıkça doygunluk)
  const aytIyi = Math.min(75, bazAyt + (75 - bazAyt) * (1 - Math.exp(-aytSaat / 290)));
  const aytKotu = Math.min(73, bazAyt + (73 - bazAyt) * (1 - Math.exp(-aytSaat / 410)));
  const tytIyi = Math.min(102, bazTyt + (102 - bazTyt) * (1 - Math.exp(-tytSaat / 210)));
  const tytKotu = Math.min(96, bazTyt + (96 - bazTyt) * (1 - Math.exp(-tytSaat / 310)));
  const iyi = siraTahmin(tytIyi, aytIyi) * obpKat;
  const kotu = siraTahmin(tytKotu, aytKotu) * obpKat;
  return {
    aytSaat: Math.round(aytSaat),
    tytSaat: Math.round(tytSaat),
    iyi: Math.round(iyi),
    kotu: Math.round(kotu),
    orta: Math.round(Math.sqrt(iyi * kotu)),
    hedefNet: [Math.round((tytIyi + tytKotu) / 2 * 10) / 10, Math.round((aytIyi + aytKotu) / 2 * 10) / 10]
  };
}

/* Yol Haritası Durakları */
function duraklar(units, done, gunler, bugun, olcum = {}) {
  const q = isler(units), harc = harcanan(olcum, bugun), son = {}, l = [];
  for (const g of gunler) for (const b of g.b) for (const i of b.isler) if (i.u) son[i.u] = g.d;
  for (const u of units) {
    const x = q[u.s].filter(i => i.u === u.id);
    const biten = x.filter(i => done[i.id]);
    const ok = biten.length === x.length;
    const yapilan = biten.reduce((t, i) => t + i.dk, 0);
    const kalan = x.reduce((t, i) => t + (done[i.id] ? 0 : kalanIs(i, harc)), 0);
    l.push({
      id: u.id, tur: 'konu', s: u.s, ad: u.n, ok,
      d: ok ? biten.map(i => done[i.id].slice(0, 10)).sort().at(-1) : (son[u.id] || null),
      yapilan, kalan
    });
  }
  l.sort((a, b) => b.ok - a.ok || (a.d || TYT_GUN).localeCompare(b.d || TYT_GUN));
  l.push({ id: 'tyt', tur: 'sinav', s: 'den', ad: 'TYT · 19 Haziran', ok: bugun > TYT_GUN, d: TYT_GUN, yapilan: 0, kalan: 0 });
  l.push({ id: 'ayt', tur: 'sinav', s: 'den', ad: 'AYT · 20 Haziran (TJÜ)', ok: bugun > AYT_GUN, d: AYT_GUN, yapilan: 0, kalan: 0 });
  const n = l.findIndex(x => !x.ok);
  const yarim = l.filter(x => !x.ok).reduce((t, x) => t + x.yapilan, 0);
  return {
    l,
    n: n < 0 ? l.length : n,
    yer: n < 0 ? l.length - 1 : n - 1 + Math.min(0.88, yarim / (yarim + 90))
  };
}

/* Deneme Analizi & Soru Kasası (3-10-30 gün) */
const KASA_GUN = [3, 10, 30];
const kasaGunu = x => gunEkle(x.son, KASA_GUN[x.kutu]);
const kasaBekleyen = (net, analiz, d) => Object.entries(analiz || {})
  .filter(([, x]) => x && !x.d && net?.[x.dn] && x.son && x.kutu < 3 && kasaGunu(x) <= d)
  .sort((a, b) => kasaGunu(a[1]).localeCompare(kasaGunu(b[1])));

function recete(net, analiz) {
  const dn = [...new Set(Object.values(analiz || {}).filter(x => x && !x.d && net?.[x.dn]).map(x => x.dn))].sort().slice(-4);
  const l = Object.values(analiz || {}).filter(x => x && !x.d && dn.includes(x.dn));
  const sebep = {}, konu = {};
  for (const x of l) {
    const s = (sebep[x.r] ??= { n: 0, net: 0 });
    s.n++; s.net += x.y ? 1.25 : 1;
    if (x.u && x.r !== 'sure') (konu[x.u] ??= new Set()).add(x.dn);
  }
  return {
    dn, n: l.length,
    sebep: Object.entries(sebep).sort((a, b) => b[1].net - a[1].net),
    geri: Object.keys(konu).filter(u => konu[u].size > 1).sort((a, b) => konu[b].size - konu[a].size)
  };
}

const toplamNet = n => ['t', 'm', 's', 'f', 'k', 'b'].reduce((u, k) => u + (+n[k] || 0), 0);
const sonDeneme = (net, ayt, n = 4) => Object.entries(net || {})
  .filter(([k, x]) => x && k.endsWith(':ayt') === ayt)
  .sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, n);
const ortalama = (net, ayt, n = 4) => {
  const l = sonDeneme(net, ayt, n);
  return l.length ? l.reduce((t, [, x]) => t + toplamNet(x), 0) / l.length : null;
};
const sapma = (net, ayt) => {
  const l = sonDeneme(net, ayt, 4);
  return l.length ? l.reduce((t, [k, n]) => t + toplamNet(n) - cizgi(k.slice(0, 10), ayt ? 2 : 1), 0) / l.length : null;
};

function rapor(units, olcum, done, d) {
  const bas = gunEkle(d, -6), h = harcanan(olcum, gunEkle(d, 1), false), o = { video: [0, 0], soru: [0, 0], mola: [0, 0] };
  for (const i of Object.values(isler(units)).flat()) {
    const t = done[i.id];
    if (t && t >= bas && !String(t).endsWith('t') && h[i.id] >= i.dk * 0.3) {
      o[i.t][0] += h[i.id]; o[i.t][1] += i.ham;
    }
  }
  for (let g = bas; g <= d; g = gunEkle(g, 1)) for (const [p, x] of olcum['m:' + g] || []) { o.mola[0] += p; o.mola[1] += x; }
  return o;
}

if (typeof module !== 'undefined') {
  module.exports = {
    TYT_GUN, AYT_GUN, BASLANGIC, BLOK, KISA_DK, VARSAYILAN, RANK, ARALAR, KASA_GUN,
    gunEkle, haftaGunu, gunFarki, haftaBasi, seviye, seviyeYaz, gunTuru, gunlukDk, aytDenemeMi,
    isler, harcanan, kalanIs, plan, bloklar, tekrarlar, tekrarSay, ozet,
    gunHedefi, haftaHedefi, isPuani, haftaPuanlari, rankEsik, rankNo,
    siraTahmin, CIZGI, cizgi, tempoTahmin, duraklar,
    defterHal, defterGun, defterBekleyen, defterListe, cozListe, gunDefter, defterCevap,
    kasaGunu, kasaBekleyen, recete, toplamNet, sonDeneme, ortalama, sapma, rapor
  };
}
