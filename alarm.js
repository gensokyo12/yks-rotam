// YKS Rotam — Akıllı Haftalık & Hafta Sonu Ders Alarm Merkezi
// Ders başlangıç saatlerine göre otomatik alarm üretir, güne özel açılıp kapanır ve özelleştirilir.

const AlarmMerkezi = (() => {
  const STORAGE_KEY = 'yksrotam_alarm_v1';
  const GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const ICS_GUN = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

  // Saat ("09:30") üzerine dakika ekle/çıkar -> "08:45"
  function saatKaydir(saatStr, farkDk) {
    const [s, d] = (saatStr || '09:30').split(':').map(Number);
    const top = (((s * 60 + d + farkDk) % 1440) + 1440) % 1440;
    return `${String(Math.floor(top / 60)).padStart(2, '0')}:${String(top % 60).padStart(2, '0')}`;
  }

  function varsayilanYap() {
    return {
      acik: true,
      ses: 'can',            // 'can' (Japon Tapınak Çanı), 'dijital', 'melodi', 'sessiz'
      hazirlikFark: 45,      // Serbest/hafta sonu günlerinde dersten kaç dk önce hazırlık alarmı çalsın
      dershaneHazirlik: 10,  // Dershane günlerinde masadan kaç dk önce uyarı çalsın
      // 0:Pazar .. 6:Cumartesi güne özel ayarlar
      gunler: {
        6: { aktif: true, hazirlik: true, ders: true, ozelSaat: '', etiket: 'Cumartesi Kütüphane Kampı' },
        0: { aktif: true, hazirlik: true, ders: true, ozelSaat: '', etiket: 'Pazar Tekrar & Ödev' },
        5: { aktif: true, hazirlik: true, ders: true, ozelSaat: '', etiket: 'Cuma Kütüphane Tam Gün' },
        1: { aktif: true, hazirlik: false, ders: true, ozelSaat: '', etiket: 'Pazartesi Dershane Sonrası' },
        2: { aktif: true, hazirlik: false, ders: true, ozelSaat: '', etiket: 'Salı Dershane Sonrası' },
        3: { aktif: true, hazirlik: false, ders: true, ozelSaat: '', etiket: 'Çarşamba Dershane Sonrası' },
        4: { aktif: true, hazirlik: true, ders: true, ozelSaat: '16:00', etiket: 'Perşembe Deneme & Akşam Analiz' }
      },
      ozelAlarmlar: [], // [{ id, saat:'21:30', etiket:'Soru Defteri Kontrolü', gunler:[0,1,2,3,4,5,6], aktif:true }]
      erteleme: null    // { saat:'09:35', tarih:'2027-01-02', etiket:'...' }
    };
  }

  let cfg = varsayilanYap();
  let audioCtx = null, caliyorTimer = null, aktifCalan = null, sonTetik = '';
  let onCal = null;

  function yukle() {
    try {
      const k = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (k && typeof k === 'object') {
        cfg = { ...varsayilanYap(), ...k, gunler: { ...varsayilanYap().gunler, ...(k.gunler || {}) } };
      }
    } catch {}
    return cfg;
  }

  function kaydet() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch {}
  }

  // Uygulamadaki ders saatlerine (ayar) göre bir günün otomatik alarm saatlerini hesaplar
  function gunAlarmlari(gunNo, uygulamaAyari = {}) {
    const g = cfg.gunler[gunNo] || { aktif: false };
    const basDershane = uygulamaAyari.basDershane || '14:30';
    const basSerbest = uygulamaAyari.basSerbest || '09:30';
    const basDeneme = uygulamaAyari.basDeneme || '10:00';
    const liste = [];

    if (gunNo === 4) {
      // Perşembe: Sabah deneme hazırlık + Akşam analiz saati
      const denSaat = saatKaydir(basDeneme, -45);
      if (g.hazirlik) liste.push({ tur: 'hazirlik', saat: denSaat, baslik: 'Perşembe Deneme Hazırlık', aciklama: `Saat ${basDeneme} dershane denemesi için çıkış vakti.` });
      const analizSaat = g.ozelSaat || '16:00';
      if (g.ders) liste.push({ tur: 'ders', saat: analizSaat, baslik: '4 Adımlı Deneme Analizi', aciklama: 'Kör tur ve yanlış defteri saati geldi.' });
    } else if (gunNo >= 1 && gunNo <= 3) {
      // Pzt-Sal-Çar: Dershane sonrası
      const anaSaat = g.ozelSaat || basDershane;
      if (g.hazirlik) liste.push({ tur: 'hazirlik', saat: saatKaydir(anaSaat, -(cfg.dershaneHazirlik || 10)), baslik: 'Masaya Geçiş Hazırlığı', aciklama: `${cfg.dershaneHazirlik || 10} dk sonra dershane sonrası ilk blok başlıyor.` });
      if (g.ders) liste.push({ tur: 'ders', saat: anaSaat, baslik: `${GUN_AD[gunNo]} İlk Blok`, aciklama: 'Telefonu sessize al, AYT ve ödev bloğunu başlat.' });
    } else {
      // Cum, Cmt, Paz (Hafta sonu & serbest kütüphane günleri!)
      if (gunNo === 0 && +uygulamaAyari.pazarTatil && !g.ozelSaat) {
        // Pazar tatil seçiliyse sadece kullanıcı özel saat girdiyse çalar
        return [];
      }
      const anaSaat = g.ozelSaat || (gunNo === 0 ? saatKaydir(basSerbest, 30) : basSerbest);
      if (g.hazirlik) liste.push({ tur: 'hazirlik', saat: saatKaydir(anaSaat, -(cfg.hazirlikFark || 45)), baslik: `${GUN_AD[gunNo]} Kütüphane Hazırlık`, aciklama: `Ders başlangıcına ${cfg.hazirlikFark || 45} dk var. Çantanı al, Torii kapısından çık!` });
      if (g.ders) liste.push({ tur: 'ders', saat: anaSaat, baslik: `${GUN_AD[gunNo]} İlk Ders Bloğu`, aciklama: 'Kütüphane mesaisi başladı! İlk 50 dk bloğu ateşle.' });
    }
    return liste;
  }

  // Sıradaki çalacak ilk alarmı bulur (Bugün ekranında göstermek için)
  function siradakiAlarm(uygulamaAyari = {}) {
    if (!cfg.acik) return null;
    const simdi = new Date();
    const bGun = simdi.getDay();
    const bSaat = `${String(simdi.getHours()).padStart(2, '0')}:${String(simdi.getMinutes()).padStart(2, '0')}`;

    if (cfg.erteleme && cfg.erteleme.saat > bSaat) {
      return { gunAd: 'Bugün (Ertelendi)', saat: cfg.erteleme.saat, baslik: cfg.erteleme.etiket };
    }

    for (let ileri = 0; ileri < 7; ileri++) {
      const gNo = (bGun + ileri) % 7;
      const adaylar = [];
      if (cfg.gunler[gNo]?.aktif) {
        adaylar.push(...gunAlarmlari(gNo, uygulamaAyari));
      }
      for (const oz of cfg.ozelAlarmlar) {
        if (oz.aktif && oz.gunler.includes(gNo)) {
          adaylar.push({ tur: 'ozel', saat: oz.saat, baslik: oz.etiket || 'Özel Alarm', aciklama: 'Kişisel çalışma alarmı' });
        }
      }
      adaylar.sort((a, b) => a.saat.localeCompare(b.saat));
      const bulunan = adaylar.find(a => ileri > 0 || a.saat > bSaat);
      if (bulunan) {
        return {
          gunNo: gNo,
          gunAd: ileri === 0 ? 'Bugün' : ileri === 1 ? 'Yarın' : GUN_AD[gNo],
          ...bulunan
        };
      }
    }
    return null;
  }

  // ================= WEB AUDIO SENTEZ SES MOTORU (ÇEVRİMDIŞI ÇALIŞIR) =================
  function sesCalBirKez(tip = cfg.ses) {
    if (tip === 'sessiz') return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t0 = audioCtx.currentTime;

      if (tip === 'can') {
        // Japon Tapınak Çanı (Bonshō harmonik rezonans)
        [220, 440, 659.25, 880].forEach((frek, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(frek, t0);
          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.exponentialRampToValueAtTime(0.28 / (i + 1), t0 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.4 - i * 0.3);
          osc.connect(gain); gain.connect(audioCtx.destination);
          osc.start(t0); osc.stop(t0 + 2.5);
        });
      } else if (tip === 'melodi') {
        // Japon Pentatonik Sakura Melodisi (Yo dizisi: D - E - G - A - B - D)
        [587.33, 659.25, 783.99, 880, 1174.66].forEach((frek, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const st = t0 + i * 0.18;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(frek, st);
          gain.gain.setValueAtTime(0.001, st);
          gain.gain.linearRampToValueAtTime(0.22, st + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, st + 0.45);
          osc.connect(gain); gain.connect(audioCtx.destination);
          osc.start(st); osc.stop(st + 0.48);
        });
      } else {
        // Keskin Dijital Çalar Saat (Bi-bi-bip!)
        [0, 0.16, 0.32, 0.72, 0.88, 1.04].forEach(gecikme => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(880, t0 + gecikme);
          gain.gain.setValueAtTime(0.14, t0 + gecikme);
          gain.gain.setValueAtTime(0.001, t0 + gecikme + 0.1);
          osc.connect(gain); gain.connect(audioCtx.destination);
          osc.start(t0 + gecikme); osc.stop(t0 + gecikme + 0.11);
        });
      }
    } catch {}
  }

  function alarmBaslat(alarmBilgi) {
    alarmDurdur();
    aktifCalan = alarmBilgi;
    const dongu = () => {
      sesCalBirKez(cfg.ses);
      try { navigator.vibrate?.([400, 180, 400, 180, 600]); } catch {}
    };
    dongu();
    caliyorTimer = setInterval(dongu, 3200);

    // Tarayıcı bildirimi izni varsa sistem bildirimi de düşür
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`🔔 ${alarmBilgi.baslik}`, {
          body: alarmBilgi.aciklama || 'Ders saati geldi!',
          icon: 'ikon-180.png',
          tag: 'yks-rotam-alarm',
          renotify: true
        });
      }
    } catch {}

    if (onCal) onCal(aktifCalan);
    // 2 dakika dokunulmazsa kendi kendine susar
    setTimeout(() => { if (aktifCalan === alarmBilgi) alarmDurdur(); }, 120000);
  }

  function alarmDurdur() {
    clearInterval(caliyorTimer);
    caliyorTimer = null;
    aktifCalan = null;
    try { navigator.vibrate?.(0); } catch {}
    if (onCal) onCal(null);
  }

  function ertele5Dk(etiket) {
    const t = new Date(Date.now() + 5 * 60000);
    const saat = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    const tarih = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    cfg.erteleme = { saat, tarih, etiket: etiket || 'Ertelenen Ders Alarmı' };
    kaydet();
    alarmDurdur();
    return saat;
  }

  function kontrolEt(uygulamaAyari = {}) {
    if (!cfg.acik || aktifCalan) return;
    const simdi = new Date();
    const gNo = simdi.getDay();
    const saat = `${String(simdi.getHours()).padStart(2, '0')}:${String(simdi.getMinutes()).padStart(2, '0')}`;
    const tarih = `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, '0')}-${String(simdi.getDate()).padStart(2, '0')}`;
    const anahtar = `${tarih}_${saat}`;
    if (sonTetik === anahtar) return;

    if (cfg.erteleme && cfg.erteleme.tarih === tarih && cfg.erteleme.saat === saat) {
      sonTetik = anahtar;
      const e = cfg.erteleme;
      cfg.erteleme = null; kaydet();
      alarmBaslat({ baslik: e.etiket, aciklama: '5 dakikalık erteleme süresi doldu!', saat });
      return;
    }

    const bugunList = [];
    if (cfg.gunler[gNo]?.aktif) bugunList.push(...gunAlarmlari(gNo, uygulamaAyari));
    for (const oz of cfg.ozelAlarmlar) {
      if (oz.aktif && oz.gunler.includes(gNo)) {
        bugunList.push({ baslik: oz.etiket || 'Özel Çalışma Alarmı', aciklama: 'Belirlediğin çalışma saati geldi.', saat: oz.saat });
      }
    }
    const eslesen = bugunList.find(a => a.saat === saat);
    if (eslesen) {
      sonTetik = anahtar;
      alarmBaslat(eslesen);
    }
  }

  async function bildirimIzniIste() {
    if (!('Notification' in window)) return 'desteklenmiyor';
    const iz = await Notification.requestPermission();
    return iz;
  }

  // Android / Telefon Takvim & Sistem Hatırlatıcısı (.ics) üretici (Ekran kilitliyken bile çalması için!)
  function icsIndir(uygulamaAyari = {}, sadeceHaftaSonu = false) {
    const satirlar = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//YKS Rotam//Ders Alarmlari//TR',
      'CALSCALE:GREGORIAN'
    ];
    const simdi = new Date();
    const yil = simdi.getFullYear(), ay = String(simdi.getMonth() + 1).padStart(2, '0'), gun = String(simdi.getDate()).padStart(2, '0');

    const hedefGunler = sadeceHaftaSonu ? [6, 0] : [1, 2, 3, 4, 5, 6, 0];
    for (const gNo of hedefGunler) {
      if (!cfg.gunler[gNo]?.aktif) continue;
      for (const al of gunAlarmlari(gNo, uygulamaAyari)) {
        const [hh, mm] = al.saat.split(':');
        const uid = `yksrotam-${gNo}-${al.tur}-${hh}${mm}@yksrotam`;
        satirlar.push(
          'BEGIN:VEVENT',
          `UID:${uid}`,
          `DTSTART:${yil}${ay}${gun}T${hh}${mm}00`,
          `DURATION:PT15M`,
          `RRULE:FREQ=WEEKLY;BYDAY=${ICS_GUN[gNo]}`,
          `SUMMARY:🔔 ${al.baslik}`,
          `DESCRIPTION:${al.aciklama}`,
          'BEGIN:VALARM',
          'TRIGGER:-PT0M',
          'ACTION:DISPLAY',
          `DESCRIPTION:${al.baslik}`,
          'END:VALARM',
          'END:VEVENT'
        );
      }
    }
    for (const oz of cfg.ozelAlarmlar) {
      if (!oz.aktif || !oz.gunler.length) continue;
      const gFiltre = sadeceHaftaSonu ? oz.gunler.filter(x => x === 0 || x === 6) : oz.gunler;
      if (!gFiltre.length) continue;
      const [hh, mm] = oz.saat.split(':');
      satirlar.push(
        'BEGIN:VEVENT',
        `UID:yksrotam-ozel-${oz.id}@yksrotam`,
        `DTSTART:${yil}${ay}${gun}T${hh}${mm}00`,
        'DURATION:PT15M',
        `RRULE:FREQ=WEEKLY;BYDAY=${gFiltre.map(g => ICS_GUN[g]).join(',')}`,
        `SUMMARY:🔔 ${oz.etiket || 'YKS Çalışma Alarmı'}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${oz.etiket || 'YKS Çalışma Alarmı'}`,
        'END:VALARM',
        'END:VEVENT'
      );
    }

    satirlar.push('END:VCALENDAR');
    const blob = new Blob([satirlar.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = sadeceHaftaSonu ? 'YKS_HaftaSonu_Alarmlari.ics' : 'YKS_Haftalik_Ders_Alarmlari.ics';
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  yukle();

  return {
    GUN_AD, GUN_KISA,
    al: () => cfg,
    kaydet,
    sifirlaOtomatik: () => { cfg = varsayilanYap(); kaydet(); return cfg; },
    gunAlarmlari,
    siradakiAlarm,
    sesCalBirKez,
    alarmBaslat,
    alarmDurdur,
    ertele5Dk,
    kontrolEt,
    bildirimIzniIste,
    icsIndir,
    aktifAl: () => aktifCalan,
    onAlarmDegisti: fn => { onCal = fn; }
  };
})();
