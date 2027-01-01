// YKS Rotam — Sensei (Gemini Rehber Köprüsü, GeminiRehber.md, Fotoğraflı Soru & Formül Kasası)
// Tüm fotoğraflar ve GeminiRehber.md cihazdaki IndexedDB'de saklanır; tek tuşla gerçek klasör/ZIP paketi olarak indirilir.

const Sensei = (() => {
  const DB_AD = 'yksrotam_sensei_v1';
  const KEY_STORAGE = 'yksrotam_gemini_key';
  const MODEL_STORAGE = 'yksrotam_gemini_model';
  const FOTO_ARA = [1, 4, 10, 25];      // Fotoğraflı soruların tekrar günleri
  const OZET_ARA = [1, 3, 7, 14, 30];   // Formül ve konu özetlerinin tekrar günleri

  const VARSAYILAN_MD = `# GeminiRehber.md — YKS Rotam Kişisel Sensei Hafızası

## 1. Öğrenci Profili ve Hedef
- **Alan:** Sayısal (SAY) · **Hedef:** TJÜ Mühendislik (~22k-26k sıra)
- **Mevcut Band:** TYT 75-83, AYT 30-40 (Öncelik: AYT Mat, Geo, AYT Fen + TYT Kimya konu tekrarı)

## 2. Sensei Çalışma Kuralları
1. Öğrenci soru fotoğrafı attığında önce konuyu tespit et; nerede takıldığını sormadan tam çözümü verme.
2. Öğrenci takıldığı adımı söyleyince oradan başlayarak adım adım çöz, hatanın kök sebebini ve altın kuralı çıkar.
3. Formül veya konu özeti istendiğinde sınav odaklı, maddeli ve ÖSYM tuzaklarını belirten özet üret.

---

## 3. Öğrenci Hata ve Takılma Geçmişi
<!-- Otomatik güncellenir -->

---

## 4. Kaydedilen Formül ve Konu Özetleri
<!-- Otomatik güncellenir -->
`;

  let dbP = null;
  let state = { hazir: false, rehberMd: VARSAYILAN_MD, sorular: [], ozetler: [] };
  let dinleyiciler = [];
  const haberVer = () => dinleyiciler.forEach(fn => { try { fn(); } catch {} });

  function dbAc() {
    if (dbP) return dbP;
    dbP = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_AD, 1);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'k' });
        if (!db.objectStoreNames.contains('sorular')) db.createObjectStore('sorular', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('ozetler')) db.createObjectStore('ozetler', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbP;
  }

  async function idbHepsi(store) {
    const db = await dbAc();
    return new Promise((res, rej) => {
      const r = db.transaction(store, 'readonly').objectStore(store).getAll();
      r.onsuccess = () => res(r.result || []);
      r.onerror = () => rej(r.error);
    });
  }

  async function idbYaz(store, val) {
    const db = await dbAc();
    return new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(val);
      tx.oncomplete = () => res(val);
      tx.onerror = () => rej(tx.error);
    });
  }

  async function idbSil(store, key) {
    const db = await dbAc();
    return new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }

  async function baslat() {
    try {
      const metas = await idbHepsi('meta');
      const mdKayit = metas.find(x => x.k === 'rehber_md');
      if (mdKayit?.v) {
        state.rehberMd = mdKayit.v;
      } else {
        try {
          const r = await fetch('GeminiRehber.md');
          if (r.ok) state.rehberMd = await r.text();
        } catch {}
        await idbYaz('meta', { k: 'rehber_md', v: state.rehberMd, t: Date.now() });
      }
      state.sorular = (await idbHepsi('sorular')).sort((a, b) => b.olusturma - a.olusturma);
      state.ozetler = (await idbHepsi('ozetler')).sort((a, b) => b.olusturma - a.olusturma);
      state.hazir = true;
      haberVer();
    } catch {
      state.hazir = true;
    }
  }

  // Fotoğrafı netliği bozmadan ~1150px JPEG'e sıkıştırır (diyagram ve yazılar cam gibi kalır, ~140 KB yer tutar)
  function fotoKucult(file) {
    return new Promise((resolve, reject) => {
      const ok = new FileReader();
      ok.onload = () => {
        const img = new Image();
        img.onload = () => {
          const MAX = 1150;
          let w = img.width, h = img.height;
          if (w > MAX || h > MAX) {
            if (w > h) { h = Math.round((h * MAX) / w); w = MAX; }
            else { w = Math.round((w * MAX) / h); h = MAX; }
          }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', 0.84));
        };
        img.onerror = reject;
        img.src = ok.result;
      };
      ok.onerror = reject;
      ok.readAsDataURL(file);
    });
  }

  function dataUrlToBytes(dataUrl) {
    const b64 = dataUrl.split(',')[1] || '';
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }

  // GeminiRehber.md'ye yeni hata veya özet satırı ekle
  async function rehberGuncelle(yeniMetin) {
    state.rehberMd = yeniMetin;
    await idbYaz('meta', { k: 'rehber_md', v: yeniMetin, t: Date.now() });
    haberVer();
  }

  async function rehbereHataEkle({ tarih, dersAd, konu, takilma, sebep, kural }) {
    const satir = `- **[${tarih}] ${dersAd} — ${konu || 'Soru Analizi'}**\n  - *Takıldığı yer:* ${takilma || 'Belirtilmedi'} (${sebep || 'Analiz'})\n  - *Altın Kural:* ${kural || '-'}`;
    let md = state.rehberMd;
    const baslik = '## 3. Öğrenci Hata ve Takılma Geçmişi';
    const temiz = md.replace(/- \*\(Henüz soru kaydı eklenmedi[^\n]*\)\*\n?/g, '');
    if (temiz.includes(baslik)) {
      const idx = temiz.indexOf(baslik) + baslik.length;
      const son = temiz.indexOf('\n---', idx);
      if (son > idx) md = temiz.slice(0, son) + '\n' + satir + '\n' + temiz.slice(son);
      else md = temiz + '\n' + satir + '\n';
    } else {
      md = temiz + `\n\n${baslik}\n${satir}\n`;
    }
    await rehberGuncelle(md);
  }

  async function rehbereOzetEkle({ tarih, dersAd, baslik: bsl, icerik }) {
    const kisa = icerik.replace(/\n+/g, ' ').slice(0, 180);
    const satir = `- **[${tarih}] ${dersAd} — ${bsl}:** ${kisa}${icerik.length > 180 ? '...' : ''}`;
    let md = state.rehberMd.replace(/- \*\(Henüz özet kaydı eklenmedi[^\n]*\)\*\n?/g, '');
    const bolum = '## 4. Kaydedilen Formül ve Konu Özetleri';
    if (md.includes(bolum)) md = md.trimEnd() + '\n' + satir + '\n';
    else md += `\n\n${bolum}\n${satir}\n`;
    await rehberGuncelle(md);
  }

  // ================= FOTOĞRAFLI SORU KAYIT & ARALIKLI TEKRAR =================
  async function soruOlustur({ ders, konu, fotoDataUrl, bugun }) {
    const s = {
      id: 'fs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      ders: ders || 'amat',
      konu: konu || '',
      tarih: bugun,
      olusturma: Date.now(),
      foto: fotoDataUrl,
      takilma: '',
      sebep: '',
      kural: '',
      cozum: '',
      mesajlar: [],
      kutu: 0,
      sonrakiGun: gunEkle(bugun, FOTO_ARA[0]), // İlk tekrar yarın!
      sonTekrar: '',
      tekrarSay: 0
    };
    await idbYaz('sorular', s);
    state.sorular.unshift(s);
    haberVer();
    return s;
  }

  async function soruKaydet(s) {
    await idbYaz('sorular', s);
    const i = state.sorular.findIndex(x => x.id === s.id);
    if (i >= 0) state.sorular[i] = s; else state.sorular.unshift(s);
    haberVer();
    return s;
  }

  async function soruSil(id) {
    await idbSil('sorular', id);
    state.sorular = state.sorular.filter(x => x.id !== id);
    haberVer();
  }

  async function soruTekrarCevap(id, hatirladi, bugun) {
    const s = state.sorular.find(x => x.id === id);
    if (!s) return null;
    const yeniKutu = hatirladi ? Math.min(FOTO_ARA.length, (s.kutu || 0) + 1) : 0;
    const sonraki = yeniKutu >= FOTO_ARA.length ? '9999-12-31' : gunEkle(bugun, FOTO_ARA[yeniKutu]);
    const guncel = { ...s, kutu: yeniKutu, sonrakiGun: sonraki, sonTekrar: bugun, tekrarSay: (s.tekrarSay || 0) + 1 };
    return soruKaydet(guncel);
  }

  const bekleyenSorular = bugun =>
    state.sorular.filter(s => s.kutu < FOTO_ARA.length && s.sonrakiGun <= bugun)
      .sort((a, b) => a.sonrakiGun.localeCompare(b.sonrakiGun));

  // ================= FORMÜL & KONU ÖZETİ KARTLARI =================
  async function ozetOlustur({ ders, baslik, icerik, bugun, dersAd }) {
    const k = {
      id: 'oz_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      ders: ders || 'amat',
      baslik: baslik.trim(),
      icerik: icerik.trim(),
      tarih: bugun,
      olusturma: Date.now(),
      kutu: 0,
      sonrakiGun: gunEkle(bugun, OZET_ARA[0]),
      sonTekrar: ''
    };
    await idbYaz('ozetler', k);
    state.ozetler.unshift(k);
    await rehbereOzetEkle({ tarih: bugun, dersAd: dersAd || ders, baslik: k.baslik, icerik: k.icerik });
    haberVer();
    return k;
  }

  async function ozetTekrarCevap(id, okudum, bugun) {
    const k = state.ozetler.find(x => x.id === id);
    if (!k) return null;
    const yeniKutu = okudum ? Math.min(OZET_ARA.length, (k.kutu || 0) + 1) : 0;
    const sonraki = yeniKutu >= OZET_ARA.length ? '9999-12-31' : gunEkle(bugun, OZET_ARA[yeniKutu]);
    const guncel = { ...k, kutu: yeniKutu, sonrakiGun: sonraki, sonTekrar: bugun };
    await idbYaz('ozetler', guncel);
    const i = state.ozetler.findIndex(x => x.id === id);
    if (i >= 0) state.ozetler[i] = guncel;
    haberVer();
    return guncel;
  }

  async function ozetSil(id) {
    await idbSil('ozetler', id);
    state.ozetler = state.ozetler.filter(x => x.id !== id);
    haberVer();
  }

  const bekleyenOzetler = bugun =>
    state.ozetler.filter(o => o.kutu < OZET_ARA.length && o.sonrakiGun <= bugun)
      .sort((a, b) => a.sonrakiGun.localeCompare(b.sonrakiGun));

  // ================= GEMINI API & TARAYICI KÖPRÜSÜ =================
  const apiKeyAl = () => (localStorage.getItem(KEY_STORAGE) || '').trim();
  const apiKeyYaz = k => { k ? localStorage.setItem(KEY_STORAGE, k.trim()) : localStorage.removeItem(KEY_STORAGE); haberVer(); };
  const modelAl = () => localStorage.getItem(MODEL_STORAGE) || 'gemini-2.5-flash';
  const modelYaz = m => localStorage.setItem(MODEL_STORAGE, m);

  async function geminiCagir(contents, systemText) {
    const key = apiKeyAl();
    if (!key) throw new Error('API_YOK');
    const secili = modelAl();
    const modeller = [secili, secili === 'gemini-2.5-flash' ? 'gemini-2.0-flash' : 'gemini-2.5-flash'];
    let sonHata = '';
    for (const mdl of modeller) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(key)}`;
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: { temperature: 0.45, maxOutputTokens: 2048 }
        })
      });
      if (r.ok) {
        const j = await r.json();
        const txt = j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
        if (txt) return txt;
      } else {
        const err = await r.json().catch(() => ({}));
        sonHata = err?.error?.message || `HTTP ${r.status}`;
        if (r.status === 400 || r.status === 403) break;
      }
    }
    throw new Error(sonHata || 'Gemini yanıt vermedi.');
  }

  // Soru fotoğrafı üzerinde çok turlu Sokratik sohbet
  async function soruMesajGonder(soruId, kullaniciMesaji, { bugun, dersAd, dogrudanCoz = false }) {
    const s = state.sorular.find(x => x.id === soruId);
    if (!s) throw new Error('Soru bulunamadı.');

    const ilkTur = s.mesajlar.length === 0;
    const sistem = `Sen öğrencinin kişisel YKS Sayısal Sensei (Gemini Rehber) koçusun. Türkçe, net, samimi ve motive edici konuş.
İşte öğrencinin güncel hafıza dosyası (GeminiRehber.md):
---
${state.rehberMd.slice(0, 4500)}
---
GÖREVİN:
1. Eğer bu İLK mesaj ise ve öğrenci "baştan direkt çöz" demediyse: Fotoğraftaki sorunun konusunu ve ne istediğini 1-2 cümlede söyle, AMA ÇÖZÜMÜ VE ŞIKKI VERME! Öğrenciye "Bu soruda hangi adıma kadar geldin, tam olarak nerede takıldın?" diye sor.
2. Öğrenci takıldığı yeri yazdığında (veya direkt çözüm istediğinde): Tam takıldığı noktayı aydınlatarak adım adım çözümü yap.
3. Çözümü tamamladığın mesajın EN SONUNA (ve yalnızca çözüm tamamlandığında) şu JSON bloğunu eksiksiz ekle (öğrenciye görünmeyecek, veritabanına ve GeminiRehber.md'ye kaydedilecek):
\`\`\`rehber_json
{"konu":"Konunun kısa adı","sebep":"Bilgi Eksiği | Denklem/Yorum Kuramama | İşlem Hatası | Okuma/Dikkat","takilma":"Öğrencinin takıldığı noktanın 1 cümle özeti","kural":"Bu soru tipini bir daha kaçırmaması için 1 cümlelik altın kural","cozum":"Çözümün 3-4 satırlık net özeti"}
\`\`\``;

    const yeniKullaniciMetni = ilkTur
      ? (dogrudanCoz
          ? (kullaniciMesaji || 'Bu soruya hiç başlayamadım, konuyu tespit edip adım adım baştan çözer misin?')
          : (kullaniciMesaji || 'Bu soruyu çözemedim. Önce konuyu tespit edip nerede takıldığımı sor.'))
      : kullaniciMesaji;

    const gecmis = [...s.mesajlar, { rol: 'user', metin: yeniKullaniciMetni }];
    const apiContents = gecmis.map((m, idx) => {
      const parts = [];
      if (idx === 0 && s.foto) {
        parts.push({ inline_data: { mime_type: 'image/jpeg', data: s.foto.split(',')[1] } });
      }
      parts.push({ text: m.metin });
      return { role: m.rol === 'assistant' ? 'model' : 'user', parts };
    });

    const hamYanit = await geminiCagir(apiContents, sistem);

    // JSON bloğu varsa ayıkla ve GeminiRehber.md'yi otomatik güncelle
    let temizYanit = hamYanit;
    const m = hamYanit.match(/```rehber_json\s*([\s\S]*?)```/);
    let guncelAlanlar = {};
    if (m) {
      temizYanit = hamYanit.replace(m[0], '').trim();
      try {
        const j = JSON.parse(m[1].trim());
        guncelAlanlar = {
          konu: j.konu || s.konu,
          sebep: j.sebep || s.sebep,
          takilma: j.takilma || s.takilma || (!ilkTur ? kullaniciMesaji : ''),
          kural: j.kural || s.kural,
          cozum: j.cozum || temizYanit
        };
        await rehbereHataEkle({
          tarih: bugun,
          dersAd: dersAd || s.ders,
          konu: guncelAlanlar.konu,
          takilma: guncelAlanlar.takilma,
          sebep: guncelAlanlar.sebep,
          kural: guncelAlanlar.kural
        });
      } catch {}
    } else if (!ilkTur && !s.takilma) {
      guncelAlanlar.takilma = kullaniciMesaji;
    }

    gecmis.push({ rol: 'assistant', metin: temizYanit });
    const guncelSoru = { ...s, ...guncelAlanlar, mesajlar: gecmis };
    return soruKaydet(guncelSoru);
  }

  // Gemini'den Formül veya Konu Özeti üretip otomatik karta kaydetme
  async function geminiOzetUret({ ders, dersAd, istek, bugun }) {
    const sistem = `Sen YKS Sayısal (AYT/TYT) Sensei rehberisin. Öğrenci bir konunun formüllerini veya kısa özetini istiyor.
Sınavda doğrudan net getiren formülleri, kritik koşulları ve "ÖSYM Tuzağı" uyarılarını kısa, maddeli, çok kolay okunur şekilde Türkçe yaz.
Yanıtının EN SONUNA şu JSON bloğunu ekle:
\`\`\`ozet_json
{"baslik":"Kısa ve net kart başlığı"}
\`\`\``;
    const ham = await geminiCagir([{ role: 'user', parts: [{ text: `${dersAd}: ${istek}` }] }], sistem);
    let icerik = ham, baslik = istek.slice(0, 48);
    const m = ham.match(/```ozet_json\s*([\s\S]*?)```/);
    if (m) {
      icerik = ham.replace(m[0], '').trim();
      try { const j = JSON.parse(m[1].trim()); if (j.baslik) baslik = j.baslik; } catch {}
    }
    return ozetOlustur({ ders, dersAd, baslik, icerik, bugun });
  }

  // API Anahtarsız Mod: Android Gemini Uygulamasına / Web'e Fotoğraf + GeminiRehber.md Promptu Fırlatma Köprüsü
  async function tarayiciKoprusuneGonder(soru, mod = 'soru', ozelIstek = '') {
    const prompt = mod === 'ozet'
      ? `YKS Sayısal öğrencisiyim (Hedef TJÜ Mühendislik). Bana "${ozelIstek}" konusu için sınavda en çok çıkan formülleri, kritik özellikleri ve ÖSYM tuzaklarını kısa maddeler halinde özetle.`
      : `YKS Sayısal Sensei rehberim ol. Ekteki soruyu çözemedim.\nKurallar:\n1. Önce sorunun konusunu tespit et ve bana "Hangi adıma kadar geldin, nerede takıldın?" diye sor (hemen cevabı verme).\n2. Ben takıldığım yeri yazdıktan sonra adım adım çöz ve sonunda [Kök Sebep + 1 Cümlelik Altın Kural] özeti ver.`;

    try { await navigator.clipboard?.writeText(prompt); } catch {}

    if (soru?.foto && navigator.canShare) {
      try {
        const u8 = dataUrlToBytes(soru.foto);
        const file = new File([u8], `yks_soru_${soru.tarih}.jpg`, { type: 'image/jpeg' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'YKS Sensei Soru Analizi', text: prompt, files: [file] });
          return 'paylasildi';
        }
      } catch (e) {
        if (e?.name === 'AbortError') return 'iptal';
      }
    }
    window.open('https://gemini.google.com/app', '_blank', 'noopener');
    return 'kopyalandi';
  }

  // ================= GERÇEK KLASÖR / ZIP PAKETİ DIŞA & İÇE AKTARIM =================
  // Saf JS CRC32 + ZIP oluşturucu (Sıfır kütüphane; içinde GeminiRehber.md, Ozetler.md ve sorular/*.jpg klasörü üretir!)
  const CRC_TABLO = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(u8) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = CRC_TABLO[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function zipYap(dosyaListesi) {
    const enc = new TextEncoder();
    const parcalar = [], merkez = [];
    let offset = 0;

    for (const d of dosyaListesi) {
      const adBytes = enc.encode(d.ad);
      const veri = typeof d.veri === 'string' ? enc.encode(d.veri) : d.veri;
      const crc = crc32(veri);

      const lh = new Uint8Array(30 + adBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // Store
      lv.setUint32(14, crc, true);
      lv.setUint32(18, veri.length, true);
      lv.setUint32(22, veri.length, true);
      lv.setUint16(26, adBytes.length, true);
      lh.set(adBytes, 30);

      const ch = new Uint8Array(46 + adBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, veri.length, true);
      cv.setUint32(24, veri.length, true);
      cv.setUint16(28, adBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(adBytes, 46);

      parcalar.push(lh, veri);
      merkez.push(ch);
      offset += lh.length + veri.length;
    }

    const merkezBoy = merkez.reduce((t, x) => t + x.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, dosyaListesi.length, true);
    ev.setUint16(10, dosyaListesi.length, true);
    ev.setUint32(12, merkezBoy, true);
    ev.setUint32(16, offset, true);

    return new Blob([...parcalar, ...merkez, eocd], { type: 'application/zip' });
  }

  function arşivDosyalariniHazirla(ekUygulamaYedegi = '') {
    const dosyalar = [
      { ad: 'GeminiRehber.md', veri: state.rehberMd }
    ];
    const ozetMd = '# Formül ve Konu Özetleri\n\n' + (state.ozetler.map(o =>
      `## ${o.baslik} (${o.ders.toUpperCase()} · ${o.tarih})\n\n${o.icerik}\n`
    ).join('\n---\n\n') || 'Henüz özet yok.\n');
    dosyalar.push({ ad: 'Formuller_ve_Ozetler.md', veri: ozetMd });

    state.sorular.forEach((s, idx) => {
      const temizKonu = (s.konu || s.ders || 'soru').replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ_-]/g, '_').slice(0, 24);
      const baz = `sorular/${s.tarih}_${s.ders}_${idx + 1}_${temizKonu}`;
      if (s.foto) dosyalar.push({ ad: `${baz}.jpg`, veri: dataUrlToBytes(s.foto) });
      const notMd = `# ${s.konu || s.ders} (${s.tarih})\n- **Sebep:** ${s.sebep || '-'}\n- **Takıldığım Yer:** ${s.takilma || '-'}\n- **Altın Kural:** ${s.kural || '-'}\n\n## Çözüm / Not\n${s.cozum || '-'}\n`;
      dosyalar.push({ ad: `${baz}.md`, veri: notMd });
    });

    dosyalar.push({
      ad: 'sensei_yedek.json',
      veri: JSON.stringify({
        surum: 1,
        rehberMd: state.rehberMd,
        sorular: state.sorular,
        ozetler: state.ozetler,
        uygulamaYedegi: ekUygulamaYedegi
      })
    });
    return dosyalar;
  }

  // Seçenek 1: Doğrudan telefondaki/bilgisayardaki gerçek bir klasöre yazma (File System Access API varsa)
  async function klasoreKaydet(ekUygulamaYedegi = '') {
    if (!window.showDirectoryPicker) return zipIndir(ekUygulamaYedegi);
    const dir = await window.showDirectoryPicker({ mode: 'readwrite' });
    const sorularDir = await dir.getDirectoryHandle('sorular', { create: true });
    const dosyalar = arşivDosyalariniHazirla(ekUygulamaYedegi);
    for (const d of dosyalar) {
      const parca = d.ad.split('/');
      const hedefDir = parca.length > 1 ? sorularDir : dir;
      const fh = await hedefDir.getFileHandle(parca.at(-1), { create: true });
      const w = await fh.createWritable();
      await w.write(d.veri);
      await w.close();
    }
    return 'klasor';
  }

  // Seçenek 2: Her Android/PC tarayıcıda çalışan tek tık ZIP Klasör Paketi İndir
  function zipIndir(ekUygulamaYedegi = '') {
    const blob = zipYap(arşivDosyalariniHazirla(ekUygulamaYedegi));
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `YKS_Rotam_Sensei_${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
    return 'zip';
  }

  function mdIndir() {
    const blob = new Blob([state.rehberMd], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'GeminiRehber.md';
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  // ZIP veya JSON yedek dosyasından tüm fotoğrafları, özetleri ve GeminiRehber.md'yi geri yükleme
  async function pakettenYukle(file) {
    let jsonMetin = '';
    if (file.name.endsWith('.json')) {
      jsonMetin = await file.text();
    } else {
      // Store-ZIP içinden sensei_yedek.json dosyasını ayıkla
      const buf = new Uint8Array(await file.arrayBuffer());
      const dv = new DataView(buf.buffer);
      const dec = new TextDecoder();
      let p = 0;
      while (p + 30 < buf.length && dv.getUint32(p, true) === 0x04034b50) {
        const comp = dv.getUint16(p + 8, true);
        const sz = dv.getUint32(p + 18, true);
        const nameLen = dv.getUint16(p + 26, true);
        const extraLen = dv.getUint16(p + 28, true);
        const name = dec.decode(buf.subarray(p + 30, p + 30 + nameLen));
        const dataStart = p + 30 + nameLen + extraLen;
        if (name === 'sensei_yedek.json' && comp === 0) {
          jsonMetin = dec.decode(buf.subarray(dataStart, dataStart + sz));
          break;
        }
        p = dataStart + sz;
      }
    }
    if (!jsonMetin) throw new Error('Pakette sensei_yedek.json bulunamadı.');
    const veri = JSON.parse(jsonMetin);
    if (veri.rehberMd) await rehberGuncelle(veri.rehberMd);
    if (Array.isArray(veri.sorular)) {
      for (const s of veri.sorular) await idbYaz('sorular', s);
      state.sorular = (await idbHepsi('sorular')).sort((a, b) => b.olusturma - a.olusturma);
    }
    if (Array.isArray(veri.ozetler)) {
      for (const o of veri.ozetler) await idbYaz('ozetler', o);
      state.ozetler = (await idbHepsi('ozetler')).sort((a, b) => b.olusturma - a.olusturma);
    }
    haberVer();
    return veri.uygulamaYedegi || null;
  }

  return {
    FOTO_ARA, OZET_ARA,
    baslat, state, aboneOl: fn => dinleyiciler.push(fn),
    apiKeyAl, apiKeyYaz, modelAl, modelYaz,
    fotoKucult, rehberGuncelle, rehbereHataEkle,
    soruOlustur, soruKaydet, soruSil, soruTekrarCevap, bekleyenSorular,
    ozetOlustur, ozetTekrarCevap, ozetSil, bekleyenOzetler,
    soruMesajGonder, geminiOzetUret, tarayiciKoprusuneGonder,
    klasoreKaydet, zipIndir, mdIndir, pakettenYukle
  };
})();
