// YKS Rotam v2 — Uygulama, Sensei Gemini Rehber, Fotoğraflı Tekrar, Alarm Merkezi ve Odak Sayacı
{
  const $ = s => document.querySelector(s), ekran = $('#ekran');
  const es = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const bugunKi = () => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  };

  const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const tarih = d => d && d < '9000' ? (+d.slice(8, 10) + ' ' + AY[+d.slice(5, 7) - 1]) : '';

  const DERS = {
    amat: 'AYT Matematik', geo: 'Geometri (TYT+AYT)', akim: 'AYT Kimya', afiz: 'AYT Fizik', abiy: 'AYT Biyoloji',
    kim: 'TYT Kimya', mat: 'TYT Matematik', fiz: 'TYT Fizik', biy: 'TYT Biyoloji', tur: 'TYT Türkçe',
    sos: 'TYT Sosyal', den: 'Deneme', tek: 'Tekrar & Kasa', odev: 'Dershane Ödevi'
  };

  const HOCA = {
    amat: 'Eyüp B. / Mert Hoca · 3D VDD, Orijinal SB & Fasikül',
    geo: 'Eyüp B. / Mert Hoca · Orijinal Geometri',
    akim: 'Görkem Şahin / Ferrum · Orbital & Aydın AYT',
    afiz: 'Özcan Aykın · 3D & 345 AYT Fizik',
    abiy: 'Dr. Biyoloji / Ninja Nerd · Biyotik & Palme AYT',
    kim: 'Görkem Şahin / Ferrum · Orbital, KR Twins & 345 TYT',
    mat: 'Eyüp B. / Mert Hoca · Orijinal & Eyüp B. TYT SB',
    fiz: 'Özcan Aykın · 3D, Benim Hocam & 345 TYT',
    biy: 'Dr. Biyoloji / Ninja Nerd · Palme, Biyotik & 345 TYT',
    tur: 'Paragraf & Türkçe Branş Denemeleri'
  };

  const RUTIN = {
    paragraf: ['Paragraf / Türkçe branş denemesi', '345 ve PLE bittiği için süre tutarak 20-25 soru branş çöz, yanlışını işaretle.'],
    tekrar: ['Aralıklı tekrar ve soru kasası', 'Günü gelen konuları, fotoğraflı soruları ve özet kartlarını tara.'],
    tekrar45: ['Haftalık tekrar ve soru kasası', 'Bu hafta biten konuları, özetleri ve deneme kasasını temizle.'],
    defter: ['Soru defteri (Dünün yapamadıkların)', 'Kitabı aç, çözüme bakmadan yeniden dene.'],
    yanlis: ['Deneme yanlışları ve soru kasası', 'Perşembe denemesinde ve önceki denemelerde kaçan soruları kapatıp çöz.'],
    deneme: ['Dershane TYT denemesi', '165 dakika, saat 10.00. Turlama tekniğiyle ilerle.'],
    aytdeneme: ['Dershane AYT denemesi', '180 dakika, saat 10.00. Matematik ve fen; işlem adımlarını temiz yaz.'],
    analiz: ['4 adımlı deneme analizi', 'Kör tur → Cevap anahtarı → Sebep → Haftalık reçete.']
  };

  const BIRIM = Object.fromEntries(UNITS.map(u => [u.id, u]));
  const KEY = 'yksrotam1';

  let D = { done: {}, ayar: {}, ek: {}, kisa: {}, net: {}, analiz: {}, olcum: {}, odev: {} };
  const ALAN = ['done', 'ayar', 'ek', 'kisa', 'net', 'analiz', 'olcum', 'odev'];
  let yerelVar = true, sekme = 'bugun', alt = null, acikHafta = null, dersFiltre = 'hepsi', dersMod = 'konu', sehirFiltre = 'hepsi';
  let senseiAlt = 'soru', aktifSoruId = null, senseiYukleniyor = false, fotoTam = false;
  let ozelAlarmGunSec = [6, 0]; // Varsayılan Cmt-Paz
  let bugun = bugunKi(), P = [], ISLER = {}, HEPSI = [], IS = {};
  let A = { k: null, adim: 0, tek: false }, F = {};

  function oku() {
    if (!yerelVar) return;
    try {
      const y = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (y) for (const a of ALAN) if (y[a] && typeof y[a] === 'object') D[a] = y[a];
    } catch {}
  }
  function yerel() {
    try { localStorage.setItem(KEY, JSON.stringify(D)); yerelVar = true; }
    catch { yerelVar = false; bildir('Hafıza dolu, kaydedilemedi!'); }
  }
  function koy(alan, k, v) {
    oku();
    if (v === undefined || v === null) { const c = { ...D[alan] }; delete c[k]; D[alan] = c; }
    else D[alan] = { ...D[alan], [k]: v };
    yerel();
  }

  oku();
  const ayar = () => ({ ...VARSAYILAN, ...D.ayar });
  const yedekMetni = () => JSON.stringify(Object.fromEntries(ALAN.map(a => [a, D[a]])));

  const temaUygula = () => {
    const t = ayar().tema === 'acik' ? 'acik' : 'koyu';
    document.documentElement.dataset.tema = t;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === 'koyu' ? '#0C0F14' : '#F5F0E6';
    const b = $('#tematus');
    if (b) b.innerHTML = t === 'koyu' ? `${simge('gunes', 'currentColor', 'width="14" height="14"')} Washi` : `${simge('ay', 'currentColor', 'width="14" height="14"')} Gece`;
    const ab = $('#alarmtus');
    if (ab) {
      const sr = AlarmMerkezi.siradakiAlarm(ayar());
      ab.innerHTML = `${simge('zil', sr ? 'var(--akane)' : 'currentColor', 'width="14" height="14"')} ${sr ? sr.saat : 'Kapalı'}`;
    }
  };

  function hizKur() {
    ISLER = isler(UNITS);
    HEPSI = Object.values(ISLER).flat();
    IS = Object.fromEntries(HEPSI.map(i => [i.id, i]));
  }
  hizKur();

  function gec() {
    oku();
    if (!D.ayar.yeni) koy('ayar', 'yeni', bugun);
    for (const [k, v] of Object.entries(seviyeYaz(D.done, D.ayar, IS, D.odev, bugun))) koy('ayar', k, v);
    temaUygula();
  }

  const bittiMi = id => !!D.done[id];
  const gecen = id => { const z = D.olcum[`z:${bugun}:${id}`]; return z ? (z[0] + z[1]) / 6e4 : 0; };
  const tamam = i => bittiMi(i.id) || (!!i.yarim && (!!D.olcum[`p:${bugun}:${i.id}`] || gecen(i.id) >= i.dk - 1));
  const saat = dk => dk >= 60 ? `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}` : `${dk} dk`;
  const of = x => Number(x).toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
  const cubuk = (o, n, c) => `<div class="cubuk" style="--c:${c || 'var(--akane)'}" role="img" aria-label="Yüzde ${Math.round(o * 100)}">${Array.from({ length: n }, (_, i) => `<i class="${i < Math.round(o * n) ? 'd' : ''}"></i>`).join('')}</div>`;
  const durum = () => ({ done: Object.fromEntries(Object.entries(D.done).filter(e => e[1])), ayar: ayar(), ek: D.ek, kisa: D.kisa, net: D.net, olcum: D.olcum, analiz: D.analiz, odev: D.odev });
  const kalanDk = () => { const h = harcanan(D.olcum, bugun); return HEPSI.filter(i => !bittiMi(i.id) || D.done[i.id] === bugun).reduce((t, i) => t + kalanIs(i, h), 0); };

  const titre = p => { try { navigator.vibrate?.(p); } catch {} };
  let bt;
  const bildir = t => { $('#bildir').textContent = t; clearTimeout(bt); bt = setTimeout(() => $('#bildir').textContent = '', 2800); };
  function patlat(el) {
    if (az.matches || !el) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('i'), a = (i / 8) * 6.28;
      p.className = 'patla';
      p.style.cssText = `left:${r.left + 22}px;top:${r.top + 22}px;background:${['#E5484D', '#F59E0B', '#10B981', '#3B82F6'][i % 4]};--dx:${(Math.cos(a) * 44) | 0}px;--dy:${(Math.sin(a) * 44) | 0}px`;
      document.body.append(p);
      setTimeout(() => p.remove(), 500);
    }
  }

  /* Hedef & Rank Yardımcıları */
  const aktifHedef = () => TJU_HEDEFLER.find(x => x.id === ayar().hedefId) || TJU_HEDEFLER[1];
  const obpKat = () => +ayar().not ? Math.exp(0.00977 * (89 - (+ayar().not))) : 1;
  const aralik = o => `${Math.max(1, Math.round(o.iyi / 1e3))}-${o.kotu >= 2e5 ? '200+' : Math.round(o.kotu / 1e3)} bin`;

  const rankAd = n => `${RANK[n][0]} · ${RANK[n][1]}`, ENUST = RANK.length - 1;
  function hafta() {
    const pz = haftaBasi(bugun), hp = haftaPuanlari(D.done, D.ayar, IS, D.odev);
    const puan = hp[pz] || 0, hedef = haftaHedefi(pz, D.ayar), n = rankNo(puan, hedef);
    return { pz, hp, puan, hedef, n, esik: i => rankEsik(i, hedef) };
  }
  const rankCubuk = h => `<div class="rc" role="img" aria-label="${h.puan} puan, hedef ${h.hedef}"><i style="width:${Math.min(100, h.hedef ? (h.puan / Math.max(1, h.esik(ENUST))) * 100 : 0)}%"></i>${RANK.slice(1, -1).map((_, i) => `<b style="left:${(h.esik(i + 1) / Math.max(1, h.esik(ENUST))) * 100}%"></b>`).join('')}</div>`;
  const siradaki = h => h.n < ENUST ? `${RANK[h.n + 1][0]} için ${Math.max(1, h.esik(h.n + 1) - h.puan)} puan kaldı` : 'En üst mühürdesin (合格)!';
  const rankSerit = () => {
    const h = hafta();
    return h.hedef ? `<button class="k serit" data-rank="1">${rozet(h.n)}<div><b>${rankAd(h.n)}</b><small>${h.puan} / ${h.hedef} puan · ${siradaki(h)}</small>${rankCubuk(h)}</div></button>` : '';
  };

  function tempoHesap(oran, ekDk = 0) {
    const bazTyt = ortalama(D.net, false, 3) ?? 79;
    const bazAyt = ortalama(D.net, true, 3) ?? 35;
    const o = tempoTahmin(P, oran, ekDk, bazTyt, bazAyt, obpKat());
    const hdf = aktifHedef();
    const y = o.iyi > hdf.sira * 1.12
      ? [0, `${hdf.ad} (${hdf.sira.toLocaleString('tr')}) bu tempoyla zor; vites artırmalısın.`]
      : o.orta <= hdf.sira * 1.05
        ? [2, `${hdf.ad} (${hdf.sira.toLocaleString('tr')}) bu tempoyla güçlü olasılıkla yetişir!`]
        : [1, `${hdf.ad} sınırda; deneme analizleriyle ucuz netleri kaçırma.`];
    return { o, y, yazi: `Sınava kadar ~<b>${o.aytSaat} sa</b> AYT, ~<b>${o.tytSaat} sa</b> TYT. Tahmini sıra: <b>${aralik(o)}</b> (~${of(o.hedefNet[0])} TYT / ~${of(o.hedefNet[1])} AYT).` };
  }

  /* Görev ve İş Satırı Çizimi */
  const ad = b => b.odev ? `Ödev: ${b.odev.baslik}` : b.rutin ? RUTIN[b.rutin][0] : b.u ? BIRIM[b.u].n : `${DERS[b.s]} Branş / Tarama`;

  function isSatir(i) {
    const u = BIRIM[i.u], ok = bittiMi(i.id);
    let baslik = '', altYazi = '', sag = '';
    const pay = i.yarim ? `Bugün ${i.dk} dk (tamamı ${i.tam} dk)` : `${i.dk} dk`;

    if (i.t === 'video') {
      baslik = `${es(u.n)} — Konu / Tekrar ${i.kac > 1 ? `${i.no}/${i.kac}` : ''}`;
      altYazi = `YouTube (${es(HOCA[i.s].split('·')[0].trim())}) · ${pay}`;
      const q = encodeURIComponent(i.yt || `${u.n} YKS`);
      sag = `<a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">İzle</a>`;
    } else if (i.t === 'soru') {
      baslik = es(u.b);
      altYazi = i.ek ? `Konu oturmamıştı: +20 soru taraması · ${pay}` : `Soru bloğu ${i.no}/${i.kac} · ${pay}`;
    } else if (i.t === 'odev') {
      baslik = es(i.baslik);
      altYazi = `${es(i.kaynak || 'Dershane ödevi')}${i.sonGun ? ` · Teslim: ${tarih(i.sonGun)}` : ''} · ${pay}`;
      sag = `<button class="ac" data-alt="odev">Ödev</button>`;
    } else if (i.t === 'brans') {
      baslik = `${DERS[i.s]} branş denemesi / genel tarama`;
      altYazi = `Konular tamamlandı · süre tutarak çöz · ${pay}`;
    } else {
      baslik = RUTIN[i.ad]?.[0] || 'Çalışma';
      altYazi = `${RUTIN[i.ad]?.[1] || ''} · ${i.dk} dk`;
      if (i.ad.startsWith('tekrar') || i.ad === 'yanlis') {
        const tk = i.ad.startsWith('tekrar') ? tekrarSay(i.dk) : 0;
        const tKonu = tk ? tekrarlar(UNITS, durum().done, bugun, D.olcum, tk) : [];
        const rGeri = recete(D.net, D.analiz).geri;
        const kSay = kasaBekleyen(D.net, D.analiz, bugun).length;
        const fSay = Sensei.bekleyenSorular(bugun).length;
        const parcalar = [
          tKonu.length && `Tekrar: ${tKonu.map(x => x.n).join(', ')}`,
          fSay && `Sensei kasasında ${fSay} fotoğraflı soru`,
          rGeri.length && `Denemede 2 kez kaçan: ${rGeri.slice(0, 2).map(x => BIRIM[x]?.n || x).join(', ')}`,
          kSay && `Kasada ${kSay} deneme sorusu`
        ].filter(Boolean);
        if (parcalar.length) altYazi = `${parcalar.join(' · ')} (${i.dk} dk)`;
        if (kSay) sag = `<button class="ac" data-kasa="1">Kasa</button>`;
      } else if (i.ad === 'defter') {
        const bek = defterler().length + cozler().length;
        altYazi = `${bek} soru yeniden çözülecek · ${i.dk} dk`;
        sag = `<button class="ac" data-defter="1">Aç</button>`;
      } else if (i.ad === 'analiz') {
        sag = `<button class="ac" data-analiz="1">Analiz</button>`;
      }
      altYazi = es(altYazi);
    }

    return `<div class="is ${ok ? 'ok' : ''}">
      <button class="tik" data-tik="${es(i.id)}" role="checkbox" aria-checked="${ok}" aria-label="${es(baslik)}">${kutucuk(ok)}</button>
      <div class="ad">${baslik}<small>${altYazi}</small></div>${sag}
    </div>${i.yarim && !ok ? `<div class="alt"><button class="b a" data-pay="${es(i.id)}|${i.dk}" ${tamam(i) ? 'disabled' : ''}>${tamam(i) ? 'Bugünkü pay tamam' : 'Bugünkü payını yaptım'}</button></div>` : ''}`;
  }

  const DEFTER_DERS = ['amat', 'mat', 'geo', 'afiz', 'fiz', 'akim', 'kim', 'abiy', 'biy'];
  function gorevKart(b, n) {
    const tam = b.isler.every(tamam), u = BIRIM[b.u];
    const renk = b.odev ? 'var(--odev)' : `var(--${b.s})`;
    const yazilabilir = DEFTER_DERS.includes(b.s);
    return `<section class="k gorev ${tam ? 'bitti' : ''}" style="--c:${renk}">
      <div class="bas">${simge(b.odev ? 'odev' : (tam ? 'bayrak' : b.s), '#fff')}
        <h2><small>${b.odev ? `Dershane Ödevi · ${DERS[b.s]}` : DERS[b.s]}${b.ek ? ' · Ek Blok' : ''}</small>${es(ad(b))}</h2>
        <i>${saat(b.dk)}</i>
      </div>
      ${u?.h ? `<p class="not">${es(u.h)}</p>` : ''}
      ${b.isler.map(isSatir).join('')}
      ${tam && !yazilabilir ? '' : `<div class="alt">
        ${tam ? '' : `<button class="b a" data-odak="${n}">${simge('sayac', 'currentColor', 'width="15" height="15"')} Sayacı başlat</button>`}
        ${yazilabilir ? `<button class="b a" data-senseisoru="${es(b.s)}">${simge('kamera', 'currentColor', 'width="15" height="15"')} Fotoğrafla Sensei'ye sor</button>` : ''}
      </div>`}
    </section>`;
  }

  /* ================= BUGÜN EKRANI (FOTOĞRAFLI TEKRAR + ÖZET KARTI + ALARM DAHİL) ================= */
  const yolId = k => `y:${bugun}:${k}`;
  const haftaKapi = () => [0, 1, 2, 3, 4, 5, 6].map(i => gunEkle(haftaBasi(bugun), i)).map(g => [g, bittiMi(`y:${g}:kapi`) || bittiMi(`y:${g}:kutup`)]);
  const KRITIK = [
    ['b:basvuru', '2027-02-04', '2027-03-18', '2027 YKS Başvurusunu Tamamla', '4 Şubat – 2 Mart 2027 (Geç başvuru 16-18 Mart). TYT ve AYT oturumlarını seçip ücreti yatır.', 'https://ais.osym.gov.tr']
  ];
  const SORU_NOT = [['0', '0-9 doğru (Ek soru)'], ['1', '10-14 doğru (Normal)'], ['2', '15-20 doğru (Sağlam)']];
  const notKonu = () => UNITS.find(u => D.olcum['k:' + u.id] == null && (l => l.length && l.every(i => bittiMi(i.id)) && (t => !String(t).endsWith('t') && t > gunEkle(bugun, -8))(l.map(i => D.done[i.id]).sort().at(-1)))(ISLER[u.s].filter(i => i.u === u.id)));
  const notDugme = u => `<div class="uclu" style="margin-top:10px">${SORU_NOT.map(([n, a]) => `<button class="b ${String(D.olcum['k:' + u]) === n ? 'on' : 'a'}" data-knot="${u}|${n}">${a}</button>`).join('')}</div>`;
  const sayacDk = g => Math.round(Object.keys(D.olcum).filter(k => k.startsWith(`z:${g}:`)).reduce((t, k) => t + (D.olcum[k][0] + D.olcum[k][1]) / 6e4, 0));
  const saatYaz = dk => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}.${String(dk % 60).padStart(2, '0')}`;

  function blokKart(g) {
    const l = bloklar(g);
    if (!l.length) return '';
    const a = ayar();
    const basSaat = g.tur === 'dershane' ? a.basDershane : g.tur === 'deneme' ? a.basDeneme : a.basSerbest;
    const [s, d] = (basSaat || '14:30').split(':');
    let t = (+s) * 60 + (+d);
    const harc = {}, [lv, iyiH] = seviye(bugun, a), kal = siraIs();
    for (const b of g.b) for (const i of b.isler) harc[b.k] = (harc[b.k] || 0) + (tamam(i) ? i.dk : Math.min(i.dk, gecen(i.id)));
    const sat = l.map(b => {
      const ok = (harc[b.k] || 0) >= b.dk - 2;
      harc[b.k] = (harc[b.k] || 0) - b.dk;
      const r = `<li class="${ok ? 'd' : ''}" style="--c:var(--${b.s})"><b>${saatYaz(t)}</b>${simge(b.s, '#fff')}<span>${DERS[b.s] || 'Çalışma'}${b.sinav ? ' (Tek oturuş)' : ''}</span><i>${b.dk} dk</i></li>${b.mola ? `<li class="ml"><b>${saatYaz(t + b.dk)}</b><span>${b.mola >= 20 ? 'Uzun mola' : 'Kısa mola'}</span><i>${b.mola} dk</i></li>` : ''}`;
      t += b.dk + b.mola;
      return r;
    }).join('');

    return `<section class="k">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div><span class="jp-etiket">時間割 · Blok Akışı</span><h2>${l.length} blok · ${saatYaz(t)} bitiş</h2></div>
        ${kal ? `<button class="b" data-basla="1">${sayacDk(bugun) ? 'Devam et' : 'Başlat'}</button>` : ''}
      </div>
      <details id="bloklar" style="margin-top:8px"><summary><span>Saat saat blok çizelgesi (${basSaat} başlangıç)</span><span class="orn">${l.length} blok</span></summary><ol class="bloklar">${sat}</ol></details>
      <p class="soluk" style="margin-top:6px">${lv >= 4 ? 'Maksimum süre kademesindesin.' : `Kademe ${lv + 1}/5 · Zümrüt Kalkan (%80) ${2 - iyiH} hafta daha tutarsa süre kademeli artar.`}</p>
    </section>`;
  }

  // Bugün ekranına düşen aralıklı fotoğraflı soru ve özet kartları
  function bugunSenseiTekrarKartlari() {
    let html = '';
    const bekOzet = Sensei.bekleyenOzetler(bugun);
    if (bekOzet.length) {
      const oz = bekOzet[0];
      html += `<section class="k" style="border-color:var(--kin)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <span class="jp-etiket" style="color:var(--kin)">暗記カード · Günün Formül & Özet Kartı (${bekOzet.length})</span>
          <span class="orn">${DERS[oz.ders] || oz.ders}</span>
        </div>
        <h2 style="margin-top:4px">${es(oz.baslik)}</h2>
        <div class="ozet-icerik">${es(oz.icerik)}</div>
        <div class="ikili">
          <button class="b yesil" data-ozetok="${es(oz.id)}">Okudum, Aklımda ✓</button>
          <button class="b a" data-ozetyarin="${es(oz.id)}">Yarın Tekrar Göster</button>
        </div>
      </section>`;
    }

    const bekSoru = Sensei.bekleyenSorular(bugun);
    if (bekSoru.length) {
      const s = bekSoru[0];
      html += `<section class="k" style="border-color:var(--akane)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <span class="jp-etiket">再挑戦 · Zamanında Yapamadığın Soru (${bekSoru.length})</span>
          <span class="orn">Kutu ${(s.kutu || 0) + 1}/4</span>
        </div>
        <h2 style="margin:4px 0">${es(s.konu || DERS[s.ders] || 'Fotoğraflı Soru')}</h2>
        <p class="soluk" style="margin-bottom:8px">${tarih(s.tarih)} günü Sensei'ye sormuştun. Kağıtta tekrar çözmeyi dene — çözümü hatırlıyor musun?</p>
        ${s.foto ? `<img src="${s.foto}" alt="Tekrar sorusu" class="foto-kutu ${fotoTam === s.id ? 'tam' : ''}" data-fotozoom="${es(s.id)}">` : ''}
        ${s.takilma || s.kural ? `<details style="margin-top:8px"><summary><span>İpucu: O gün nerede takılmıştın?</span><span class="orn">Göster</span></summary><p class="soluk"><b>Takıldığın yer:</b> ${es(s.takilma || '-')}<br><b>Altın kural:</b> ${es(s.kural || '-')}</p></details>` : ''}
        ${s.cozum ? `<details><summary><span>Sensei Çözüm Özeti</span><span class="orn">Aç</span></summary><div class="ozet-icerik">${es(s.cozum)}</div></details>` : ''}
        <div class="sira" style="margin-top:10px">
          <button class="b yesil" data-fotook="${es(s.id)}">Çözdüm, Hatırlıyorum ✓</button>
          <button class="b a" data-fotoyarin="${es(s.id)}">Takıldım (Yarın Sor)</button>
          <button class="b a" data-soruac="${es(s.id)}">Sensei Sohbetini Aç</button>
        </div>
      </section>`;
    }
    return html;
  }

  function bugunEkran() {
    if (alt === 'defter') return defterEkran();
    if (alt === 'odev') return odevEkran();

    const g = P[0], tumu = g.b.flatMap(b => b.isler), bt = tumu.filter(tamam).length;
    const k = bittiMi(yolId('kapi')), v = bittiMi(yolId('kutup'));
    const aktifOdevSay = Object.values(D.odev).filter(o => o && !o.sil && !bittiMi('o:' + o.id)).length;
    const bitenKonuSay = UNITS.filter(u => ISLER[u.s].filter(i => i.u === u.id).every(i => bittiMi(i.id))).length;
    const srAlarm = AlarmMerkezi.siradakiAlarm(ayar());

    const basliklar = {
      dershane: `${GUN[haftaGunu(bugun)]} · Dershane Sonrası`,
      deneme: 'Perşembe · Deneme & Analiz Günü',
      serbest: `${GUN[haftaGunu(bugun)]} · Kütüphane Tam Gün`,
      pazar: 'Pazar · Tekrar & Ödev Toparlama',
      tatil: 'Pazar · Dinlenme Günü',
      son: 'Son Düzlük · Deneme & Yanlış',
      dinlen: 'Sınav Arifesi · Dinlen',
      tyt: 'TYT Günü · Başarılar!',
      ayt: 'AYT Günü · TJÜ Yolu!',
      bitti: 'Yol Tamamlandı · お疲れ様!'
    };
    const altSoz = {
      dershane: '08.00-13.00 dershane bitti. Dinlenip 14.30\'da AYT ve ödev bloklarına giriyoruz.',
      deneme: 'Saat 10.00 deneme, akşam kör tur analizi ve yanlış defteri. Yeni konu yükü yok.',
      serbest: 'Bugün dershane yok; kütüphaneye gitmek için en verimli günün.',
      pazar: 'Haftanın açık kalan ödevlerini ve tekrarlarını temizleyip akşam dinlen.',
      tatil: 'Dinlenmek programın parçası. Borç yok.',
      son: 'Yeni konu yok; deneme, kör tur analizi ve kasa.',
      dinlen: 'Belgelerini hazırla, erken uyu.',
      tyt: 'Turlama yap, takıldığın soruda inatlaşma.',
      ayt: 'Adım adım, işlem hatasız ilerle.',
      bitti: 'İki sınav da geride kaldı.'
    };

    let h = `<div class="ust">
      <span class="jp-etiket">本日の修行 · Hedef: ${es(aktifHedef().ad)}</span>
      <h1>${basliklar[g.tur] || 'Bugünün Görevleri'}</h1>
      <p>${altSoz[g.tur] || ''}</p>
      ${tumu.length ? cubuk(bt / tumu.length, 16) : ''}
    </div>`;

    h += `<div class="ozet-grid">
      <div class="ozet-kutu"><b>${Math.max(0, gunFarki(bugun, TYT_GUN))}</b><span>TYT kalan gün</span></div>
      <div class="ozet-kutu"><b>${saat(g.dk)}</b><span>${bt}/${tumu.length} görev</span></div>
      <div class="ozet-kutu"><b>${sayacDk(bugun) ? saat(sayacDk(bugun)) : '0 dk'}</b><span>odak sayacı</span></div>
    </div>`;

    h += rankSerit();

    // Sıradaki Otomatik Alarm Şeridi
    h += `<button class="k serit" data-alt="alarm">
      <span class="dugum-rozet" style="background:var(--akane);color:#fff;width:44px;height:44px">${simge('zil', '#fff')}</span>
      <div><b>${srAlarm ? `Sıradaki Alarm: ${srAlarm.gunAd} ${srAlarm.saat}` : 'Ders Alarmları Kapalı'}</b><small style="margin:0">${srAlarm ? `${es(srAlarm.baslik)} · Hafta sonu ve güne özel düzenle` : 'Hafta sonu ve ders saatlerine göre otomatik alarm aç'}</small></div>
    </button>`;

    // Günü gelen fotoğraflı sorular ve formül/özet kartları!
    h += bugunSenseiTekrarKartlari();

    if (bitenKonuSay === 0 && !D.ayar.kurulumTamam) {
      h += `<section class="k" style="border-color:var(--akane)">
        <span class="jp-etiket">初期設定 · İlk Kurulum</span>
        <h2>Zaten bildiğin konuları listeden düşür</h2>
        <p style="margin:6px 0 10px">TYT'de 75-83, AYT'de 30-40 nettesin. Bitirdiğin konuları <b>Dersler</b> sekmesinden tek dokunuşla "Bitirdim" yap, motor sadece eksiklerine odaklanıp süreyi kısaltır.</p>
        <div class="sira">
          <button class="b" data-git="dersler">Bildiklerimi işaretle</button>
          <button class="b a" data-alt="odev">+ Dershane ödevi ekle</button>
          <button class="b a" data-kurulum="1">Tamam</button>
        </div>
      </section>`;
    }

    if (g.tur === 'deneme') {
      const suAnAyt = aytDenemeMi(bugun, ayar());
      h += `<section class="k">
        <span class="jp-etiket">木曜試練 · Perşembe Saat 10.00</span>
        <h2>Bugün dershanede hangi deneme var?</h2>
        <div class="ikili" style="margin-top:8px">
          <button class="b ${!suAnAyt ? 'on' : 'a'}" data-dentur="tyt">TYT Denemesi (165 dk)</button>
          <button class="b ${suAnAyt ? 'on' : 'a'}" data-dentur="ayt">AYT Denemesi (180 dk)</button>
        </div>
      </section>`;
    }

    if (['serbest', 'pazar', 'dershane', 'deneme', 'son'].includes(g.tur)) {
      const serbestMi = g.tur === 'serbest' || g.tur === 'pazar';
      h += `<section class="k gorev" style="--c:var(--take)">
        <div class="bas">${simge('torii', '#fff')}<h2><small>${serbestMi ? 'Kütüphane Alışkanlığı · +20 Puan' : 'Dershane Dönüşü · +10 Puan'}</small>${serbestMi ? 'Torii Kapısından Geç' : 'Masaya Geçiş'}</h2></div>
        ${serbestMi ? `
          <div class="is ${k ? 'ok' : ''}"><button class="tik" data-tik="${yolId('kapi')}" role="checkbox" aria-checked="${k}">${kutucuk(k)}</button><div class="ad">Evden / Kapıdan çıktım<small>Karar evde verilmez; çantanı al ve çık.</small></div></div>
          <div class="is ${v ? 'ok' : ''}"><button class="tik" data-tik="${yolId('kutup')}" role="checkbox" aria-checked="${v}">${kutucuk(v)}</button><div class="ad">Kütüphanedeyim<small>Telefon sessizde ve ters; ilk bloğu başlat.</small></div></div>
        ` : `
          <div class="is ${v ? 'ok' : ''}"><button class="tik" data-tik="${yolId('kutup')}" role="checkbox" aria-checked="${v}">${kutucuk(v)}</button><div class="ad">Masadayım (Kütüphane / Ev)<small>Telefon uzakta ve sessizde; odak başlıyor.</small></div></div>
        `}
        <div class="kapilar">${haftaKapi().map(([gn, ok]) => `<span class="${ok ? 'd' : ''} ${gn === bugun ? 'bu' : ''}"><i>${ok ? '印' : '·'}</i>${KISA[haftaGunu(gn)]}</span>`).join('')}</div>
      </section>`;
    }

    // Hızlı Çift Kısayol: Dershane Ödevleri + Sensei Soru/Özet
    h += `<div class="ikili">
      <button class="k" style="display:flex;align-items:center;gap:10px;padding:11px" data-alt="odev">
        <span class="dugum-rozet" style="background:var(--odev);color:#fff">${simge('odev', '#fff')}</span>
        <span><b style="display:block;font-family:Outfit,sans-serif">Dershane Ödevi</b><small class="soluk">${aktifOdevSay ? `${aktifOdevSay} aktif ödev` : '+ Yeni ekle'}</small></span>
      </button>
      <button class="k" style="display:flex;align-items:center;gap:10px;padding:11px" data-git="sensei">
        <span class="dugum-rozet" style="background:var(--ai);color:#fff">${simge('sensei', '#fff')}</span>
        <span><b style="display:block;font-family:Outfit,sans-serif">Gemini Sensei</b><small class="soluk">${Sensei.state.sorular.length} soru · ${Sensei.state.ozetler.length} özet</small></span>
      </button>
    </div>`;

    h += KRITIK.filter(([id, a, b]) => bugun >= a && bugun <= b && (!bittiMi(id) || D.done[id] === bugun))
      .map(([id, , , b, p, l]) => `<section class="k gorev" style="--c:var(--akane)"><div class="bas">${simge('bayrak', '#fff')}<h2><small>Kritik Takvim</small>${b}</h2></div><div class="is ${bittiMi(id) ? 'ok' : ''}"><button class="tik" data-tik="${id}">${kutucuk(bittiMi(id))}</button><div class="ad">Başvuruyu tamamladım<small>${p}</small></div><a href="${l}" target="_blank" rel="noopener">ÖSYM</a></div></section>`).join('');

    const nk = notKonu();
    if (nk) {
      h += `<section class="k" style="border-color:var(--kin)">
        <span class="jp-etiket">定着度 · Konu Kontrolü</span>
        <h2>${es(nk.n)} tamamlandı!</h2>
        <p style="margin-top:4px">Çözdüğün son 20 soruda kaç doğrun çıktı? Tekrar sıklığını buna göre kuracağım:</p>
        ${notDugme(nk.id)}
      </section>`;
    }

    h += blokKart(g) + g.b.map(gorevKart).join('');

    if (!['tyt', 'ayt', 'bitti', 'tatil'].includes(g.tur)) {
      const bek = defterler().filter(([, x]) => x.eski?.g !== bugun).length + cozler().filter(([, x]) => x.coz !== bugun).length;
      const yaz = bugunYazilan();
      h += `<button class="k serit" data-defter="1">
        <span class="dugum-rozet" style="background:var(--tek);color:#fff;width:44px;height:44px">${simge('soru', '#fff')}</span>
        <div><b>Kitap Soru Defteri (Sayfa/No)</b><small style="margin:0">${bek ? `${bek} soru bugün seni bekliyor · ` : ''}${yaz ? `Bugün ${yaz} soru yazdın` : 'Fotoğrafsız hızlı sayfa/soru no kaydı (1 ve 10. gün tekrar)'}</small></div>
      </button>`;
    }

    if (['dershane', 'serbest', 'pazar', 'deneme', 'son'].includes(g.tur)) {
      h += `<div class="sira">
        ${D.kisa[bugun] ? '' : '<button class="b" data-ek="1">+ Bir blok daha (50 dk)</button>'}
        ${g.tur !== 'deneme' ? `<button class="b a" data-kisa="1">${D.kisa[bugun] ? 'Tam güne dön' : 'Bugün zor geçiyor (80 dk)'}</button>` : ''}
        ${D.ek[bugun] && !D.kisa[bugun] ? '<button class="b a" data-ek="-1">Ek bloğu çıkar</button>' : ''}
      </div>`;
    }
    return h;
  }

  /* ================= SENSEI (GEMINI REHBER KÖPRÜSÜ + FOTOĞRAF KASASI + ÖZETLER) ================= */
  function senseiEkran() {
    const keyVar = !!Sensei.apiKeyAl();
    const aktifSoru = Sensei.state.sorular.find(x => x.id === aktifSoruId) || Sensei.state.sorular[0] || null;
    if (aktifSoru && !aktifSoruId) aktifSoruId = aktifSoru.id;

    let govde = '';

    if (senseiAlt === 'soru') {
      govde = `<section class="k" style="display:grid;gap:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <h2>Yeni Soru Fotoğrafı Yükle</h2>
          <span class="orn">${keyVar ? 'Canlı AI Aktif' : 'Köprü Modu'}</span>
        </div>
        <label for="f-sders">Sorunun Dersi
          <select id="f-sders" data-f="sders">${['amat', 'geo', 'akim', 'afiz', 'abiy', 'mat', 'kim', 'fiz', 'biy', 'tur'].map(s => `<option value="${s}" ${(F.sders || 'amat') === s ? 'selected' : ''}>${DERS[s]}</option>`).join('')}</select>
        </label>
        <div class="ikili">
          <button class="b" type="button" data-fotosec="kamera">${simge('kamera', '#fff', 'width="18" height="18"')} Kamerayla Çek</button>
          <button class="b a" type="button" data-fotosec="galeri">Galeriden Seç</button>
        </div>
        ${!keyVar ? `<p class="soluk">İpucu: Uygulama içinden çıkmadan otomatik sohbet için <b>Rehber.md</b> sekmesinden ücretsiz Gemini API anahtarı girebilir veya aşağıdaki <b>Gemini Uygulamasına Gönder</b> köprüsünü anahtarsız kullanabilirsin.</p>` : ''}
      </section>`;

      if (aktifSoru) {
        govde += `<section class="k" style="display:grid;gap:10px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div><span class="jp-etiket">${DERS[aktifSoru.ders] || aktifSoru.ders} · ${tarih(aktifSoru.tarih)}</span><h2>${es(aktifSoru.konu || 'Soru Analizi')}</h2></div>
            <span class="orn">${aktifSoru.kutu >= 4 ? 'Garanti 極' : `Tekrar: ${tarih(aktifSoru.sonrakiGun)}`}</span>
          </div>
          ${aktifSoru.foto ? `<img src="${aktifSoru.foto}" alt="Soru fotoğrafı" class="foto-kutu ${fotoTam === aktifSoru.id ? 'tam' : ''}" data-fotozoom="${es(aktifSoru.id)}">` : ''}

          ${aktifSoru.kural ? `<div class="ozet-icerik"><b>Takıldığın Yer:</b> ${es(aktifSoru.takilma || '-')} (${es(aktifSoru.sebep || '-')})\n<b>Altın Kural:</b> ${es(aktifSoru.kural)}</div>` : ''}

          ${aktifSoru.mesajlar?.length ? `<div class="sohbet-alan">${aktifSoru.mesajlar.map(m => `<div class="balon ${m.rol}"><span class="kim">${m.rol === 'assistant' ? 'Sensei · Gemini Rehber' : 'Sen'}</span>${es(m.metin)}</div>`).join('')}</div>` : ''}

          ${senseiYukleniyor ? `<div class="balon assistant"><span class="kim">Sensei Düşünüyor...</span>Soruyu ve GeminiRehber.md geçmişini inceliyorum...</div>` : ''}

          ${keyVar ? `
            ${!aktifSoru.mesajlar?.length && !senseiYukleniyor ? `<div class="sira">
              <button class="b" data-senseibaslat="sokratik">Sensei İncelesin (Nerede Takıldığımı Sorsun)</button>
              <button class="b a" data-senseibaslat="coz">Hiç Başlayamadım, Direkt Çöz</button>
            </div>` : ''}
            <form id="sensei-chat-form" style="display:grid;gap:8px">
              <label for="f-schat">${aktifSoru.mesajlar?.length ? 'Sensei\'ye cevabın / takıldığın adım:' : 'Veya takıldığın adımı yazıp gönder:'}
                <input id="f-schat" data-f="schat" value="${es(F.schat || '')}" placeholder="Ör: Türevi sıfıra eşitledim ama kök tablosunda tıkandım...">
              </label>
              <div class="sira">
                <button class="b" type="submit" ${senseiYukleniyor ? 'disabled' : ''}>Sensei'ye Gönder</button>
                ${aktifSoru.mesajlar?.length && !aktifSoru.cozum ? `<button class="b a" type="button" data-senseibaslat="coz" ${senseiYukleniyor ? 'disabled' : ''}>Tam Çözümü & Kuralı Kaydet</button>` : ''}
              </div>
            </form>
          ` : ''}

          <div class="sira">
            <button class="b a" type="button" data-kopru="${es(aktifSoru.id)}">Gemini Uygulamasına Gönder (Köprü)</button>
          </div>

          <details>
            <summary><span>Notu / Çözümü Elle Düzenle veya Yapıştır</span><span class="orn">Düzenle</span></summary>
            <form id="manuel-soru-form" style="display:grid;gap:8px;margin-top:8px">
              <input data-f="mkonu" value="${es(F.mkonu ?? aktifSoru.konu)}" placeholder="Konu adı (ör: Türev Ekstremum)">
              <input data-f="mtakilma" value="${es(F.mtakilma ?? aktifSoru.takilma)}" placeholder="Nerede takıldım?">
              <input data-f="mkural" value="${es(F.mkural ?? aktifSoru.kural)}" placeholder="Öğrendiğim altın kural">
              <textarea data-f="mcozum" rows="3" placeholder="Çözüm adımları veya Gemini'den kopyaladığın çözüm...">${es(F.mcozum ?? aktifSoru.cozum)}</textarea>
              <button class="b" type="submit">Kaydet ve GeminiRehber.md'ye İşle</button>
            </form>
          </details>
        </section>`;
      }
    } else if (senseiAlt === 'ozet') {
      govde = `<section class="k" style="display:grid;gap:10px">
        <h2>Formül & Konu Özeti İste</h2>
        <p class="soluk">Kaydedilen her özet 1, 3, 7, 14 ve 30 gün aralıklarla Bugün ekranında karşına çıkar; okuyup geçersin.</p>
        <form id="ozet-uret-form" style="display:grid;gap:8px">
          <label for="f-oders">Ders
            <select id="f-oders" data-f="oders">${['amat', 'geo', 'akim', 'afiz', 'abiy', 'kim', 'mat', 'fiz', 'biy', 'tur'].map(s => `<option value="${s}" ${(F.oders || 'akim') === s ? 'selected' : ''}>${DERS[s]}</option>`).join('')}</select>
          </label>
          <label for="f-oistek">İstediğin Formül veya Konu Özeti
            <input id="f-oistek" data-f="oistek" value="${es(F.oistek || '')}" placeholder="Ör: Gazlar formülleri ve gerçek gaz sapmaları">
          </label>
          <div class="sira">
            ${keyVar ? `<button class="b" type="submit" ${senseiYukleniyor ? 'disabled' : ''}>${senseiYukleniyor ? 'Sensei Yazıyor...' : 'Sensei Özeti Çıkarsın & Kaydetsin'}</button>` : ''}
            <button class="b a" type="button" data-ozetkopru="1">Gemini Uygulamasında Sor</button>
          </div>
        </form>
        <details>
          <summary><span>Kendin veya Kopyaladığın Özeti Karta Ekle</span><span class="orn">+ Manuel</span></summary>
          <form id="manuel-ozet-form" style="display:grid;gap:8px;margin-top:8px">
            <input data-f="mobas" value="${es(F.mobas || '')}" placeholder="Kart Başlığı (ör: Trigonometri Yarım Açı Formülleri)">
            <textarea data-f="moic" rows="4" placeholder="Formüller veya maddeli özet...">${es(F.moic || '')}</textarea>
            <button class="b" type="submit">Özet Kartı Olarak Kaydet</button>
          </form>
        </details>
      </section>

      <section class="k">
        <h2>Kayıtlı Formül & Özet Kartları (${Sensei.state.ozetler.length})</h2>
        ${Sensei.state.ozetler.length ? Sensei.state.ozetler.map(o => `<details>
          <summary><span>${es(o.baslik)} <small class="soluk">(${DERS[o.ders] || o.ders})</small></span><span class="orn">${o.kutu >= 5 ? '極' : tarih(o.sonrakiGun)}</span></summary>
          <div class="ozet-icerik">${es(o.icerik)}</div>
          <div class="alt"><button class="b yesil" data-ozetok="${es(o.id)}">Tekrar Okudum ✓</button><button class="b a" data-ozetsil="${es(o.id)}">Sil</button></div>
        </details>`).join('') : '<p class="soluk" style="margin-top:6px">Henüz kaydedilmiş formül veya konu özeti kartı yok.</p>'}
      </section>`;
    } else if (senseiAlt === 'kasa') {
      const liste = Sensei.state.sorular;
      govde = `<section class="k">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h2>Fotoğraflı Soru Kasası (${liste.length})</h2>
          <button class="b a" style="min-height:36px;padding:4px 10px" data-senseizip="1">${simge('klasor', 'currentColor', 'width="15" height="15"')} ZIP İndir</button>
        </div>
        ${liste.length ? `<div class="foto-izgara">${liste.map(s => `<div class="foto-kart">
          ${s.foto ? `<img src="${s.foto}" alt="${es(s.konu || 'Soru')}">` : ''}
          <div class="bilgi">
            <b>${es(s.konu || DERS[s.ders] || 'Soru')}</b>
            <span class="soluk">${tarih(s.tarih)} · ${s.kutu >= 4 ? 'Garanti 極' : `Tekrar: ${tarih(s.sonrakiGun)}`}</span>
            <div class="ikili" style="margin-top:4px">
              <button class="b a" style="min-height:34px;font-size:12px;padding:4px" data-soruac="${es(s.id)}">Aç / Çöz</button>
              <button class="b a" style="min-height:34px;font-size:12px;padding:4px" data-fotosil="${es(s.id)}">Sil</button>
            </div>
          </div>
        </div>`).join('')}</div>` : '<p class="soluk">Henüz çekilmiş soru fotoğrafı yok. "Soru Sor" bölümünden ilk fotoğrafını yükle!</p>'}
      </section>`;
    } else {
      // rehber: GeminiRehber.md + Klasör/ZIP Kayıt + API Bağlantısı
      govde = `<section class="k" style="display:grid;gap:10px">
        <span class="jp-etiket">接続 · Gemini Bağlantı Köprüsü</span>
        <h2>Ücretsiz Gemini API Anahtarı (İsteğe Bağlı)</h2>
        <p class="soluk"><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio (aistudio.google.com/apikey)</a> adresinden ücretsiz anahtar alıp yapıştırırsan Sensei uygulama içinde doğrudan fotoğrafları analiz eder ve <code>GeminiRehber.md</code> dosyasını otomatik günceller. Anahtar <b>yalnızca bu telefonda</b> saklanır, GitHub'a gitmez.</p>
        <div class="ikili dar" style="grid-template-columns:minmax(0,1fr) auto">
          <input id="g-apikey" type="password" value="${es(Sensei.apiKeyAl())}" placeholder="AIzaSy... anahtarını buraya yapıştır">
          <button class="b" type="button" data-keykaydet="1">Kaydet</button>
        </div>
      </section>

      <section class="k" style="display:grid;gap:10px">
        <span class="jp-etiket">保存 · Klasör & Fotoğraf Arşivi</span>
        <h2>Fotoğrafları ve Rehber.md'yi Klasöre Kaydet</h2>
        <p class="soluk">Tüm soru fotoğrafların (<code>sorular/*.jpg</code>), çözümlerin, formül özetlerin ve <code>GeminiRehber.md</code> gerçek bir klasör paketi olarak telefonuna kaydedilir.</p>
        <div class="sira">
          ${window.showDirectoryPicker ? `<button class="b" type="button" data-senseiklasor="1">${simge('klasor', '#fff', 'width="16" height="16"')} Doğrudan Klasöre Yaz</button>` : ''}
          <button class="b ${window.showDirectoryPicker ? 'a' : ''}" type="button" data-senseizip="1">${simge('klasor', 'currentColor', 'width="16" height="16"')} Klasör Paketi (.zip) İndir</button>
          <button class="b a" type="button" data-mdindir="1">Sadece GeminiRehber.md İndir</button>
        </div>
        <button class="b a" type="button" data-paketyukle="1">Klasör Paketinden (.zip / .json) Geri Yükle</button>
      </section>

      <section class="k" style="display:grid;gap:8px">
        <h2>Canlı GeminiRehber.md Hafızası</h2>
        <p class="soluk">Sensei her soru analizinde takıldığın noktaları ve kuralları buraya işler. Dilersen elle de düzenleyebilirsin:</p>
        <textarea id="rehber-md-alan" rows="12">${es(Sensei.state.rehberMd)}</textarea>
        <button class="b" type="button" data-mdkaydet="1">GeminiRehber.md Değişikliklerini Kaydet</button>
      </section>`;
    }

    return `<div class="ust">
      <span class="jp-etiket">師匠 · Gemini Rehber & Hafıza Kasası</span>
      <h1>Sensei</h1>
      <p>Soru fotoğrafını çek; Sensei önce nerede takıldığını sorsun, çözümü anlatıp <code>GeminiRehber.md</code>'ye işlesin ve ileride tekrar karşına çıkarsın.</p>
    </div>
    <div class="dort-sekme">
      ${[['soru', 'Soru Sor'], ['ozet', 'Özet/Formül'], ['kasa', `Kasa (${Sensei.state.sorular.length})`], ['rehber', 'Rehber.md']].map(([k, a]) => `<button class="b ${senseiAlt === k ? 'on' : 'a'}" data-salt="${k}">${a}</button>`).join('')}
    </div>
    ${govde}`;
  }

  /* ================= AKILLI HAFTALIK & HAFTA SONU ALARM MERKEZİ ================= */
  function alarmEkran() {
    const cfg = AlarmMerkezi.al(), a = ayar();
    const gunSirasi = [6, 0, 5, 1, 2, 3, 4]; // Önce Hafta Sonu (Cumartesi, Pazar), sonra Cuma ve Hafta içi!
    const bildirimDurum = ('Notification' in window) ? Notification.permission : 'yok';

    return `<div class="ust">
      <div><button class="b a" data-git="bugun">← Bugüne dön</button></div>
      <span class="jp-etiket">目覚まし · Otomatik Ders & Hafta Sonu Alarmları</span>
      <h1>Alarm Merkezi</h1>
      <p>Ders ve kütüphane başlangıç saatlerine göre otomatik kurulur. Her günü tek tek açıp kapatabilir veya saatini özelleştirebilirsin.</p>
    </div>

    <section class="k" style="display:grid;gap:10px">
      <div class="alarm-ust">
        <div><h2>Ana Alarm Sistemi</h2><p class="soluk">${cfg.acik ? 'Uygulama içi sesli ve titreşimli uyarılar aktif' : 'Tüm alarmlar duraklatıldı'}</p></div>
        <button class="salter ${cfg.acik ? 'acik' : 'kapali'}" data-alarmmaster="1">${cfg.acik ? 'AÇIK' : 'KAPALI'}</button>
      </div>
      <div class="ikili">
        <label for="al-ses">Alarm Sesi
          <select id="al-ses">
            ${[['can', '梵鐘 Japon Tapınak Çanı'], ['dijital', 'Dijital Çalar Saat'], ['melodi', 'Sakura Melodisi'], ['sessiz', 'Sadece Titreşim']].map(([k, ad]) => `<option value="${k}" ${cfg.ses === k ? 'selected' : ''}>${ad}</option>`).join('')}
          </select>
        </label>
        <label for="al-haz">Hafta Sonu Hazırlık Payı
          <select id="al-haz">
            ${[[15, '15 dk önce'], [30, '30 dk önce'], [45, '45 dk önce'], [60, '60 dk önce']].map(([dk, ad]) => `<option value="${dk}" ${(+cfg.hazirlikFark || 45) === dk ? 'selected' : ''}>${ad}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="sira">
        <button class="b a" type="button" data-alarmtest="1">Sesi Test Et</button>
        ${bildirimDurum !== 'granted' ? `<button class="b a" type="button" data-alarmizin="1">Bildirim İzni Ver</button>` : `<span class="hap">✓ Bildirimler Açık</span>`}
        <button class="b a" type="button" data-alarmsifirla="1">Saatleri Otomatiğe Sıfırla</button>
      </div>
    </section>

    <section class="k" style="display:grid;gap:8px;border-color:var(--akane)">
      <span class="jp-etiket">ロック画面対応 · Ekran Kilitliyken Çalma Köprüsü</span>
      <h2>Telefonun Kendi Saat / Takvimine Aktar</h2>
      <p class="soluk">Telefon kilitli ve tarayıcı tamamen kapalıyken bile sabah seni uyandırması için aktif alarmları tek dokunuşla Android sistem hatırlatıcılarına aktar:</p>
      <div class="sira">
        <button class="b" type="button" data-alarmics="haftasonu">Hafta Sonu Alarmlarını Telefona Kur (.ics)</button>
        <button class="b a" type="button" data-alarmics="hepsi">Tüm Haftayı Telefona Kur (.ics)</button>
      </div>
    </section>

    <div class="ust"><h2>Güne Özel Aç / Kapa ve Saat Özelleştir</h2><p>Cumartesi ve Pazar hafta sonu kütüphane düzeni için vurgulanmıştır.</p></div>
    ${gunSirasi.map(gNo => {
      const gd = cfg.gunler[gNo] || { aktif: false };
      const hs = gNo === 6 || gNo === 0;
      const hesaplanan = AlarmMerkezi.gunAlarmlari(gNo, a);
      return `<section class="alarm-gun ${hs ? 'haftasonu' : ''} ${gd.aktif ? '' : 'kapali'}">
        <div class="alarm-ust">
          <div>
            ${hs ? '<span class="jp-etiket">週末 · Hafta Sonu</span>' : ''}
            <h3>${GUN[gNo]} <small class="soluk" style="font-weight:400">· ${es(gd.etiket || '')}</small></h3>
          </div>
          <button class="salter ${gd.aktif ? 'acik' : 'kapali'}" data-agun="${gNo}">${gd.aktif ? 'Açık' : 'Kapalı'}</button>
        </div>
        <div class="hap-sira">
          ${hesaplanan.length ? hesaplanan.map(al => `<span class="hap">${simge('zil', 'var(--akane)', 'width="13" height="13"')} ${al.saat} · ${es(al.tur === 'hazirlik' ? 'Hazırlık' : 'Ders Başlangıç')}</span>`).join('') : '<span class="soluk">Bu gün için aktif saat yok</span>'}
        </div>
        <div class="uclu">
          <button class="b ${gd.hazirlik ? 'on' : 'a'}" style="min-height:38px;font-size:12.5px" data-ahaz="${gNo}">Hazırlık ${gd.hazirlik ? '✓' : '✕'}</button>
          <button class="b ${gd.ders ? 'on' : 'a'}" style="min-height:38px;font-size:12.5px" data-aders="${gNo}">Başlangıç ${gd.ders ? '✓' : '✕'}</button>
          <label style="font-size:11.5px">Özel Saat (${gd.ozelSaat ? 'Özel' : 'Oto'})
            <input type="time" data-aozelsaat="${gNo}" value="${es(gd.ozelSaat || '')}" style="min-height:38px;padding:4px 6px">
          </label>
        </div>
      </section>`;
    }).join('')}

    <section class="k" style="display:grid;gap:10px">
      <h2>+ Özel Ek Alarm Ekle</h2>
      <form id="ozel-alarm-form" style="display:grid;gap:8px">
        <div class="ikili dar">
          <label for="oa-saat">Saat<input id="oa-saat" type="time" value="${es(F.oasaat || '21:00')}"></label>
          <label for="oa-etiket">Alarm Başlığı<input id="oa-etiket" data-f="oaetiket" value="${es(F.oaetiket || '')}" placeholder="Ör: Soru Defteri & Özet Tekrarı"></label>
        </div>
        <div class="hap-sira">
          ${[1, 2, 3, 4, 5, 6, 0].map(g => `<button type="button" class="b ${ozelAlarmGunSec.includes(g) ? 'on' : 'a'}" style="min-height:34px;padding:4px 9px;font-size:12px" data-oagun="${g}">${KISA[g]}</button>`).join('')}
        </div>
        <button class="b" type="submit">+ Özel Alarmı Ekle</button>
      </form>
      ${cfg.ozelAlarmlar.length ? cfg.ozelAlarmlar.map(oz => `<div class="is" style="grid-template-columns:minmax(0,1fr) auto auto">
        <div class="ad"><b>${es(oz.saat)}</b> · ${es(oz.etiket)}<small>${oz.gunler.map(g => KISA[g]).join(', ')}</small></div>
        <button class="ac" data-oatoggle="${es(oz.id)}">${oz.aktif ? 'Açık' : 'Kapalı'}</button>
        <button class="ac" data-oasil="${es(oz.id)}">Sil</button>
      </div>`).join('') : ''}
    </section>`;
  }

  /* ================= DERSHANE ÖDEVLERİ EKRANI ================= */
  const KAYNAK_LISTE = [
    'Orijinal AYT Matematik SB', '3D AYT Matematik VDD', 'Orijinal AYT Fasikül',
    'Orbital AYT Kimya', 'Aydın AYT Kimya',
    '3D AYT Fizik', '345 AYT Fizik',
    'Biyotik AYT Biyoloji', 'Palme AYT Biyoloji',
    'Orijinal Geometri', 'Orijinal TYT Matematik SB', 'Eyüp B. TYT Matematik SB',
    'Orbital TYT Kimya', 'KR Akademi Twins Kimya', '345 TYT Kimya',
    '3D TYT Fizik', 'Benim Hocam TYT Fizik',
    'Palme TYT Biyoloji', 'Biyotik TYT Biyoloji', '345 TYT Biyoloji',
    'Paragraf / Branş Denemesi', 'Dershane Yaprak Test / Fasikül'
  ];

  function odevEkran() {
    const liste = Object.values(D.odev).filter(o => o && !o.sil).sort((a, b) => (!!bittiMi('o:' + a.id) - !!bittiMi('o:' + b.id)) || (a.sonGun || '9999').localeCompare(b.sonGun || '9999'));
    const varsayilanSon = gunEkle(bugun, 7);
    return `<div class="ust">
      <div><button class="b a" data-git="bugun">← Bugüne dön</button></div>
      <span class="jp-etiket">塾の宿題 · Dershane Ödev Yönetimi</span>
      <h1>Haftalık Ödevler</h1>
      <p>Eklediğin ödevler teslim gününe göre otomatik olarak çalışma bloklarının en başına yerleşir ve puan verir.</p>
    </div>
    <form class="k" id="odevform" style="display:grid;gap:10px">
      <h2>Yeni Ödev Ekle</h2>
      <div class="ikili">
        <label for="f-os">Ders
          <select id="f-os" data-f="os">${['amat', 'geo', 'akim', 'afiz', 'abiy', 'mat', 'kim', 'fiz', 'biy', 'tur'].map(s => `<option value="${s}" ${(F.os || 'amat') === s ? 'selected' : ''}>${DERS[s]}</option>`).join('')}</select>
        </label>
        <label for="f-odk">Tahmini Süre (dk)
          <select id="f-odk" data-f="odk">${[30, 45, 60, 75, 90, 120].map(d => `<option value="${d}" ${(+F.odk || 50) === d ? 'selected' : ''}>${d} dk</option>`).join('')}</select>
        </label>
      </div>
      <label for="f-okay">Kaynak Kitap
        <select id="f-okay" data-f="okay">${KAYNAK_LISTE.map(k => `<option ${F.okay === k ? 'selected' : ''}>${es(k)}</option>`).join('')}</select>
      </label>
      <div class="ikili">
        <label for="f-obas">Konu / Test Aralığı<input id="f-obas" data-f="obas" value="${es(F.obas || '')}" placeholder="Ör: Türev Test 1-5" maxlength="60"></label>
        <label for="f-oson">Teslim Günü<input id="f-oson" data-f="oson" type="date" value="${F.oson || varsayilanSon}" min="${bugun}"></label>
      </div>
      <p id="nethata" role="alert"></p>
      <button class="b" type="submit">+ Ödevi Programa Yerleştir</button>
    </form>
    <section class="k" style="display:grid;gap:8px">
      <h2>Toplu Ödev Yapıştır</h2>
      <p class="soluk">Her satıra <code>Ders | Konu ve Kitap | Dakika</code> yazabilirsin:</p>
      <textarea id="topluodev" rows="3" placeholder="AYT Mat | Orijinal Türev Test 1-4 | 60&#10;AYT Kimya | Orbital Gazlar Test 1-3 | 45"></textarea>
      <button class="b a" data-topluodev="1">Satırları Topluca Ekle</button>
    </section>
    <section class="k">
      <h2>Ödev Listesi (${liste.length})</h2>
      ${liste.length ? liste.map(o => {
        const ok = bittiMi('o:' + o.id);
        return `<div class="is ${ok ? 'ok' : ''}" style="grid-template-columns:50px minmax(0,1fr) auto">
          <button class="tik" data-tik="o:${es(o.id)}">${kutucuk(ok)}</button>
          <div class="ad">${es(o.baslik)}<small>${DERS[o.s] || ''} · ${es(o.kaynak || '')} · ${o.dk} dk${o.sonGun ? ` · Son: ${tarih(o.sonGun)}` : ''}</small></div>
          <button class="ac" data-odevsil="${es(o.id)}">Sil</button>
        </div>`;
      }).join('') : '<p class="soluk" style="margin-top:6px">Henüz eklenmiş dershane ödevi yok.</p>'}
    </section>`;
  }

  function dersKoduBul(metin) {
    const m = metin.toLocaleLowerCase('tr');
    if (m.includes('geo')) return 'geo';
    if (m.includes('ayt') && m.includes('kim')) return 'akim';
    if (m.includes('ayt') && m.includes('fiz')) return 'afiz';
    if (m.includes('ayt') && m.includes('biy')) return 'abiy';
    if (m.includes('tyt') && m.includes('mat')) return 'mat';
    if (m.includes('kim')) return 'kim';
    if (m.includes('fiz')) return 'fiz';
    if (m.includes('biy')) return 'biy';
    if (m.includes('türk') || m.includes('parag')) return 'tur';
    return 'amat';
  }

  /* ================= KİTAP SORU DEFTERİ ================= */
  const defterHepsi = () => Object.entries(D.analiz).filter(([, x]) => x && x.d);
  const defterAcik = () => defterHepsi().filter(([, x]) => defterGun(x));
  const bugunYazilan = () => defterHepsi().filter(([, x]) => x.yaz === bugun).length;
  const defterBlok = () => P[0]?.b.flatMap(b => b.isler).find(i => i.ad === 'defter');
  const defterler = () => gunDefter(D.net, D.analiz, bugun);
  const cozler = () => cozListe(D.net, D.analiz, bugun);

  function defterAc(u) {
    sekme = 'bugun'; alt = 'defter'; A.adim = 0;
    const birim = BIRIM[u];
    F = { dkit: birim ? birim.b.split('+')[0].trim() : KAYNAK_LISTE[0], dkon: u || 'am-turev1', dsay: '', dsor: '' };
    titre(10); ciz(); scrollTo(0, 0);
  }
  function defterSonuc(x) {
    return x.f > 2 ? '3 kez olmadı: bu soru değil konu eksiği, konuya dön.'
      : x.k >= 2 ? 'Garanti mührü aldı (極)! Bir daha gelmez.'
      : x.k === 1 ? `10 gün sonra (${tarih(defterGun(x))}) son kez soracağım.`
      : 'Yarın tekrar karşına çıkacak.';
  }

  function defterEkran() {
    const l = defterler(), c = cozler();
    const kal = l.filter(([, x]) => x.eski?.g !== bugun).length + c.filter(([, x]) => x.coz !== bugun).length;
    const acik = defterAcik(), eksik = defterHepsi().filter(([, x]) => x.f > 2), blk = defterBlok();
    return `<div class="ust">
      <div><button class="b a" data-git="bugun">← Bugüne dön</button></div>
      <span class="jp-etiket">弱点帳 · 1 ve 10 Gün Aralıklı Soru Defteri</span>
      <h1>Soru Defteri</h1>
      <p>${l.length + c.length ? (kal ? `Bugün yeniden deneyeceğin ${kal} soru var.` : 'Bugünün defter soruları tamamlandı!') : 'Fotoğraflı sorular için Sensei sekmesini, hızlı sayfa/soru no kaydı için aşağıdaki formu kullanabilirsin.'}</p>
    </div>
    ${c.map(([id, x]) => {
      const v = x.coz === bugun, o = v && x.kutu > 0;
      return `<section class="k ${v ? 'burada' : ''}"><h3>${es(denemeAd(x.dn))} · ${testler(x.dn).find(t => t[0] === x.t)?.[1]} Soru ${x.no}</h3><p class="soluk">${es(BIRIM[x.u]?.n || x.u)}</p><div class="ikili" style="margin-top:8px"><button class="b ${o ? 'on' : ''}" data-dcoz="${es(id)}|1">Çözdüm</button><button class="b ${v && !o ? 'on' : 'a'}" data-dcoz="${es(id)}|0">Çözemedim</button></div></section>`;
    }).join('')}
    ${l.map(([id, x]) => {
      const cv = x.eski?.g === bugun, o = cv && x.k > 0;
      return `<section class="k ${cv ? 'burada' : ''}"><h3>${es(x.kit)} · Sayfa ${es(x.sf)}, Soru ${es(x.no)}</h3><p class="soluk">${es(BIRIM[x.u]?.n || x.u)}</p><div class="ikili" style="margin-top:8px"><button class="b ${o ? 'on' : ''}" data-yapti="${es(id)}">Yaptım</button><button class="b ${cv && !o ? 'on' : 'a'}" data-yapamadi="${es(id)}">Yapamadım</button></div>${cv ? `<p class="soluk" style="margin-top:6px">${defterSonuc(x)}</p>` : ''}</section>`;
    }).join('')}
    ${l.length + c.length && !kal && blk && !bittiMi(blk.id) ? `<button class="b yesil" data-bitir="${es(blk.id)}">Defter bloğunu bitir ve tikle</button>` : ''}
    <form class="k" id="defterform" style="display:grid;gap:10px">
      <h2>Sayfa & Soru No Kaydet</h2>
      <label for="f-dkit">Kitap<select id="f-dkit" data-f="dkit">${KAYNAK_LISTE.map(k => `<option ${F.dkit === k ? 'selected' : ''}>${es(k)}</option>`).join('')}<option value="+" ${F.dkit === '+' ? 'selected' : ''}>+ Başka Kitap Yaz</option></select></label>
      ${F.dkit === '+' ? `<label for="f-dyeni">Kitap Adı<input id="f-dyeni" data-f="dyeni" value="${es(F.dyeni || '')}" maxlength="36"></label>` : ''}
      <label for="f-dkon">Konu<select id="f-dkon" data-f="dkon">${['amat', 'geo', 'akim', 'afiz', 'mat', 'kim', 'fiz'].map(s => `<optgroup label="${DERS[s]}">${UNITS.filter(u => u.s === s).map(u => `<option value="${u.id}" ${F.dkon === u.id ? 'selected' : ''}>${es(u.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="ikili">
        <label for="f-dsay">Sayfa<input id="f-dsay" data-f="dsay" inputmode="numeric" value="${es(F.dsay || '')}" maxlength="5"></label>
        <label for="f-dsor">Soru No<input id="f-dsor" data-f="dsor" value="${es(F.dsor || '')}" placeholder="4, 9" maxlength="20"></label>
      </div>
      <p id="nethata" role="alert"></p>
      <button class="b" type="submit">Deftere Ekle (Yarın + 10. Gün)</button>
    </form>
    ${eksik.length ? `<section class="k"><h2>3 Kez Olmayanlar (Konuya Dön)</h2>${eksik.map(([id, x]) => `<div class="is iki"><div class="ad">${es(BIRIM[x.u]?.n || x.u)}<small>${es(x.kit)} s.${es(x.sf)} #${es(x.no)}</small></div><button class="ac" data-qsil="${es(id)}">Sil</button></div>`).join('')}</section>` : ''}
    ${acik.length ? `<section class="k"><details><summary><span>Defterdeki aktif sorular</span><span class="orn">${acik.length}</span></summary>${acik.map(([id, x]) => `<div class="is iki"><div class="ad">${es(x.kit)} s.${es(x.sf)} #${es(x.no)}<small>${es(BIRIM[x.u]?.n || x.u)} · ${tarih(defterGun(x))}</small></div><button class="ac" data-qsil="${es(id)}">Sil</button></div>`).join('')}</details></section>` : ''}`;
  }

  /* ================= DERSLER & YOL HARİTASI BİRLEŞİK SEKME ================= */
  let yolKonum = null;
  try { yolKonum = JSON.parse(localStorage.getItem(KEY + 'yol')); } catch {}
  const yolDurum = () => duraklar(UNITS, durum().done, P, bugun, D.olcum);

  function yolEkran(y) {
    const n = y.l.length, H = yolBoy(n);
    return `<div class="patika" style="aspect-ratio:180/${H}">
      <canvas id="patika" width="180" height="${H}" aria-hidden="true"></canvas>
      <b class="zirve">${simge('torii', 'var(--akane)', 'width="15" height="15" style="vertical-align:-2px;margin-right:4px"')} ${es(aktifHedef().ad)}</b>
      ${y.l.map((x, i) => {
        const p = yolYer(i, n), sr = i === y.n;
        return `<button class="dur ${x.ok ? 'gecti' : sr ? 'sirada' : ''} ${p.x < 90 ? '' : 'ters'}" data-durak="${es(x.id)}" style="top:${((p.y / H) * 100).toFixed(3)}%">
          ${dugum(x.ok ? 'gecti' : sr ? 'simdi' : x.tur === 'sinav' ? 'son' : '', x.tur === 'sinav' ? 'bayrak' : x.s)}
          <span><b>${es(x.ad)}</b><small>${x.ok ? 'Tamamlandı (済)' : (sr ? 'Şu an buradasın · ' : '') + (x.d ? tarih(x.d) : 'Sırada')}</small></span>
        </button>`;
      }).join('')}
      <canvas id="yolcu" width="26" height="24" aria-hidden="true"></canvas>
    </div>`;
  }

  function haftalar() {
    const o = [];
    for (const g of P) {
      const pz = haftaBasi(g.d);
      let h = o.at(-1);
      if (!h || h.pz !== pz) o.push((h = { pz, g: [] }));
      h.g.push(g);
    }
    return o;
  }

  function haftaEkran() {
    const H = haftalar(), z = ozet(P), kalan = kalanDk();
    acikHafta ??= H[0]?.pz;
    return `<section class="k">
      <p>${kalan < 1 ? 'Tüm konu blokları tamamlandı! Sırada branş denemeleri ve genel tekrarlar var.' : z.sonKonuGun ? `Mevcut tempoyla tüm AYT+TYT konuları <b>${tarih(z.sonKonuGun)}</b> günü bitiyor. Sınava kadar ~<b>${z.aytSaat} saat</b> AYT+Geo, ~<b>${z.tytSaat} saat</b> TYT çalışması planlandı.` : ''}</p>
    </section>
    <div class="yol">${H.map((h, i) => {
      const konular = [...new Set(h.g.flatMap(g => g.b.filter(b => b.u).map(b => BIRIM[b.u].n)))];
      const son = i === H.length - 1;
      const oz = son ? 'TYT & AYT Sınav Haftası' : konular.slice(0, 3).join(', ') + (konular.length > 3 ? ` +${konular.length - 3} konu` : '') || 'Deneme ve Branş Taraması';
      const acik = h.pz === acikHafta;
      return `<button class="durak ${i === 0 ? 'simdi' : ''}" data-hafta="${h.pz}" aria-expanded="${acik}">
        ${dugum(son ? 'son' : i === 0 ? 'simdi' : '', son ? 'bayrak' : 'torii')}
        <span class="yazi"><b>${tarih(h.g[0].d)} – ${tarih(h.g.at(-1).d)}</b>${es(oz)}</span>
      </button>${acik ? `<div class="gunler">${h.g.map(g => `<article class="k gun"><h3><span>${GUN[haftaGunu(g.d)]}, ${tarih(g.d)}</span><span>${g.dk ? saat(g.dk) : 'Dinlenme'}</span></h3><ul>${g.b.map(b => `<li style="--c:var(--${b.s})">${simge(b.odev ? 'odev' : b.s, '#fff')}<span>${es(ad(b))}</span><span>${b.dk} dk</span></li>`).join('')}</ul></article>`).join('')}</div>` : ''}`;
    }).join('')}</div>`;
  }

  function dersEkran() {
    const ustSecici = `<div class="uclu">
      ${[['konu', 'Konular'], ['yol', 'Zirve Yolu'], ['hafta', 'Takvim']].map(([k, a]) => `<button class="b ${dersMod === k ? 'on' : 'a'}" data-dmod="${k}">${a}</button>`).join('')}
    </div>`;

    if (dersMod === 'yol') {
      const y = yolDurum();
      return `<div class="ust"><span class="jp-etiket">合格への道 · Fuji / TJÜ Zirve Yolu</span><h1>Zirve Patikası</h1><p>${y.n}/${y.l.length} durak geçildi.</p></div>${ustSecici}${yolEkran(y)}`;
    }
    if (dersMod === 'hafta') {
      return `<div class="ust"><span class="jp-etiket">日程 · Sınava Kadar Haftalar</span><h1>Haftalık Program</h1></div>${ustSecici}${haftaEkran()}`;
    }

    const gruplar = dersFiltre === 'ayt'
      ? ['amat', 'geo', 'akim', 'afiz', 'abiy']
      : dersFiltre === 'tyt'
        ? ['kim', 'mat', 'fiz', 'biy', 'tur']
        : ['amat', 'geo', 'akim', 'afiz', 'abiy', 'kim', 'mat', 'fiz', 'biy', 'tur'];

    return `<div class="ust">
      <span class="jp-etiket">修行目録 · Konular & Kaynakların</span>
      <h1>Dersler & Harita</h1>
      <p>Zaten bildiğin konuları <b>"Bu konuyu zaten bitirdim"</b> ile işaretle; program gerçek eksiğine odaklanır.</p>
    </div>
    ${ustSecici}
    <div class="uclu">
      ${[['hepsi', 'Tüm Dersler'], ['ayt', 'AYT + Geo'], ['tyt', 'TYT']].map(([k, a]) => `<button class="b ${dersFiltre === k ? 'on' : 'a'}" style="min-height:38px;font-size:13px" data-dfiltre="${k}">${a}</button>`).join('')}
    </div>` + gruplar.map(s => {
      const l = ISLER[s] || [];
      const b = l.filter(i => bittiMi(i.id)).reduce((t, i) => t + i.dk, 0), top = Math.max(1, l.reduce((a, i) => a + i.dk, 0));
      return `<section class="k gorev" style="--c:var(--${s})">
        <div class="bas">${simge(s, '#fff')}<h2><small>${es(HOCA[s])}</small>${DERS[s]}</h2><i>%${Math.round((b / top) * 100)}</i></div>
        <div style="padding:10px 13px">
          ${cubuk(b / top, 16, `var(--${s})`)}
          <div style="margin-top:8px">
            ${UNITS.filter(u => u.s === s).map(u => {
              const x = l.filter(i => i.u === u.id), n = x.filter(i => bittiMi(i.id)).length, tam = n === x.length;
              return `<details id="k-${u.id}">
                <summary><span>${tam ? '✓ ' : ''}${es(u.n)}</span><span class="orn">${n}/${x.length}</span></summary>
                <p class="soluk" style="margin-bottom:6px">Kaynak: <b>${es(u.b)}</b>${u.f ? ` · Yılda ort. ~${of(u.f)} soru` : ''}</p>
                ${u.h ? `<p class="soluk" style="margin-bottom:8px">${es(u.h)}</p>` : ''}
                ${x.map(isSatir).join('')}
                ${tam ? `<p style="margin-top:8px;font-size:13.5px">Son 20 soruda doğrun:</p>${notDugme(u.id)}` : ''}
                <div class="alt"><button class="b a" data-konu="${u.id}">${tam ? 'İşaretleri kaldır' : '✓ Bu konuyu zaten bitirdim'}</button></div>
              </details>`;
            }).join('')}
          </div>
        </div>
      </section>`;
    }).join('');
  }

  /* ================= DENEME & 4 ADIMLI ANALİZ ================= */
  const TESTLER = {
    tyt: [['t', 'Türkçe', 40, '--tur'], ['m', 'Matematik', 40, '--mat'], ['s', 'Sosyal', 20, '--sos'], ['f', 'Fen', 20, '--fiz']],
    ayt: [['m', 'Matematik', 40, '--amat'], ['f', 'Fizik', 14, '--afiz'], ['k', 'Kimya', 13, '--akim'], ['b', 'Biyoloji', 13, '--abiy']]
  };
  const aytMi = k => k.endsWith(':ayt');
  const testler = k => TESTLER[aytMi(k) ? 'ayt' : 'tyt'];
  const topNet = (k, n) => testler(k).reduce((t, [a]) => t + (+n[a] || 0), 0);
  const denemeAd = k => D.net[k]?.ad || `${aytMi(k) ? 'AYT' : 'TYT'} ${tarih(k)}`;
  const sorular = k => Object.entries(D.analiz).filter(([, x]) => x && !x.d && x.dn === k);
  const gunDeneme = () => bugun + (P[0]?.b.some(b => b.isler.some(i => i.ad === 'aytdeneme')) ? ':ayt' : '');
  const dy = (n, a) => {
    if (n[a + 'd'] != null) return [n[a + 'd'], n[a + 'y'] || 0];
    const x = +n[a] || 0, d = Math.max(0, Math.ceil(x));
    return [d, Math.round((d - x) * 4)];
  };
  const kacan = k => testler(k).reduce((t, [a, , m]) => t + m - dy(D.net[k] || {}, a)[0], 0);

  const SEBEP = {
    bilgi: ['Bilgi / Konu Eksiği', 'Formülü veya kavramı bilmiyordum', 'Konunun o alt başlığını YouTube\'dan 1.5x tekrar et, hemen üstüne 15 soru çöz.'],
    kurma: ['Denklem / Yorum Kuramadım', 'Konuyu biliyorum ama soruya dökemedim', 'Sorunun fotoğrafını Sensei\'ye at, ilk ipucunu alıp gerisini kendin getir.'],
    islem: ['İşlem Hatası', 'Yol doğruydu, dört işlemde gitti', 'İşlemleri sıkıştırma; eksi işaretini ve birimleri daire içine al.'],
    dikkat: ['Okuma / Dikkat Hatası', '"Değildir / kesinlikle" kökünü kaçırdım', 'Şıklara inmeden önce soru kökündeki koşulun altını çiz.'],
    sure: ['Süre Yetmedi', 'Kör turda süresiz bakınca çözdüm', 'Turlama: 90 saniyede ilerlemeyen soruya işaret koyup geç.']
  };
  const UCUZ = ['islem', 'dikkat', 'sure'];
  const ADIM = [['1. Kör Tur', '20 dk'], ['2. Net Hesabı', '5 dk'], ['3. Kaçan Sorular', '20 dk'], ['4. Reçete', '5 dk']];

  function receteKart(r, baslik, aciklama) {
    if (!r.n) return '';
    const mx = Math.max(0.5, r.sebep[0][1].net);
    const ucuz = r.sebep.filter(x => UCUZ.includes(x[0])).reduce((t, x) => t + x[1].net, 0) / Math.max(1, r.dn.length);
    return `<section class="k" style="display:grid;gap:10px">
      <div><span class="jp-etiket">処方箋 · Net Kurtarma Reçetesi</span><h2>${baslik}</h2><p class="soluk">${aciklama}</p></div>
      ${r.sebep.map(([k, x]) => `<div class="sb"><span><b>${SEBEP[k][0]}</b></span><span>${x.n} soru · <b>${of(x.net)} net</b></span><span class="sbc"><i style="width:${(x.net / mx) * 100}%"></i></span></div>`).join('')}
      ${ucuz >= 1 ? `<p class="yorum y2">En ucuz netin: Deneme başına +${of(ucuz)} net sırf işlem, dikkat ve turlamadan hiç yeni konu çalışmadan geri gelir!</p>` : ''}
      ${r.sebep.slice(0, 2).map(([k]) => `<div class="kural">${simge('ok', 'var(--akane)')}<div><h3>${SEBEP[k][0]}</h3><p class="soluk">${SEBEP[k][2]}</p></div></div>`).join('')}
      ${r.geri.length ? `<div><h3>2 Denemedir Kaçan Konular</h3><div class="sira" style="margin-top:6px">${r.geri.slice(0, 4).map(u => `<button class="b a" data-durak="${es(u)}">${es(BIRIM[u]?.n || u)}</button>`).join('')}</div></div>` : ''}
    </section>`;
  }

  function analizEkran() {
    const k = A.k, n = k && D.net[k];
    const ust = p => `<div class="ust"><div><button class="b a" data-adim="0">← Denemelere dön</button></div><h1>${A.tek ? 'Hızlı Net Girişi' : ADIM[A.adim - 1][0]}</h1>${A.tek ? '' : `<div class="adimlar">${ADIM.map((_, i) => `<i class="${i < A.adim ? 'd' : ''}"></i>`).join('')}</div>`}<p>${p}</p></div>`;

    if (A.adim === 1) {
      return ust('Cevap anahtarına henüz bakma! Süre tutmadan boşlarına ve emin olmadıklarına dön.') + `<section class="k">
        <div class="kural">${simge('soru', 'var(--akane)')}<div><h3>Neden kör tur?</h3><p class="soluk">Şimdi süresiz çözebildiğin soru "konu eksiği" değil, turlama/süre sorunudur. Cevap anahtarını açarsan bunu ayırt edemezsin.</p></div></div>
        <div class="sira" style="margin-top:12px"><button class="b" data-adim="2">Kör tur bitti → Netleri gir</button></div>
      </section>`;
    }

    if (A.adim === 2) {
      const tur = F.tur || 'tyt', t = TESTLER[tur];
      return ust('Doğru ve yanlış sayılarını gir, neti otomatik hesaplarım.') + `<form class="k" id="netform">
        <div class="ikili">${[['tyt', 'TYT (120 Soru)'], ['ayt', 'AYT (80 Soru)']].map(([x, a]) => `<button type="button" class="b ${tur === x ? 'on' : 'a'}" data-tur="${x}">${a}</button>`).join('')}</div>
        <div class="dy">${t.map(([x, a, m]) => `<b>${a}<small>${m} soru</small></b><label>Doğru<input id="f-${x}d" data-f="${x}d" inputmode="numeric" value="${es(F[x + 'd'] ?? '')}"></label><label>Yanlış<input id="f-${x}y" data-f="${x}y" inputmode="numeric" value="${es(F[x + 'y'] ?? '')}"></label><output id="o-${x}">0</output>`).join('')}</div>
        <div class="ikili">
          <label for="f-ad">Deneme Adı<input id="f-ad" data-f="ad" value="${es(F.ad || '')}" placeholder="Özdebir / 3D Türkiye Geneli" maxlength="28"></label>
          <label for="f-d">Tarih<input id="f-d" data-f="d" type="date" value="${F.d || bugun}" max="${bugun}"></label>
        </div>
        <p id="nethata" role="alert" style="margin-top:8px"></p>
        <div class="sira" style="margin-top:12px">
          <button class="b" type="submit">Neti Kaydet</button>
          ${k && n ? '<button type="button" class="b a" data-netsil="1">Denemeyi Sil</button>' : ''}
        </div>
      </form>`;
    }

    if (!n) return ust('Önce deneme netini kaydetmelisin.') + `<button class="b" data-adim="2">Net Gir</button>`;
    const l = sorular(k), tt = testler(k), q = tt.find(x => x[0] === F.qt) || tt[0];

    if (A.adim === 3) {
      const ek = EK_KONU[aytMi(k) ? 'ayt' : 'tyt'][q[0]] || [];
      const dersMap = aytMi(k) ? { m: ['amat', 'geo'], f: ['afiz'], k: ['akim'], b: ['abiy'] } : { m: ['mat', 'geo'], t: ['tur'], f: ['fiz', 'kim', 'biy'], s: [] };
      const uList = UNITS.filter(u => (dersMap[q[0]] || []).includes(u.s));
      return ust(`${kacan(k)} soru kaçmış (${l.length} tanesini yazdın). Çalıştığın konulardan en kritik 5-8 yanlışı seç.`) + `<section class="k" style="display:grid;gap:10px">
        <div class="dortlu">${tt.map(([x, a]) => `<button class="b ${x === q[0] ? 'on' : 'a'}" data-qt="${x}">${a}</button>`).join('')}</div>
        <div class="ikili dar">
          <label for="f-qno">Soru No<input id="f-qno" data-f="qno" inputmode="numeric" value="${es(F.qno || '')}" maxlength="2"></label>
          <label for="f-qu">Konu<select id="f-qu" data-f="qu"><option value="">Konu seç...</option>${ek.map(x => `<option ${F.qu === x ? 'selected' : ''}>${es(x)}</option>`).join('')}${uList.map(u => `<option value="${u.id}" ${F.qu === u.id ? 'selected' : ''}>${es(u.n)}</option>`).join('')}</select></label>
        </div>
        <div class="ikili">${[[1, 'Yanlış (-0,25)'], [0, 'Boş']].map(([x, a]) => `<button class="b ${(F.qy ?? 1) === x ? 'on' : 'a'}" data-qy="${x}">${a}</button>`).join('')}</div>
        <p id="nethata" role="alert"></p>
        <h3>Neden kaçtı? (Dokununca eklenir)</h3>
        ${Object.entries(SEBEP).map(([x, [a, b]]) => `<button class="b sebep" data-sebep="${x}">${a}<small>${b}</small></button>`).join('')}
      </section>
      ${l.length ? `<section class="k"><h2>Eklenen Sorular (${l.length})</h2>${l.slice().reverse().map(([id, x]) => `<div class="is iki"><div class="ad">${tt.find(t => t[0] === x.t)?.[1]} #${x.no}: ${es(BIRIM[x.u]?.n || x.u)}<small>${x.y ? 'Yanlış' : 'Boş'} · ${SEBEP[x.r][0]}</small></div><button class="ac" data-qsil="${es(id)}">Sil</button></div>`).join('')}</section>` : ''}
      <button class="b yesil" data-adim="4">Reçeteyi Göster →</button>`;
    }

    const gorev = P[0]?.b.flatMap(b => b.isler).find(i => i.ad === 'analiz' && !bittiMi(i.id));
    return ust(`${es(denemeAd(k))} · Toplam ${of(topNet(k, n))} Net`) +
      (receteKart(recete({ [k]: n }, D.analiz), 'Deneme Reçetesi', 'En çok net kaybettiren kök sebepler:') || '<section class="k"><p>Soru eklemediğin için reçete oluşmadı.</p></section>') +
      `<div class="sira"><button class="b" data-bitir="${gorev?.id || ''}">${gorev ? 'Analizi bitir ve tikle' : 'Tamamla'}</button><button class="b a" data-adim="3">+ Soru ekle</button><button class="b a" data-adim="2">Neti düzenle</button></div>`;
  }

  function kasaEkran() {
    const l = kasaBekleyen(D.net, D.analiz, bugun);
    const topKasa = Object.values(D.analiz).filter(x => x && !x.d && D.net[x.dn] && x.son && x.kutu < 3).length;
    return `<div class="ust"><div><button class="b a" data-adim="0">← Denemelere dön</button></div><span class="jp-etiket">封印庫 · 3-10-30 Gün Soru Kasası</span><h1>Soru Kasası</h1><p>${l.length ? `Bugün tekrar çözeceğin ${l.length} deneme sorusu var.` : `Bugün bekleyen soru yok (Kasada toplam ${topKasa} aktif soru var).`}</p></div>
    ${l.slice(0, 12).map(([id, x]) => `<section class="k"><h3>${es(denemeAd(x.dn))} · ${testler(x.dn).find(t => t[0] === x.t)?.[1]} #${x.no}</h3><p class="soluk">${es(BIRIM[x.u]?.n || x.u)} · Kutu ${x.kutu + 1}/3</p><div class="ikili" style="margin-top:8px"><button class="b" data-coz="${es(id)}">Çözdüm</button><button class="b a" data-bak="${es(id)}">Çözemedim (Başa dön)</button></div></section>`).join('')}`;
  }

  function denemeEkran() {
    if (alt === 'kasa') return kasaEkran();
    if (A.adim) return analizEkran();
    const l = Object.entries(D.net).filter(e => e[1]).sort((a, b) => a[0] < b[0] ? 1 : -1);
    const r = recete(D.net, D.analiz), bk = kasaBekleyen(D.net, D.analiz, bugun).length;
    const topKasa = Object.values(D.analiz).filter(x => x && !x.d && D.net[x.dn] && x.son && x.kutu < 3).length;
    const ot = ortalama(D.net, false), oa = ortalama(D.net, true);

    const tablo = ayt => {
      const x = l.filter(([k]) => aytMi(k) === ayt), m = ayt ? 80 : 120;
      if (!x.length) return '';
      return `<section class="k"><h2>${ayt ? 'AYT Denemeleri (80 Net)' : 'TYT Denemeleri (120 Net)'}</h2>
        ${x.slice(0, 15).map(([k, n]) => {
          const hdf = cizgi(k.slice(0, 10), ayt ? 2 : 1), s = sorular(k);
          return `<button class="net" data-dn="${es(k)}">
            <span>${tarih(k)}</span>
            <span class="cz">${testler(k).map(([a, , , c]) => `<i style="width:${(Math.max(0, +n[a] || 0) / m) * 100}%;background:var(${c})"></i>`).join('')}<em style="left:${(hdf / m) * 100}%" title="Hedef çizgisi: ${of(hdf)}"></em></span>
            <b>${of(topNet(k, n))}</b>
            <small>${es(n.ad || (ayt ? 'AYT Denemesi' : 'TYT Denemesi'))} · ${s.length ? `${s.length} soru analiz edildi` : 'Analiz için dokun'} · Hedef çizgisi: ${of(hdf)}</small>
          </button>`;
        }).join('')}
        <div class="lej">${TESTLER[ayt ? 'ayt' : 'tyt'].map(([, a, , c]) => `<span style="--c:var(${c})">${a}</span>`).join('')}<span class="cz_">TJÜ Hedef Çizgisi</span></div>
      </section>`;
    };

    return `<div class="ust">
      <span class="jp-etiket">試練記録 · Perşembe Denemeleri & Analiz</span>
      <h1>Denemeler</h1>
      <p>${ot == null && oa == null ? 'Başlangıç bandın: TYT 75-83, AYT 30-40. İlk Perşembe denemeni girerek grafik ve reçeteyi başlat!' : `Son 4 deneme ortalaman: ${ot != null ? `TYT <b>${of(ot)}</b>` : ''}${ot != null && oa != null ? ' · ' : ''}${oa != null ? `AYT <b>${of(oa)}</b>` : ''}`}</p>
    </div>
    <div class="sira">
      <button class="b" data-adim="1">4 Adımlı Deneme Analizi</button>
      <button class="b a" data-adim="2" data-tek="1">Sadece Net Gir</button>
    </div>
    ${topKasa ? `<button class="k serit" data-kasa="1"><span class="dugum-rozet" style="background:var(--akane);color:#fff">${simge('kilit', '#fff')}</span><div><b>Deneme Soru Kasası</b><small style="margin:0">${bk ? `${bk} soru bugün tekrar bekliyor` : 'Bugün bekleyen yok'} · Toplam ${topKasa} soru</small></div></button>` : ''}
    ${r.n ? receteKart(r, 'Son 4 Deneme Ortak Reçeten', 'Tek yanlışa değil, tekrarlayan kayıplara odaklan:') : ''}
    ${tablo(true)}${tablo(false)}`;
  }

  /* ================= HEDEF, RANK, GELİŞİM, ALARM VE AYARLAR ================= */
  function hesapla() {
    const o = $('#sonuc');
    if (!o) return;
    const t = Number(String(F.ht ?? '84').replace(',', '.')), a = Number(String(F.ha ?? '64').replace(',', '.'));
    if (!(t >= 0 && t <= 120 && a >= 0 && a <= 80)) { o.innerHTML = '<p class="soluk">TYT 0-120, AYT 0-80 arasında olmalı.</p>'; return; }
    const s = Math.round(siraTahmin(t, a) * obpKat());
    const yakin = PROGRAM.filter(x => x[0] >= s * 0.88).slice(0, 4);
    o.innerHTML = `<div style="margin-top:10px;padding:10px;background:var(--panel-alt);border-radius:8px">
      <p>Tahmini Başarı Sırası: <b style="font:800 22px 'JetBrains Mono',monospace;color:var(--akane)">${s.toLocaleString('tr')}</b> <span class="soluk">(${Math.round(s * 0.85 / 1000)}k – ${Math.round(s * 1.18 / 1000)}k bandı)</span></p>
      <div style="margin-top:8px">${yakin.map(progSatir).join('')}</div>
    </div>`;
  }

  const progSatir = p => `<div class="satir ${p[1].includes('TJÜ') ? 'tju-vurgu' : ''}">
    <span><b>${es(p[1])}</b><small>${p[2]} · ${p[3]} · ~${of(p[4])} TYT / ~${of(p[5])} AYT</small></span>
    <b>${p[0].toLocaleString('tr')}</b>
  </div>`;

  function hedefEkran() {
    const hdf = aktifHedef();
    const tZumrut = tempoHesap(0.8, 0), tTam = tempoHesap(1.0, 0);
    const bPlani = PROGRAM.filter(p => sehirFiltre === 'hepsi' || p[2].toLocaleLowerCase('tr') === sehirFiltre);

    return geri('TJÜ & Mühendislik Hedefi', 'Türk-Japon Bilim ve Teknoloji Üniversitesi (Devlet · Ücretsiz · İngilizce + Japonca · Ankara Or-An Yerleşkesi)') + `
    <section class="k" style="display:grid;gap:8px">
      <span class="jp-etiket">第一志望 · Ana Hedefini Seç (2026 İlk Alım Verileri)</span>
      ${TJU_HEDEFLER.map(t => `<button class="b ${t.id === hdf.id ? 'on' : 'a'}" style="justify-content:space-between" data-hedefsec="${t.id}">
        <span>${es(t.ad)}</span><span>${t.sira.toLocaleString('tr')} (~${t.tyt}T / ${t.ayt}A)</span>
      </button>`).join('')}
    </section>
    <section class="k" style="display:grid;gap:8px">
      <h2>Bu Tempoyla Yetişir mi?</h2>
      <div><b>Zümrüt Kalkan (%80 haftalık hedef) temposunda:</b><p class="soluk">${tZumrut.yazi}</p><p class="yorum y${tZumrut.y[0]}">${tZumrut.y[1]}</p></div>
      <div style="margin-top:6px"><b>Tam İsabet (%100 haftalık hedef) temposunda:</b><p class="soluk">${tTam.yazi}</p><p class="yorum y${tTam.y[0]}">${tTam.y[1]}</p></div>
    </section>
    <section class="k">
      <h2>Net → Sıra Simülatörü</h2>
      <div class="uclu" style="margin-top:8px">
        <label for="f-ht">TYT Net<input id="f-ht" data-f="ht" inputmode="decimal" value="${es(F.ht ?? '84')}"></label>
        <label for="f-ha">AYT Net<input id="f-ha" data-f="ha" inputmode="decimal" value="${es(F.ha ?? '64')}"></label>
        <label for="notum">OBP (Diploma)<input id="notum" inputmode="decimal" value="${es(ayar().not || 88)}"></label>
      </div>
      <div id="sonuc"></div>
    </section>
    <section class="k">
      <h2>İstanbul & Ankara Mühendislik Tablosu</h2>
      <div class="uclu" style="margin:8px 0">
        ${[['hepsi', 'Tümü'], ['ankara', 'Ankara'], ['istanbul', 'İstanbul']].map(([k, a]) => `<button class="b ${sehirFiltre === k ? 'on' : 'a'}" data-sfiltre="${k}">${a}</button>`).join('')}
      </div>
      ${bPlani.map(progSatir).join('')}
    </section>`;
  }

  function rankEkran() {
    const h = hafta(), kalanGun = 7 - gunFarki(h.pz, bugun);
    return geri('Haftalık Rank & Tempo', `Her Pazartesi sıfırlanır · Bu haftanın bitmesine ${kalanGun} gün var.`) + `
    <section class="k buyuk">${rozet(h.n)}<div><span class="jp-etiket">今週の階級</span><h2>${rankAd(h.n)}</h2><b class="puan">${h.puan}</b><p class="soluk">${siradaki(h)}</p></div>${rankCubuk(h)}</section>
    <div class="ust"><h2>Rütbeler ve Sınava Etkisi</h2><p>1 dakika çalışma = 1 puan. Kapı/Kütüphane mühürleri +10'ar puan.</p></div>
    ${RANK.map((_, i) => i).reverse().map(i => {
      const th = i ? tempoHesap(RANK[i][2], RANK[i][3]) : null;
      return `<section class="k basamak ${h.n === i ? 'burada' : ''}">${rozet(i)}<div><h3>${rankAd(i)}<span>${h.esik(i)} p</span></h3>${th ? `<p class="soluk">${th.yazi}</p><p class="yorum y${th.y[0]}">${th.y[1]}</p>` : '<p class="soluk">Hafta başlangıç noktası.</p>'}</div></section>`;
    }).join('')}`;
  }

  function gelisimEkran() {
    const kg = Object.keys(D.done).filter(k => /^y:.*:kutup$/.test(k) && D.done[k]).length;
    const ASAMA = ['Başlamadı', 'İşleniyor', 'Tamamlandı', 'Tekrarda', 'Kalıcı (極)'];
    const konuDurum = u => {
      const l = ISLER[u.s].filter(i => i.u === u.id), b = l.filter(i => bittiMi(i.id)).length;
      if (!b) return 0; if (b < l.length) return 1;
      const tk = Object.entries(D.olcum).filter(([k, x]) => k.startsWith('t:r:') && bittiMi(k.slice(2)) && String(x).split(' ').includes(u.id)).length;
      return !tk ? 2 : tk >= 2 ? 4 : 3;
    };
    const ks = UNITS.map(u => [u, konuDurum(u)]);
    const r = rapor(UNITS, D.olcum, D.done, bugun);
    return geri('Gelişim & Hafıza Aşamaları', 'Kütüphane disiplinin ve konuların hafızadaki yeri.') + `
    <section class="k">
      <span class="jp-etiket">習慣 · Kütüphane & Masa Zinciri</span>
      <h2>${kg} aktif çalışma günü mühürlendi</h2>
      <div style="margin:8px 0">${cubuk(Math.min(1, kg / 60), 15, 'var(--take)')}</div>
      <p class="soluk">Sensei Kasasında <b>${Sensei.state.sorular.length}</b> fotoğraflı soru ve <b>${Sensei.state.ozetler.length}</b> formül/özet kartı birikti.</p>
    </section>
    <section class="k"><h2>Konuların Hafıza Aşamaları (${UNITS.length} Konu)</h2>
      ${[4, 3, 2, 1, 0].map(n => {
        const x = ks.filter(k => k[1] === n);
        return x.length ? `<details><summary><span>${ASAMA[n]}</span><span class="orn">${x.length} konu</span></summary><p class="soluk">${x.map(k => es(k[0].n)).join(' · ')}</p></details>` : '';
      }).join('')}
    </section>
    ${r.mola[0] + r.soru[1] + r.video[1] > 30 ? `<section class="k"><h2>Son 7 Gün Odak Raporu</h2>${r.mola[0] ? `<p>Planlanan mola: ${saat(r.mola[0])}, gerçekleşen: <b>${saat(r.mola[1])}</b>.</p>` : ''}</section>` : ''}`;
  }

  function ayarEkran() {
    const a = ayar();
    return geri('Ayarlar & Yedekleme', 'Saat değişiklikleri hem programı hem otomatik ders alarmlarını anında günceller.') + `
    <section class="k" style="display:grid;gap:12px">
      <h2>Görünüm & Ders Başlangıç Saatleri</h2>
      <div class="ikili">
        <button class="b ${a.tema === 'koyu' ? 'on' : 'a'}" data-temasec="koyu">夜 Gece Mürekkebi (Koyu)</button>
        <button class="b ${a.tema === 'acik' ? 'on' : 'a'}" data-temasec="acik">昼 Washi Kağıdı (Açık)</button>
      </div>
      <div class="ikili">
        <label for="s-basd">Pzt-Çar (Dershane sonrası)<input id="s-basd" type="time" value="${es(a.basDershane)}"></label>
        <label for="s-bass">Cum-Paz (Kütüphane başlangıç)<input id="s-bass" type="time" value="${es(a.basSerbest)}"></label>
      </div>
      <div class="ikili">
        <label for="s-pazar">Pazar Düzeni
          <select id="s-pazar"><option value="0" ${!+a.pazarTatil ? 'selected' : ''}>3 Saat Tekrar & Ödev</option><option value="1" ${+a.pazarTatil ? 'selected' : ''}>Tam Dinlenme (Tatil)</option></select>
        </label>
        <label for="s-par">Paragraf Branş Sıklığı
          <select id="s-par"><option value="0" ${!+a.paragrafHerGun ? 'selected' : ''}>Gün Aşırı (25 dk)</option><option value="1" ${+a.paragrafHerGun ? 'selected' : ''}>Her Çalışma Günü</option></select>
        </label>
      </div>
    </section>

    <section class="k" style="display:grid;gap:10px">
      <h2>Tam Paket Yedeği (Fotoğraflar + Rehber.md + Tikler)</h2>
      <button class="b" type="button" data-senseizip="1">${simge('klasor', '#fff', 'width="16" height="16"')} Tüm Klasörü (.zip) İndir</button>
      <button class="b a" type="button" data-paketyukle="1">ZIP Paketinden Geri Yükle</button>
      <details>
        <summary><span>Sadece Tik & Net Metin Yedeği</span><span class="orn">JSON</span></summary>
        <div style="display:grid;gap:8px;margin-top:8px">
          <button class="b a" data-yedek="al">Metin Yedeğini Kopyala</button>
          <textarea id="yedek" rows="3" placeholder="Metin yedeğini buraya yapıştır..."></textarea>
          <button class="b a" data-yedek="yukle">Metin Yedeğini Yükle</button>
        </div>
      </details>
    </section>`;
  }

  const geri = (b, p) => `<div class="ust"><div><button class="b a" data-alt="">← Menüye dön</button></div><h1>${b}</h1><p>${p}</p></div>`;

  function menuEkran() {
    if (alt === 'alarm') return alarmEkran();
    if (alt === 'hedef') return hedefEkran();
    if (alt === 'rank') return rankEkran();
    if (alt === 'gelisim') return gelisimEkran();
    if (alt === 'ayar') return ayarEkran();

    const rh = hafta(), hdf = aktifHedef(), sr = AlarmMerkezi.siradakiAlarm(ayar());
    const yuzde = s => { const l = ISLER[s] || []; return l.filter(i => bittiMi(i.id)).reduce((t, i) => t + i.dk, 0) / Math.max(1, l.reduce((t, i) => t + i.dk, 0)); };
    const maddeler = [
      ['alarm', 'zil', 'Otomatik Ders & Hafta Sonu Alarmları', sr ? `Sıradaki: ${sr.gunAd} ${sr.saat} (${sr.baslik})` : 'Güne özel alarm kur'],
      ['hedef', 'bayrak', 'TJÜ & Mühendislik Hedefi', `${hdf.ad} (${hdf.sira.toLocaleString('tr')}) · Net simülatörü & B planı`],
      ['rank', 'kupa', 'Haftalık Rank & Tempo', `${rankAd(rh.n)} · ${rh.puan} puan`],
      ['gelisim', 'abiy', 'Gelişim & Hafıza', `Kütüphane zinciri · ${Sensei.state.sorular.length} foto soru · ${Sensei.state.ozetler.length} özet`],
      ['ayar', 'ayar', 'Ayarlar & Klasör Yedekleme', 'Tema (Gece/Washi), dershane saatleri, ZIP arşivi']
    ];

    return `<div class="ust">
      <span class="jp-etiket">総覧 · YKS Rotam — TJÜ Yolu</span>
      <h1>Hedef & Komuta</h1>
      <p>TYT'ye <b>${Math.max(0, gunFarki(bugun, TYT_GUN))}</b>, AYT'ye <b>${Math.max(0, gunFarki(bugun, AYT_GUN))}</b> gün kaldı.</p>
    </div>
    <section class="k" style="display:grid;gap:7px">
      <h2>AYT & Geometri İlerlemen</h2>
      ${['amat', 'geo', 'akim', 'afiz', 'abiy'].map(s => `<div style="display:grid;grid-template-columns:116px minmax(0,1fr) 40px;gap:8px;align-items:center;font-size:13px"><b>${DERS[s].replace(' (TYT+AYT)', '')}</b>${cubuk(yuzde(s), 12, `var(--${s})`)}<span style="text-align:end;font-family:'JetBrains Mono',monospace">%${Math.round(yuzde(s) * 100)}</span></div>`).join('')}
    </section>
    <div class="menu-liste">
      ${maddeler.map(([k, ik, b, s]) => `<button data-alt="${k}"><span class="ikon-kutu">${simge(ik)}</span><span><b>${b}</b><small>${es(s)}</small></span>${simge('ok', 'var(--muted)')}</button>`).join('')}
    </div>`;
  }

  /* ================= ÇİZİM VE 5 ANA SEKME ================= */
  const SEK = [
    ['bugun', 'torii', 'Bugün', bugunEkran],
    ['sensei', 'sensei', 'Sensei', senseiEkran],
    ['dersler', 'tur', 'Dersler', dersEkran],
    ['deneme', 'grafik', 'Deneme', denemeEkran],
    ['menu', 'menu', 'Hedef', menuEkran]
  ];

  function ciz() {
    temaUygula();
    hizKur();
    P = plan(UNITS, durum(), bugun);
    if (!P.length) P = [{ d: bugun, tur: 'bitti', b: [], kutu: [], dk: 0 }];
    const acikDetay = [...ekran.querySelectorAll('details[open]')].map(d => d.id).filter(Boolean);
    ekran.innerHTML = SEK.find(s => s[0] === sekme)[3]();
    acikDetay.forEach(i => { const e = document.getElementById(i); if (e) e.open = true; });
    $('#nav').innerHTML = SEK.map(([k, i, a]) => `<button data-git="${k}" ${k === sekme ? 'aria-current="page"' : ''}>${simge(i)}${a}</button>`).join('');
    patikaCiz(); hesapla(); netYaz();
    const kg = gunFarki(bugun, TYT_GUN);
    $('#gunsay').innerHTML = kg > 0 ? `${simge('torii', 'var(--akane)', 'width="15" height="15"')} TYT ${kg}g · TJÜ` : kg === 0 ? 'TYT Günü!' : kg === -1 ? 'AYT Günü!' : '合格!';
  }

  function yolla(adim) {
    const k = $('#yolcu'); if (!k) return;
    const y = yolDurum(), n = y.l.length, f = y.yer - (yolKonum ?? y.yer);
    if (yolKonum === null || az.matches || f < 0) yolKonum = y.yer;
    else if (f > 4) yolKonum = y.yer - 4;
    const g = y.yer - yolKonum;
    if (adim && g > 0) yolKonum = g < 0.02 ? y.yer : yolKonum + Math.max(0.02, Math.min(0.12, g * 0.12));
    const p = yolYer(yolKonum, n);
    k.style.left = (p.x / 1.8) + '%';
    k.style.top = ((p.y / yolBoy(n)) * 100) + '%';
    yolcuCiz(k.getContext('2d'), az.matches ? 0 : kare, g > 0.02);
    if (!adim || g <= 0.02) try { localStorage.setItem(KEY + 'yol', JSON.stringify(yolKonum)); } catch {}
  }
  const patikaCiz = () => { const k = $('#patika'); if (!k) return; const y = yolDurum(); yolCiz(k.getContext('2d'), y.l.length, y.yer); yolla(); };

  function tikle(id, el) {
    const v = !bittiMi(id), eskiRank = hafta().n;
    if (v) { titre(25); patlat(el); } else titre(10);
    const tk = id.match(/^r:.{10}:tekrar(45)?(?::(\d+))?$/);
    if (v && tk) koy('olcum', 't:' + id, tekrarlar(UNITS, durum().done, bugun, D.olcum, tekrarSay(+tk[2] || 25)).map(u => u.id).join(' ') || '-');
    const iz = scrollY;
    koy('done', id, v ? bugun : '');
    ciz(); scrollTo(0, iz);
    const yeniRank = hafta().n;
    if (v && yeniRank > eskiRank) { titre([40, 60, 40, 60, 120]); bildir(`Yeni Mühür: ${rankAd(yeniRank)}!`); return; }
    if (v) {
      const t = P[0].b.flatMap(b => b.isler);
      if (t.length && t.every(tamam)) { titre([40, 60, 120]); bildir('Bugünün tüm eğitimi tamamlandı (完了)!'); }
      else if (id === yolId('kapi')) bildir('Torii kapısından geçtin (+10 puan)!');
      else if (id === yolId('kutup')) bildir('Masadasın! İlk bloğu başlat (+10 puan).');
    }
  }

  /* ================= ÇALAN ALARM TAM EKRAN MODALI ================= */
  AlarmMerkezi.onAlarmDegisti(al => {
    const m = $('#alarm-modal');
    if (!m) return;
    if (!al) { m.hidden = true; return; }
    m.hidden = false;
    m.innerHTML = `<span class="jp-etiket">目覚まし · Ders Alarmı Çalıyor</span>
      <div class="dev-saat">${es(al.saat)}</div>
      <h2>${es(al.baslik)}</h2>
      <p style="color:#94A3B8;max-width:340px">${es(al.aciklama || '')}</p>
      <div class="sira" style="width:100%;max-width:360px;margin-top:8px">
        <button class="b yesil" data-alarmaksiyon="basla">Masadayım · İlk Bloğu Başlat</button>
        <button class="b a" data-alarmaksiyon="ertele">5 Dakika Ertele</button>
        <button class="b a" data-alarmaksiyon="kapat">Alarmı Kapat</button>
      </div>`;
  });

  /* ================= DOSYA GİRDİLERİ (FOTOĞRAF & ARŞİV PAKETİ) ================= */
  async function fotoSecildi(file) {
    if (!file) return;
    try {
      bildir('Fotoğraf kaydediliyor...');
      const dataUrl = await Sensei.fotoKucult(file);
      const ders = F.sders || 'amat';
      const yeni = await Sensei.soruOlustur({ ders, konu: '', fotoDataUrl: dataUrl, bugun });
      aktifSoruId = yeni.id;
      sekme = 'sensei'; senseiAlt = 'soru';
      ciz(); scrollTo(0, 0);
      if (Sensei.apiKeyAl()) {
        // Otomatik olarak Sensei'nin konuyu tespit edip "nerede takıldın?" sormasını başlat
        senseiSohbetTetikle(yeni.id, '', false);
      } else {
        bildir('Fotoğraf kasaya kaydedildi! Gemini köprüsüne gönderebilirsin.');
      }
    } catch {
      bildir('Fotoğraf okunamadı.');
    }
  }

  $('#foto-sec-kamera')?.addEventListener('change', e => { fotoSecildi(e.target.files?.[0]); e.target.value = ''; });
  $('#foto-sec-galeri')?.addEventListener('change', e => { fotoSecildi(e.target.files?.[0]); e.target.value = ''; });
  $('#paket-yukle-input')?.addEventListener('change', async e => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try {
      const ekYedek = await Sensei.pakettenYukle(f);
      if (ekYedek) {
        try {
          const y = JSON.parse(ekYedek);
          for (const a of ALAN) if (y[a] && typeof y[a] === 'object') D[a] = { ...D[a], ...y[a] };
          yerel(); gec();
        } catch {}
      }
      ciz(); bildir('Klasör paketi, fotoğraflar ve GeminiRehber.md geri yüklendi!');
    } catch (err) {
      bildir('Paket yüklenemedi: ' + (err?.message || 'Hatalı dosya'));
    }
  });

  async function senseiSohbetTetikle(soruId, mesaj, dogrudanCoz) {
    senseiYukleniyor = true; ciz();
    try {
      const s = Sensei.state.sorular.find(x => x.id === soruId);
      await Sensei.soruMesajGonder(soruId, mesaj, { bugun, dersAd: DERS[s?.ders] || 'YKS', dogrudanCoz });
      F.schat = '';
      senseiYukleniyor = false; ciz();
    } catch (err) {
      senseiYukleniyor = false; ciz();
      bildir('Gemini bağlantı hatası: ' + (err?.message === 'API_YOK' ? 'Önce API anahtarı gir veya Köprü düğmesini kullan.' : err?.message));
    }
  }

  /* ================= OLAY DİNLEYİCİLERİ ================= */
  document.addEventListener('click', async e => {
    const img = e.target.closest('[data-fotozoom]');
    if (img) { fotoTam = fotoTam === img.dataset.fotozoom ? false : img.dataset.fotozoom; const y = scrollY; ciz(); scrollTo(0, y); return; }

    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'tematus') { koy('ayar', 'tema', ayar().tema === 'koyu' ? 'acik' : 'koyu'); ciz(); sahne(); return; }
    if (b.id === 'alarmtus') { sekme = 'menu'; alt = 'alarm'; titre(15); ciz(); scrollTo(0, 0); return; }
    const s = b.dataset;

    // Çalan alarm aksiyonları
    if (s.alarmaksiyon) {
      const aktif = AlarmMerkezi.aktifAl();
      if (s.alarmaksiyon === 'kapat') AlarmMerkezi.alarmDurdur();
      else if (s.alarmaksiyon === 'ertele') { const st = AlarmMerkezi.ertele5Dk(aktif?.baslik); bildir(`Alarm ${st} saatine ertelendi.`); ciz(); }
      else if (s.alarmaksiyon === 'basla') { AlarmMerkezi.alarmDurdur(); if (!bittiMi(yolId('kutup'))) koy('done', yolId('kutup'), bugun); const x = siraIs(); if (x) calis(x); else ciz(); }
      return;
    }

    // Alarm merkezi kontrolleri
    if (s.alarmmaster) { const c = AlarmMerkezi.al(); c.acik = !c.acik; AlarmMerkezi.kaydet(); titre(15); ciz(); return; }
    if (s.alarmtest) { AlarmMerkezi.sesCalBirKez(); bildir('Alarm sesi çalındı.'); return; }
    if (s.alarmizin) { const iz = await AlarmMerkezi.bildirimIzniIste(); ciz(); bildir(iz === 'granted' ? 'Bildirim izni açıldı!' : 'Tarayıcı ayarlardan bildirim izni kapalı.'); return; }
    if (s.alarmsifirla) { AlarmMerkezi.sifirlaOtomatik(); ciz(); bildir('Alarmlar ders saatlerine göre sıfırlandı.'); return; }
    if (s.alarmics) { AlarmMerkezi.icsIndir(ayar(), s.alarmics === 'haftasonu'); bildir('Takvim/Alarm dosyası indirildi; açarak telefona kaydet.'); return; }
    if (s.agun !== undefined) { const c = AlarmMerkezi.al(), g = c.gunler[+s.agun]; if (g) { g.aktif = !g.aktif; AlarmMerkezi.kaydet(); ciz(); } return; }
    if (s.ahaz !== undefined) { const c = AlarmMerkezi.al(), g = c.gunler[+s.ahaz]; if (g) { g.hazirlik = !g.hazirlik; AlarmMerkezi.kaydet(); ciz(); } return; }
    if (s.aders !== undefined) { const c = AlarmMerkezi.al(), g = c.gunler[+s.aders]; if (g) { g.ders = !g.ders; AlarmMerkezi.kaydet(); ciz(); } return; }
    if (s.oagun !== undefined) { const g = +s.oagun; ozelAlarmGunSec = ozelAlarmGunSec.includes(g) ? ozelAlarmGunSec.filter(x => x !== g) : [...ozelAlarmGunSec, g]; ciz(); return; }
    if (s.oatoggle) { const c = AlarmMerkezi.al(), x = c.ozelAlarmlar.find(o => o.id === s.oatoggle); if (x) { x.aktif = !x.aktif; AlarmMerkezi.kaydet(); ciz(); } return; }
    if (s.oasil) { const c = AlarmMerkezi.al(); c.ozelAlarmlar = c.ozelAlarmlar.filter(o => o.id !== s.oasil); AlarmMerkezi.kaydet(); ciz(); return; }

    // Sensei kontrolleri
    if (s.salt) { senseiAlt = s.salt; titre(10); ciz(); scrollTo(0, 0); return; }
    if (s.senseisoru) { F.sders = s.senseisoru; sekme = 'sensei'; senseiAlt = 'soru'; ciz(); scrollTo(0, 0); return; }
    if (s.fotosec) { $(s.fotosec === 'kamera' ? '#foto-sec-kamera' : '#foto-sec-galeri')?.click(); return; }
    if (s.senseibaslat) { if (aktifSoruId) senseiSohbetTetikle(aktifSoruId, '', s.senseibaslat === 'coz'); return; }
    if (s.kopru) {
      const sr = Sensei.state.sorular.find(x => x.id === s.kopru);
      const sn = await Sensei.tarayiciKoprusuneGonder(sr, 'soru');
      if (sn === 'kopyalandi') bildir('Rehber komutu panoya kopyalandı, Gemini açıldı!');
      return;
    }
    if (s.ozetkopru) {
      const ist = String(F.oistek || DERS[F.oders || 'akim']).trim();
      await Sensei.tarayiciKoprusuneGonder(null, 'ozet', ist);
      bildir('Özet komutu kopyalandı, Gemini açıldı!');
      return;
    }
    if (s.soruac) { aktifSoruId = s.soruac; sekme = 'sensei'; senseiAlt = 'soru'; F.mkonu = undefined; F.mtakilma = undefined; F.mkural = undefined; F.mcozum = undefined; ciz(); scrollTo(0, 0); return; }
    if (s.fotosil) { await Sensei.soruSil(s.fotosil); if (aktifSoruId === s.fotosil) aktifSoruId = null; ciz(); bildir('Soru fotoğrafı silindi.'); return; }
    if (s.fotook || s.fotoyarin) {
      const id = s.fotook || s.fotoyarin, ok = !!s.fotook;
      const g = await Sensei.soruTekrarCevap(id, ok, bugun);
      titre(25); ciz();
      bildir(ok ? (g?.kutu >= 4 ? 'Garanti mührü aldı (極)!' : `Süper! ${ tarih(g?.sonrakiGun) } günü tekrar soracağım.`) : 'Yarın tekrar karşına çıkacak.');
      return;
    }
    if (s.ozetok || s.ozetyarin) {
      const id = s.ozetok || s.ozetyarin, ok = !!s.ozetok;
      const g = await Sensei.ozetTekrarCevap(id, ok, bugun);
      titre(20); ciz();
      bildir(ok ? (g?.kutu >= 5 ? 'Tam yerleşti (極)!' : `Sonraki tekrar: ${tarih(g?.sonrakiGun)}`) : 'Yarın tekrar gösterilecek.');
      return;
    }
    if (s.ozetsil) { await Sensei.ozetSil(s.ozetsil); ciz(); bildir('Özet kartı silindi.'); return; }
    if (s.keykaydet) { const v = $('#g-apikey')?.value || ''; Sensei.apiKeyYaz(v); ciz(); bildir(v.trim() ? 'Gemini API anahtarı bu cihaza kaydedildi!' : 'API anahtarı kaldırıldı.'); return; }
    if (s.mdkaydet) { const v = $('#rehber-md-alan')?.value || ''; await Sensei.rehberGuncelle(v); bildir('GeminiRehber.md güncellendi!'); return; }
    if (s.mdindir) { Sensei.mdIndir(); bildir('GeminiRehber.md indirildi.'); return; }
    if (s.senseizip) { Sensei.zipIndir(yedekMetni()); bildir('Klasör paketi (GeminiRehber.md + sorular/*.jpg) indiriliyor!'); return; }
    if (s.senseiklasor) { try { await Sensei.klasoreKaydet(yedekMetni()); bildir('Seçtiğin klasöre tüm fotoğraflar ve GeminiRehber.md yazıldı!'); } catch {} return; }
    if (s.paketyukle) { $('#paket-yukle-input')?.click(); return; }

    // Mevcut kontroller
    if (s.tik) return tikle(s.tik, b);
    if (s.kurulum) { koy('ayar', 'kurulumTamam', 1); ciz(); return; }
    if (s.dentur) { koy('ayar', 'denemeTur', { ...(ayar().denemeTur || {}), [bugun]: s.dentur }); titre(15); ciz(); bildir(`Bugünkü deneme ${s.dentur.toUpperCase()} olarak ayarlandı.`); return; }
    if (s.dmod) { dersMod = s.dmod; ciz(); if (dersMod === 'yol') $('#yolcu')?.scrollIntoView({ block: 'center' }); else scrollTo(0, 0); return; }
    if (s.dfiltre) { dersFiltre = s.dfiltre; ciz(); return; }
    if (s.sfiltre) { sehirFiltre = s.sfiltre; ciz(); return; }
    if (s.hedefsec) { koy('ayar', 'hedefId', s.hedefsec); titre(20); ciz(); bildir('Ana hedef güncellendi.'); return; }
    if (s.temasec) { koy('ayar', 'tema', s.temasec); ciz(); sahne(); return; }
    if (s.odevsil) { if (D.odev[s.odevsil]) { koy('odev', s.odevsil, { ...D.odev[s.odevsil], sil: 1 }); ciz(); bildir('Ödev silindi.'); } return; }
    if (s.topluodev) {
      const el = $('#topluodev');
      const satirlar = (el?.value || '').split('\n').map(x => x.trim()).filter(Boolean);
      if (!satirlar.length) { bildir('Önce satırları yapıştır.'); return; }
      satirlar.forEach((st, idx) => {
        const p = st.split('|').map(x => x.trim());
        const id = 'od' + Date.now() + '_' + idx;
        const ders = p.length > 1 ? dersKoduBul(p[0]) : dersKoduBul(st);
        const baslik = p.length > 1 ? p[1] : st;
        const dk = Math.min(180, Math.max(20, parseInt(p[2], 10) || 50));
        koy('odev', id, { id, s: ders, baslik, kaynak: 'Dershane Ödevi', dk, ekGun: bugun, sonGun: gunEkle(bugun, 7) });
      });
      ciz(); bildir(`${satirlar.length} ödev programa eklendi!`);
      return;
    }
    if (s.durak) {
      const u = BIRIM[s.durak];
      if (!u) { sekme = 'menu'; alt = 'hedef'; ciz(); scrollTo(0, 0); return; }
      sekme = 'dersler'; dersMod = 'konu'; dersFiltre = 'hepsi'; alt = null; ciz();
      const d = document.getElementById('k-' + u.id);
      if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); }
      return;
    }
    if (s.defter) return defterAc();
    if (s.yaz) return defterAc(s.yaz);
    if (s.yapti || s.yapamadi) {
      const id = s.yapti || s.yapamadi, x = D.analiz[id]; if (!x) return;
      const z = defterCevap(x, !!s.yapti, bugun);
      koy('analiz', id, z); titre(25); const y = scrollY; ciz(); scrollTo(0, y); bildir(defterSonuc(z)); return;
    }
    if (s.dcoz) {
      const i = s.dcoz.lastIndexOf('|'), id = s.dcoz.slice(0, i), x = D.analiz[id]; if (!x) return;
      koy('analiz', id, { ...x, son: bugun, coz: bugun, kutu: +s.dcoz.slice(i + 1) });
      titre(15); const y = scrollY; ciz(); scrollTo(0, y); return;
    }
    if (s.pay) { const [id, dk] = s.pay.split('|'); koy('olcum', `p:${bugun}:${id}`, +dk); titre(25); ciz(); bildir('Bugünkü pay kaydedildi.'); return; }
    if (s.basla) { const x = siraIs(); if (x) calis(x); return; }
    if (s.odak !== undefined) { const blk = P[0].b[+s.odak], i = blk?.isler.find(x => !tamam(x)); if (i) calis({ i, b: blk }); return; }
    if (s.kasa) { sekme = 'deneme'; alt = 'kasa'; A.adim = 0; ciz(); scrollTo(0, 0); return; }
    if (s.analiz) { const k = D.net[gunDeneme()] ? gunDeneme() : null; sekme = 'deneme'; alt = null; analizAc(k); return; }
    if (s.dn) return analizAc(s.dn);
    if (s.adim !== undefined) {
      const n = +s.adim; alt = null;
      if (n === 1 || s.tek) { A = { k: null, adim: n, tek: !!s.tek }; F = { d: bugun, tur: gunDeneme().endsWith(':ayt') ? 'ayt' : 'tyt' }; }
      else { if (!n) A = { k: null, adim: 0, tek: false }; else A.adim = n; if (n === 2 && A.k) formDoldur(A.k); }
      ciz(); scrollTo(0, 0); return;
    }
    if (s.tur) { F.tur = s.tur; ciz(); netYaz(); return; }
    if (s.qt) { F.qt = s.qt; F.qu = ''; ciz(); return; }
    if (s.qy !== undefined) { F.qy = +s.qy; ciz(); return; }
    if (s.sebep) return soruEkle(s.sebep);
    if (s.qsil) { koy('analiz', s.qsil, 0); ciz(); return; }
    if (s.coz || s.bak) {
      const id = s.coz || s.bak, x = D.analiz[id]; if (!x) return;
      const kutu = s.coz ? x.kutu + 1 : 0;
      koy('analiz', id, { ...x, kutu, son: bugun });
      ciz(); bildir(kutu > 2 ? 'Tamamen öğrenildi, kasadan çıktı!' : `${KASA_GUN[kutu]} gün sonra tekrar sorulacak.`); return;
    }
    if (s.bitir !== undefined) {
      A = { k: null, adim: 0, tek: false };
      if (s.bitir) { sekme = 'bugun'; alt = null; ciz(); const t = document.querySelector(`[data-tik="${CSS.escape(s.bitir)}"]`); if (t) tikle(s.bitir, t); }
      else { ciz(); scrollTo(0, 0); }
      return;
    }
    if (s.knot) {
      const [u, n] = s.knot.split('|');
      koy('olcum', 'k:' + u, +n); koy('olcum', 'g:' + u, bugun);
      titre(25); ciz();
      bildir(['+30 dk ek soru bloğu eklendi.', '3, 10 ve 30 gün sonra tekrar gelecek.', 'Sağlam! 10 ve 30 gün sonra kontrol edilecek.'][+n]);
      return;
    }
    if (s.rank) { sekme = 'menu'; alt = 'rank'; ciz(); scrollTo(0, 0); return; }
    if (s.git) { sekme = s.git; alt = null; A.adim = 0; titre(10); ciz(); scrollTo(0, 0); return; }
    if (s.alt !== undefined) {
      if (s.alt === 'odev') { sekme = 'bugun'; alt = 'odev'; }
      else { sekme = 'menu'; alt = s.alt || null; }
      titre(10); ciz(); scrollTo(0, 0); return;
    }
    if (s.hafta) { acikHafta = acikHafta === s.hafta ? '' : s.hafta; const y = scrollY; ciz(); scrollTo(0, y); return; }
    if (s.ek) { koy('ek', bugun, Math.max(0, (D.ek[bugun] || 0) + (+s.ek))); ciz(); return; }
    if (s.kisa) { koy('kisa', bugun, D.kisa[bugun] ? 0 : 1); ciz(); scrollTo(0, 0); return; }
    if (s.konu) {
      const x = HEPSI.filter(i => i.u === s.konu), tam = x.every(i => bittiMi(i.id));
      for (const i of x) koy('done', i.id, tam ? '' : gunEkle(bugun, -1) + 't');
      titre(25); const y = scrollY; ciz(); scrollTo(0, y);
      bildir(tam ? 'Konu tekrar programa alındı.' : 'Konu tamamlandı olarak işaretlendi (済).');
      return;
    }
    if (s.netsil) {
      if (!s.emin) { b.dataset.emin = '1'; b.textContent = 'Onayla: Sorularla birlikte sil'; return; }
      for (const [id] of sorular(A.k)) koy('analiz', id, 0);
      koy('net', A.k, 0); A = { k: null, adim: 0, tek: false }; ciz(); bildir('Deneme silindi.'); return;
    }
    if (s.yedek) {
      const k = $('#yedek');
      if (s.yedek === 'al') {
        const t = yedekMetni();
        (navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => bildir('Yedek panoya kopyalandı!'), () => { k.value = t; k.select(); bildir('Kutudaki metni kopyala.'); });
      } else {
        try {
          const y = JSON.parse((k.value || '').trim());
          if (!y || typeof y.done !== 'object') throw Error();
          for (const a of ALAN) if (y[a] && typeof y[a] === 'object') D[a] = { ...D[a], ...y[a] };
          yerel(); gec(); ciz(); bildir('Yedek başarıyla yüklendi!');
        } catch { bildir('Geçersiz yedek metni.'); }
      }
      return;
    }
    if (s.o) odakTus(s.o);
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'f-dkit') { F.dkit = t.value; ciz(); return; }
    if (t.id === 'al-ses') { const c = AlarmMerkezi.al(); c.ses = t.value; AlarmMerkezi.kaydet(); AlarmMerkezi.sesCalBirKez(); ciz(); return; }
    if (t.id === 'al-haz') { const c = AlarmMerkezi.al(); c.hazirlikFark = +t.value; AlarmMerkezi.kaydet(); ciz(); bildir('Hafta sonu hazırlık süresi güncellendi.'); return; }
    if (t.dataset?.aozelsaat !== undefined) { const c = AlarmMerkezi.al(), g = c.gunler[+t.dataset.aozelsaat]; if (g) { g.ozelSaat = t.value; AlarmMerkezi.kaydet(); ciz(); bildir('Gün saati güncellendi.'); } return; }
    if (t.id === 'oa-saat') { F.oasaat = t.value; return; }
    if (t.id === 's-basd' && t.value) { koy('ayar', 'basDershane', t.value); ciz(); bildir('Dershane sonrası saat ve alarmlar güncellendi.'); }
    if (t.id === 's-bass' && t.value) { koy('ayar', 'basSerbest', t.value); ciz(); bildir('Kütüphane saati ve hafta sonu alarmları güncellendi.'); }
    if (t.id === 's-pazar') { koy('ayar', 'pazarTatil', +t.value); ciz(); bildir('Pazar düzeni güncellendi.'); }
    if (t.id === 's-par') { koy('ayar', 'paragrafHerGun', +t.value); ciz(); bildir('Paragraf sıklığı güncellendi.'); }
  });

  document.addEventListener('input', e => {
    const k = e.target.dataset?.f;
    if (k) {
      F[k] = e.target.value;
      if (/^[b-z][dy]$/.test(k)) netYaz();
      if (k === 'ht' || k === 'ha') hesapla();
    } else if (e.target.id === 'notum') {
      const v = Number(e.target.value.replace(',', '.'));
      if (v >= 50 && v <= 100) { koy('ayar', 'not', v); hesapla(); }
    }
  });

  function analizAc(k) {
    A = { k, adim: k ? (sorular(k).length ? 4 : 3) : 1, tek: false };
    F = { d: bugun, tur: gunDeneme().endsWith(':ayt') ? 'ayt' : 'tyt' };
    if (k) formDoldur(k);
    ciz(); scrollTo(0, 0);
  }
  function formDoldur(k) {
    const n = D.net[k]; if (!n) return;
    F = { tur: aytMi(k) ? 'ayt' : 'tyt', d: k.slice(0, 10), ad: n.ad || '' };
    for (const [a] of testler(k)) [F[a + 'd'], F[a + 'y']] = dy(n, a);
  }
  function netYaz() {
    for (const [a, , m] of TESTLER[F.tur || 'tyt']) {
      const el = $('#o-' + a), x = +F[a + 'd'] || 0, y = +F[a + 'y'] || 0;
      if (el) el.textContent = x + y <= m ? of(x - y / 4) : '!';
    }
  }
  function soruEkle(r) {
    if (!D.net[A.k]) return;
    const no = +F.qno, q = testler(A.k).find(x => x[0] === F.qt) || testler(A.k)[0];
    const hata = t => { $('#nethata').textContent = t; };
    if (!Number.isInteger(no) || no < 1 || no > q[2]) return hata(`Soru no 1-${q[2]} olmalı.`);
    if (!F.qu) return hata('Konuyu seçmelisin.');
    const id = `${A.k}:${q[0]}${no}`, v = D.analiz[id] || {};
    koy('analiz', id, { dn: A.k, t: q[0], u: F.qu, r, y: F.qy ?? 1, no, kutu: v.kutu || 0, son: v.son || '', yaz: v.yaz || bugun });
    F.qno = ''; F.qu = ''; titre(20); const y = scrollY; ciz(); scrollTo(0, y); bildir(`${q[1]} #${no} eklendi.`);
  }

  document.addEventListener('submit', async e => {
    e.preventDefault();
    if (e.target.id === 'sensei-chat-form') {
      const m = String(F.schat || '').trim();
      if (!m || !aktifSoruId) return;
      await senseiSohbetTetikle(aktifSoruId, m, false);
      return;
    }
    if (e.target.id === 'manuel-soru-form') {
      const s = Sensei.state.sorular.find(x => x.id === aktifSoruId);
      if (!s) return;
      const guncel = {
        ...s,
        konu: F.mkonu ?? s.konu,
        takilma: F.mtakilma ?? s.takilma,
        kural: F.mkural ?? s.kural,
        cozum: F.mcozum ?? s.cozum
      };
      await Sensei.soruKaydet(guncel);
      if (guncel.kural || guncel.takilma) {
        await Sensei.rehbereHataEkle({ tarih: bugun, dersAd: DERS[s.ders] || s.ders, konu: guncel.konu, takilma: guncel.takilma, sebep: 'Manuel Kayıt', kural: guncel.kural });
      }
      ciz(); bildir('Soru notu ve GeminiRehber.md güncellendi!');
      return;
    }
    if (e.target.id === 'ozet-uret-form') {
      const istek = String(F.oistek || '').trim();
      if (!istek) { bildir('Önce istediğin formül veya konuyu yaz.'); return; }
      senseiYukleniyor = true; ciz();
      try {
        const ders = F.oders || 'akim';
        await Sensei.geminiOzetUret({ ders, dersAd: DERS[ders], istek, bugun });
        F.oistek = ''; senseiYukleniyor = false; ciz();
        bildir('Özet kartı oluşturuldu ve aralıklı tekrara eklendi!');
      } catch (err) {
        senseiYukleniyor = false; ciz();
        bildir('Hata: ' + (err?.message || 'Özet üretilemedi.'));
      }
      return;
    }
    if (e.target.id === 'manuel-ozet-form') {
      const bas = String(F.mobas || '').trim(), ic = String(F.moic || '').trim();
      if (!bas || !ic) { bildir('Başlık ve özet içeriğini doldur.'); return; }
      const ders = F.oders || 'akim';
      await Sensei.ozetOlustur({ ders, dersAd: DERS[ders], baslik: bas, icerik: ic, bugun });
      F.mobas = ''; F.moic = ''; ciz();
      bildir('Formül/Özet kartı kaydedildi!');
      return;
    }
    if (e.target.id === 'ozel-alarm-form') {
      const st = $('#oa-saat')?.value || F.oasaat || '21:00';
      const etk = String(F.oaetiket || 'Özel Çalışma Alarmı').trim();
      if (!ozelAlarmGunSec.length) { bildir('En az bir gün seç.'); return; }
      const c = AlarmMerkezi.al();
      c.ozelAlarmlar.push({ id: 'oa' + Date.now(), saat: st, etiket: etk, gunler: [...ozelAlarmGunSec], aktif: true });
      AlarmMerkezi.kaydet(); F.oaetiket = ''; ciz(); bildir('Özel alarm eklendi!');
      return;
    }
    if (e.target.id === 'odevform') {
      const baslik = String(F.obas || '').trim();
      if (!baslik) { $('#nethata').textContent = 'Ödev konusunu veya test aralığını yaz.'; return; }
      const id = 'od' + Date.now();
      koy('odev', id, { id, s: F.os || 'amat', baslik, kaynak: F.okay || KAYNAK_LISTE[0], dk: +F.odk || 50, ekGun: bugun, sonGun: F.oson || gunEkle(bugun, 7) });
      F.obas = ''; titre(25); ciz(); bildir('Dershane ödevi programa yerleştirildi!');
      return;
    }
    if (e.target.id === 'defterform') {
      const kit = String(F.dkit === '+' ? F.dyeni || '' : F.dkit || KAYNAK_LISTE[0]).trim();
      const sf = String(F.dsay || '').trim();
      const nolar = [...new Set(String(F.dsor || '').split(/[^\d]+/).filter(Boolean).map(Number))];
      const hata = t => { $('#nethata').textContent = t; };
      if (!kit) return hata('Kitap adını yaz.');
      if (!sf) return hata('Sayfa numarasını yaz.');
      if (!nolar.length) return hata('Soru numarasını yaz.');
      for (const n of nolar) {
        const id = `d:${kit}:${sf}:${n}`;
        koy('analiz', id, { d: 1, kit, sf, no: n, u: F.dkon || 'am-turev1', k: 0, f: 0, son: bugun, yaz: bugun });
      }
      F.dsor = ''; titre(25); ciz(); bildir(`${nolar.length} soru deftere kaydedildi.`);
      return;
    }
    if (e.target.id === 'netform') {
      const tur = F.tur || 'tyt', o = {};
      for (const [a, ad_, m] of TESTLER[tur]) {
        const x = +(F[a + 'd'] || 0), y = +(F[a + 'y'] || 0);
        if (x < 0 || y < 0 || x + y > m) { $('#nethata').textContent = `${ad_}: doğru + yanlış en fazla ${m} olabilir.`; return; }
        Object.assign(o, { [a]: x - y / 4, [a + 'd']: x, [a + 'y']: y });
      }
      const gun = F.d || bugun, k = gun + (tur === 'ayt' ? ':ayt' : '');
      koy('net', k, { ...o, ad: String(F.ad || '').trim(), yaz: bugun });
      titre(25);
      A = A.tek ? { k: null, adim: 0, tek: false } : { k, adim: 3, tek: false };
      ciz(); scrollTo(0, 0); bildir('Deneme neti kaydedildi!');
    }
  });

  /* ================= ODAK SAYACI (50 DK BLOK + 5 DK SORU UYARISI) ================= */
  let O = null, oz, kilit = null;
  const SORU_MS = 3e5, MOLA_UST = 90;
  const oOku = () => { try { O = JSON.parse(localStorage.getItem(KEY + 'odak') || 'null'); } catch { O = null; } };
  const oKay = () => { try { O ? localStorage.setItem(KEY + 'odak', JSON.stringify(O)) : localStorage.removeItem(KEY + 'odak'); } catch {} };
  const siraIs = () => { for (const b of P[0].b) for (const i of b.isler) if (!tamam(i)) return { i, b }; };
  const isAd = id => IS[id] ? BIRIM[IS[id].u]?.n : id.startsWith('o:') ? (D.odev[id.slice(2)]?.baslik || 'Ödev') : id.startsWith('r:') ? (RUTIN[id.split(':')[2]]?.[0] || 'Çalışma') : 'Branş Çalışması';
  const isDers = id => IS[id]?.s || (id.startsWith('o:') ? D.odev[id.slice(2)]?.s : id.split(':')[0]) || 'amat';
  const sinavMi = id => /:(ayt)?deneme/.test(id);
  const uyanik = async v => { try { if (v && !kilit) { kilit = await navigator.wakeLock?.request('screen'); if (kilit) kilit.onrelease = () => kilit = null; } else if (!v) await kilit?.release(); } catch {} };
  const molaYaz = (gun, pl, ms) => { oku(); koy('olcum', 'm:' + gun, [...(D.olcum['m:' + gun] || []), [pl, Math.min(MOLA_UST, Math.round(ms / 6e4))]]); };
  const molaya = t => {
    const n = (D.olcum['m:' + O.gun] || []).length;
    O = { v: 2, tur: 'mola', gun: O.gun, t, plan: bloklar(P[0])[n]?.mola || 10, id: O.id, mod: O.mod };
    AlarmMerkezi.sesCalBirKez('can');
  };

  function akit() {
    oOku(); if (!O || O.tur !== 'calis' || !O.t) return;
    const ms = Math.max(0, Math.min(Date.now() - O.t, O.kal)), k = `z:${O.gun}:${O.id}`;
    if (ms) {
      oku(); const z = D.olcum[k] || [0, 0];
      koy('olcum', k, O.mod === 'v' ? [z[0] + ms, z[1]] : [z[0], z[1] + ms]);
      if (O.mod === 'q') O.sq = (O.sq || 0) + ms;
      O.kal -= ms; O.t += ms;
    }
    if (O.kal <= 0) molaya(O.t);
    oKay();
  }

  const sureVer = i => sinavMi(i.id) ? i.dk * 6e4 : Math.max(10, Math.min(50, i.dk)) * 6e4;
  function calis({ i }, kal) {
    akit();
    if (O?.tur === 'mola') molaYaz(O.gun, O.plan, Date.now() - O.t);
    O = { v: 2, tur: 'calis', gun: bugun, id: i.id, kal: kal || sureVer(i), t: Date.now(), mod: i.t === 'video' ? 'v' : 'q', sq: 0, faz: 'coz' };
    oKay(); titre(25); ciz(); odakCiz();
  }

  const kron = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String((s / 60) | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const flas = () => { AlarmMerkezi.sesCalBirKez('can'); titre([250, 120, 250]); const e = O?.kucuk ? $('#akan') : $('#odak'); e?.classList.remove('yan'); void e?.offsetWidth; e?.classList.add('yan'); };

  function odakCiz() {
    clearInterval(oz);
    const k = $('#odak'), a = $('#akan'), acik = !!O && !O.kucuk;
    k.hidden = !acik; a.hidden = !O || acik;
    $('#nav').inert = ekran.inert = acik;
    if (!O) { uyanik(false); return; }

    const mola = O.tur === 'mola', ds = isDers(O.id);
    const soruModu = !mola && O.mod === 'q' && DEFTER_DERS.includes(ds);
    const akan = () => O.t ? Math.min(Date.now() - O.t, mola ? 1 / 0 : O.kal) : 0;
    const sq = () => (O.sq || 0) + (O.mod === 'q' ? akan() : 0);
    const kalan = () => mola ? O.plan * 6e4 - (Date.now() - O.t) : O.kal - akan();
    uyanik(!mola && !!O.t);
    const dol = soruModu && sq() >= SORU_MS, sonra = mola && siraIs();
    const d = (o, y, c = 'a') => `<button class="b ${c}" data-o="${o}">${y}</button>`;

    if (mola) {
      k.innerHTML = `<div><span class="jp-etiket">休憩 · Mola</span><h2>${kalan() <= 0 ? 'Mola Bitti!' : 'Dinlenme Molası'}</h2><p style="color:#94A3B8;margin-top:4px">Masadan kalk, su iç, ekrana bakma.${sonra ? ` Sıradaki: <b>${es(isAd(sonra.i.id))}</b>` : ''}</p></div>
        <canvas id="ates" width="390" height="124"></canvas>
        <div class="saat" role="timer"></div>
        <div class="sira">${sonra ? d('don', 'Derse Dön', '') : ''}${d('gunson', 'Sayacı Kapat')}</div>`;
    } else {
      k.innerHTML = `<div><span class="jp-etiket">集中 · ${es(DERS[ds] || 'Odak')}</span><h2>${es(isAd(O.id))}</h2></div>
        <div class="saat" role="timer"></div>
        ${IS[O.id] ? `<div class="seg">${[['v', 'Konu / Video'], ['q', 'Soru Çözümü']].map(([m, y]) => `<button class="b ${O.mod === m ? 'on' : 'a'}" data-o="mod${m}">${y}</button>`).join('')}</div>` : ''}
        ${soruModu ? `<div class="soruk ${dol ? 'dol' : ''}"><p>${dol ? 'Bu soruda 5 dakika doldu!' : 'Tek soru sayacı:'} <b id="sq">00:00</b></p><div class="sira">${dol ? d('foto', 'Fotoğrafla Sensei\'ye Sor', '') + d('devam', 'Devam et') : d('devam', 'Sonraki Soruya Geçtim')}</div></div>` : '<canvas id="ates" width="390" height="124"></canvas>'}
        <div class="sira">${d('bitti', 'Bitti, Tikle', '')}${d('dur', O.t ? 'Duraklat' : 'Devam Et')}${d('kucult', 'Küçült')}${d('kapat', 'Kapat')}</div>`;
    }

    let molaBittiCaldi = mola && kalan() <= 0;
    const yaz = () => {
      if (!O) return;
      const ms = kalan();
      if (!mola && ms <= 0) { akit(); ciz(); odakCiz(); flas(); return; }
      if (mola && !molaBittiCaldi && ms <= 0) { molaBittiCaldi = true; flas(); odakCiz(); return; }
      const s = mola && ms < 0 ? '+' + kron(-ms) : kron(ms);
      a.innerHTML = `${simge('sayac', '#fff', 'width="16" height="16" style="vertical-align:-3px;margin-right:5px"')} ${es(mola ? 'Mola' : isAd(O.id))} · ${s} (Büyüt)`;
      if (O.kucuk) return;
      const el = k.querySelector('.saat'); if (el) { el.textContent = s; el.classList.toggle('gec', ms < 0); }
      const qEl = $('#sq'); if (qEl) qEl.textContent = kron(sq());
      const cv = k.querySelector('canvas');
      if (cv) sahneCiz(cv.getContext('2d'), az.matches ? 0 : (Date.now() / 250) | 0, { icerde: 1, kitap: kitapSay(), saat: new Date().getHours() });
    };
    oz = setInterval(yaz, 500); yaz();
  }

  function odakTus(t) {
    akit(); if (!O) { odakCiz(); ciz(); return; }
    const mola = O.tur === 'mola';
    if (t === 'ac') delete O.kucuk;
    else if (t === 'kucult') O.kucuk = 1;
    else if (t === 'don') { const x = siraIs(); if (x) return calis(x); O = null; }
    else if (t === 'gunson' || (t === 'kapat' && !mola)) O = null;
    else if (t === 'bitti') {
      const i = P[0].b.flatMap(b => b.isler).find(x => x.id === O.id);
      if (i && !tamam(i)) tikle(i.id);
      const x = siraIs();
      if (!x) { O = null; bildir('Bugünün listesi tamamlandı!'); }
      else O = { ...O, gun: bugun, id: x.i.id, mod: x.i.t === 'video' ? 'v' : 'q', sq: 0 };
    } else if (!mola) {
      if (t === 'dur') O.t = O.t ? 0 : Date.now();
      else if (t === 'modv' || t === 'modq') { O.mod = t.slice(3); O.sq = 0; }
      else if (t === 'devam') O.sq = 0;
      else if (t === 'foto') { F.sders = isDers(O.id); O.kucuk = 1; oKay(); odakCiz(); sekme = 'sensei'; senseiAlt = 'soru'; ciz(); return; }
    }
    titre(15); oKay(); ciz(); odakCiz();
  }

  /* Üst Manga Panorama ve Otomatik Alarm Kontrol Döngüsü */
  const kitapSay = () => P[0]?.b.filter(b => b.isler.every(tamam)).length || 0;
  const sahneCtx = $('#sahne').getContext('2d');
  let kare = 0, konum = 0;

  function sahne() {
    if (document.hidden) return;
    kare++; patikaCiz();
    const g = P[0], t = g.b.flatMap(b => b.isler), v = bittiMi(yolId('kutup')), k = bittiMi(yolId('kapi'));
    const hedef = v ? 1 : k ? 0.5 : 0;
    if (az.matches) konum = hedef;
    else konum += Math.sign(hedef - konum) * Math.min(0.06, Math.abs(hedef - konum));
    sahneCiz(sahneCtx, az.matches ? 0 : kare, {
      x: konum,
      yuru: Math.abs(hedef - konum) > 0.005,
      icerde: v && konum > 0.98,
      kitap: kitapSay(),
      hepsi: t.length > 0 && t.every(tamam),
      saat: new Date().getHours()
    });
  }

  const gunKontrol = () => {
    const y = bugunKi();
    if (y !== bugun) { bugun = y; acikHafta = null; gec(); ciz(); bildir('Yeni gün başladı!'); return true; }
  };

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { gunKontrol(); akit(); AlarmMerkezi.kontrolEt(ayar()); ciz(); odakCiz(); }
  });

  // Her 10 saniyede bir alarm ve gün kontrolü
  setInterval(() => {
    gunKontrol();
    AlarmMerkezi.kontrolEt(ayar());
  }, 10000);

  Sensei.aboneOl(() => {
    if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) ciz();
  });

  gec(); oOku();
  konum = bittiMi(yolId('kutup')) ? 1 : bittiMi(yolId('kapi')) ? 0.5 : 0;
  ciz(); sahne(); setInterval(sahne, 180); odakCiz();
  Sensei.baslat();
}
