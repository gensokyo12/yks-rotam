// YKS Rotam — Japon Kültürü & Manga Vektör Simgeleri, Hanko Mühürleri ve Tuval Sahneleri

const az = matchMedia('(prefers-reduced-motion:reduce)');

// Keskin Manga çizgili SVG ikon yolları (24x24 viewBox)
const SVG_YOL = {
  amat: '<path d="M4 19L10 5l4 9 6-9M4 19h16"/>',
  mat: '<path d="M5 12h14M12 5v14M6 6l3 3m6 6l3 3m0-12l-3 3M9 15l-3 3"/>',
  geo: '<polygon points="12 4 21 19 3 19"/><circle cx="12" cy="14" r="2.5"/>',
  afiz: '<path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/>',
  fiz: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/>',
  akim: '<path d="M9 3h6M10 3v5.5L5 18a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9.5V3"/><path d="M7.5 15h9"/>',
  kim: '<polygon points="12 3 19 7 19 15 12 19 5 15 5 7"/><circle cx="12" cy="11" r="2.5"/>',
  abiy: '<path d="M7 4c0 5 10 5 10 10s-10 5-10 6M17 4c0 5-10 5-10 10s10 5 10 6M8 8h8M8 16h8"/>',
  biy: '<path d="M19 5c-7 0-13 5-13 13 8 0 13-6 13-13z"/><path d="M6 18L15 9"/>',
  tur: '<path d="M4 5h16v14H4z"/><path d="M12 5v14M7 9h3M7 13h3M14 9h3M14 13h3"/>',
  sos: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  den: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  tek: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  odev: '<path d="M9 4h6l1 2h4v14H4V6h4l1-2z"/><path d="M9 12l2 2 4-4"/>',
  torii: '<path d="M2 6c6 1.5 14 1.5 20 0M4 9h16M7 6v15M17 6v15M12 6v3"/>',
  ev: '<path d="M2 6c6 1.5 14 1.5 20 0M4 9h16M7 6v15M17 6v15M12 6v3"/>',
  harita: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><path d="M9 3v15M15 6v15"/>',
  grafik: '<path d="M4 20V11M10 20V5M16 20v-8M21 20H3"/>',
  menu: '<circle cx="12" cy="12" r="9"/><path d="M8 10h8M9 14h6M12 7v10"/>',
  kural: '<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  ayar: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
  soru: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2.2-2.5 4"/><circle cx="12" cy="17" r=".8" fill="currentColor"/>',
  ok: '<path d="M9 6l6 6-6 6"/>',
  bayrak: '<path d="M5 21V4h13l-2.5 4.5L18 13H5"/>',
  kupa: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/>',
  kilit: '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  ay: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  sayac: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  sensei: '<path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3z"/><path d="M19 16l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z"/>',
  kamera: '<path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  zil: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
  klasor: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/><path d="M12 11v6m-3-3l3 3 3-3"/>',
  kart: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>'
};

const simge = (ad, renk = 'currentColor', ek = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="${renk}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${ek}>${SVG_YOL[ad] || SVG_YOL.soru}</svg>`;

// Japon Hanko Mührü tarzı onay kutusu
const kutucuk = ok => ok
  ? `<svg class="hanko-tik ok" viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="24" height="24" rx="4" fill="var(--akane)" stroke="var(--akane)" stroke-width="2"/><path d="M8 14.5l4 4 8.5-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  : `<svg class="hanko-tik" viewBox="0 0 28 28" aria-hidden="true"><rect x="3" y="3" width="22" height="22" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>`;

// Yol haritası durak düğümü (Kamon / Torii rozeti)
const dugum = (tip, ik) => {
  const bg = tip === 'gecti' ? 'var(--take)' : tip === 'simdi' ? 'var(--akane)' : tip === 'son' ? 'var(--kin)' : 'var(--panel)';
  const fg = tip === 'gecti' || tip === 'simdi' || tip === 'son' ? '#fff' : 'var(--ink)';
  return `<span class="dugum-rozet ${tip}" style="background:${bg};color:${fg}">${simge(ik, fg)}</span>`;
};

// 9 Rank için Japon Hanko / Kamon Mührü (Kanji + çerçeve)
const RANK_RENK = [
  ['#64748B', '#94A3B8'], // 0 Başlangıç · 初心
  ['#B45309', '#F59E0B'], // 1 Çırak · 見習
  ['#3B82F6', '#60A5FA'], // 2 Gezgin · 旅人
  ['#7C3AED', '#A78BFA'], // 3 Odak · 集中
  ['#059669', '#34D399'], // 4 Zümrüt Kalkan · 翡翠
  ['#DC2626', '#F87171'], // 5 Kızıl Mühür · 朱印
  ['#0284C7', '#38BDF8'], // 6 Tam İsabet · 皆伝
  ['#D97706', '#FBBF24'], // 7 Yıldırım · 雷神
  ['#BE123C', '#FB7185']  // 8 Gōkaku Ustası · 合格
];

function rozet(n) {
  const idx = Math.max(0, Math.min(8, n || 0));
  const [c1, c2] = RANK_RENK[idx];
  const kanji = (typeof RANK !== 'undefined' && RANK[idx]?.[1]) || '印';
  return `<svg viewBox="0 0 56 56" class="rozet" aria-hidden="true">
    <rect x="4" y="4" width="48" height="48" rx="${idx >= 5 ? 24 : 10}" fill="${c1}" stroke="var(--border-strong)" stroke-width="2.5"/>
    <rect x="8.5" y="8.5" width="39" height="39" rx="${idx >= 5 ? 19.5 : 6.5}" fill="none" stroke="${c2}" stroke-width="1.6" stroke-dasharray="${idx >= 7 ? 'none' : '4 2'}"/>
    <text x="28" y="34" text-anchor="middle" fill="#fff" font-family="'Noto Serif JP', serif" font-weight="700" font-size="18">${kanji}</text>
  </svg>`;
}

// ================= MANGA PANORAMA SAHNESİ (#sahne: Ev -> Torii -> Kütüphane / Çalışma Masası) =================
function sahneCiz(ctx, f, o) {
  const cv = ctx.canvas;
  const W = 390, H = 124;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== W * dpr || cv.height !== H * dpr) {
    cv.width = W * dpr; cv.height = H * dpr;
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  const koyu = document.documentElement.dataset.tema === 'koyu' || o.saat >= 20 || o.saat < 6;
  const ink = koyu ? '#E8E4DC' : '#16161A';
  const paper = koyu ? '#11161E' : '#F4EFE6';
  const sky2 = koyu ? '#1B2330' : '#EAE2D3';
  const akane = '#D63230';
  const kin = '#E2A93B';

  if (o.icerde) {
    cizCalismaOdasi(ctx, W, H, f, o, koyu, ink, paper, akane, kin);
    ctx.restore();
    return;
  }

  // Gökyüzü (Washi veya Gece Mürekkebi)
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, paper);
  g.addColorStop(0.75, sky2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Manga screentone nokta dokusu (üst gökyüzü)
  ctx.fillStyle = koyu ? 'rgba(255,255,255,0.045)' : 'rgba(20,20,24,0.06)';
  for (let y = 6; y < 58; y += 6) {
    for (let x = (y % 12 === 0 ? 3 : 0); x < W; x += 6) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // Kızıl Güneş / Dolunay (Hinomaru manga diski)
  ctx.beginPath();
  ctx.arc(204, 42, 22, 0, Math.PI * 2);
  ctx.fillStyle = koyu ? '#E2A93B' : akane;
  ctx.globalAlpha = koyu ? 0.85 : 0.88;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Fuji Dağı silüeti (arka plan)
  ctx.beginPath();
  ctx.moveTo(118, 96);
  ctx.quadraticCurveTo(175, 80, 193, 44);
  ctx.lineTo(213, 44);
  ctx.quadraticCurveTo(232, 80, 292, 96);
  ctx.closePath();
  ctx.fillStyle = koyu ? '#202A38' : '#262932';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Fuji kar zirvesi
  ctx.beginPath();
  ctx.moveTo(193, 44);
  ctx.lineTo(213, 44);
  ctx.lineTo(222, 58);
  ctx.lineTo(212, 54);
  ctx.lineTo(204, 60);
  ctx.lineTo(196, 54);
  ctx.lineTo(185, 58);
  ctx.closePath();
  ctx.fillStyle = '#FAF7F0';
  ctx.fill();

  // Ufuk tepeleri & zemin
  ctx.fillStyle = koyu ? '#171F2A' : '#E2D9C8';
  ctx.fillRect(0, 94, W, 30);
  ctx.beginPath();
  ctx.moveTo(0, 94); ctx.lineTo(W, 94);
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();

  // Taş patika
  ctx.fillStyle = koyu ? '#263244' : '#CFC3AE';
  ctx.fillRect(0, 104, W, 12);
  ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
  for (let x = 12; x < W; x += 26) {
    ctx.strokeRect(x, 106, 18, 8);
  }

  // Sol: Geleneksel Japon evi (Başlangıç)
  cizEv(ctx, 18, 60, koyu, ink, akane);

  // Orta: Kızıl Torii Kapısı ("Kapıdan çıktım" eşiği)
  cizTorii(ctx, 178, 56, ink, akane);

  // Sağ: Kütüphane / Dojo ("Kütüphanedeyim")
  cizKutuphane(ctx, 304, 50, koyu, ink, kin);

  // Torii yanında bekleyen küçük siyah manga kedisi
  const kx = 165, ky = 96;
  ctx.fillStyle = '#141418';
  ctx.beginPath(); ctx.ellipse(kx, ky + 4, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(kx + 4, ky, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(kx + 2, ky - 2); ctx.lineTo(kx + 3, ky - 6); ctx.lineTo(kx + 5, ky - 2);
  ctx.moveTo(kx + 4, ky - 2); ctx.lineTo(kx + 6.5, ky - 6); ctx.lineTo(kx + 7, ky - 2);
  ctx.fill();

  // Yürüyen öğrenci karakteri (o.x: 0 ev, 0.5 Torii kapısı, 1 kütüphane)
  const px = 54 + Math.round((o.x || 0) * 260);
  const zipla = o.yuru && (f % 4 < 2) ? -2 : 0;
  cizOgrenci(ctx, px, 84 + zipla, f, o.yuru, ink, akane);

  // Gün bittiğinde uçuşan Sakura yaprakları
  if (o.hepsi) {
    ctx.fillStyle = koyu ? '#FB7185' : '#E11D48';
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 37 + f * 1.6) % (W + 20)) - 10;
      const sy = ((i * 23 + f * 1.1) % (H - 10));
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((f * 0.08) + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

function cizEv(ctx, x, y, koyu, ink, akane) {
  ctx.fillStyle = koyu ? '#232D3B' : '#FAF6EE';
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.fillRect(x + 4, y + 14, 44, 24);
  ctx.strokeRect(x + 4, y + 14, 44, 24);
  // Kavisli Japon çatısı
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 15);
  ctx.quadraticCurveTo(x + 26, y - 4, x + 55, y + 15);
  ctx.closePath();
  ctx.fillStyle = koyu ? '#364152' : '#27272A';
  ctx.fill(); ctx.stroke();
  // Shoji pencere & kapı
  ctx.fillStyle = koyu ? '#F59E0B' : '#FDE68A';
  ctx.fillRect(x + 11, y + 21, 12, 10);
  ctx.strokeRect(x + 11, y + 21, 12, 10);
  ctx.fillStyle = akane;
  ctx.fillRect(x + 31, y + 20, 10, 18);
  ctx.strokeRect(x + 31, y + 20, 10, 18);
}

function cizTorii(ctx, x, y, ink, akane) {
  ctx.fillStyle = akane;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  // Sütunlar
  ctx.fillRect(x + 7, y + 8, 5, 34); ctx.strokeRect(x + 7, y + 8, 5, 34);
  ctx.fillRect(x + 28, y + 8, 5, 34); ctx.strokeRect(x + 28, y + 8, 5, 34);
  // Alt kiriş (Nuki)
  ctx.fillRect(x + 3, y + 14, 34, 4); ctx.strokeRect(x + 3, y + 14, 34, 4);
  // Üst kavisli kiriş (Kasagi)
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 5);
  ctx.quadraticCurveTo(x + 20, y + 9, x + 42, y + 5);
  ctx.lineTo(x + 40, y + 10);
  ctx.quadraticCurveTo(x + 20, y + 12, x, y + 10);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
}

function cizKutuphane(ctx, x, y, koyu, ink, kin) {
  ctx.fillStyle = koyu ? '#1F2937' : '#FFFDF9';
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.fillRect(x + 4, y + 16, 62, 32);
  ctx.strokeRect(x + 4, y + 16, 62, 32);
  // İki katmanlı pagoda/dojo çatı
  ctx.fillStyle = '#1F232B';
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 17);
  ctx.lineTo(x + 15, y + 6);
  ctx.lineTo(x + 55, y + 6);
  ctx.lineTo(x + 73, y + 17);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Parlayan shoji pencereler
  ctx.fillStyle = koyu ? kin : '#FEF3C7';
  for (const wx of [x + 10, x + 28, x + 46]) {
    ctx.fillRect(wx, y + 23, 11, 16);
    ctx.strokeRect(wx, y + 23, 11, 16);
  }
  // Tabela
  ctx.fillStyle = '#C92A2A';
  ctx.fillRect(x + 27, y + 9, 16, 6);
}

function cizOgrenci(ctx, x, y, f, yuru, ink, akane) {
  const adim = yuru ? Math.sin(f * 0.9) * 3 : 0;
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  // Bacaklar
  ctx.beginPath();
  ctx.moveTo(x, y + 12); ctx.lineTo(x - 2 + adim, y + 21);
  ctx.moveTo(x + 3, y + 12); ctx.lineTo(x + 5 - adim, y + 21);
  ctx.stroke();
  // Sırt çantası
  ctx.fillStyle = akane;
  ctx.fillRect(x - 6, y + 3, 6, 9);
  ctx.strokeRect(x - 6, y + 3, 6, 9);
  // Gövde (Gakuran / ceket)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x - 1, y + 2, 7, 11);
  ctx.strokeRect(x - 1, y + 2, 7, 11);
  // Baş & saç
  ctx.fillStyle = '#FDE6C4';
  ctx.beginPath(); ctx.arc(x + 2.5, y - 3, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.arc(x + 2, y - 4.2, 4.6, Math.PI, Math.PI * 2.15); ctx.fill();
}

function cizCalismaOdasi(ctx, W, H, f, o, koyu, ink, paper, akane, kin) {
  // Arka duvar
  ctx.fillStyle = koyu ? '#121720' : '#EFE8DA';
  ctx.fillRect(0, 0, W, H);

  // Shoji pencere (dışarıda gece/gündüz ve Fuji)
  ctx.fillStyle = koyu ? '#1E293B' : '#FFFDF8';
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.fillRect(142, 12, 106, 56);
  ctx.strokeRect(142, 12, 106, 56);
  // Pencere ızgarası
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(195, 12); ctx.lineTo(195, 68);
  ctx.moveTo(142, 40); ctx.lineTo(248, 40);
  ctx.stroke();

  // Sol ve sağ kitaplık
  for (const bx of [16, 286]) {
    ctx.fillStyle = koyu ? '#1A222E' : '#E3D8C4';
    ctx.lineWidth = 2;
    ctx.fillRect(bx, 10, 88, 78);
    ctx.strokeRect(bx, 10, 88, 78);
    for (let r = 0; r < 3; r++) {
      const ry = 34 + r * 24;
      ctx.beginPath(); ctx.moveTo(bx, ry); ctx.lineTo(bx + 88, ry); ctx.stroke();
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = [akane, '#2563EB', '#059669', kin, '#475569'][((r * 3) + k) % 5];
        ctx.fillRect(bx + 6 + k * 11, ry - 17, 8, 16);
      }
    }
  }

  // Çalışma masası
  ctx.fillStyle = koyu ? '#283242' : '#D6C4A8';
  ctx.fillRect(64, 88, 262, 10);
  ctx.strokeRect(64, 88, 262, 10);

  // Masa lambası ve sıcak ışık konisi
  ctx.fillStyle = koyu ? 'rgba(251,191,36,0.16)' : 'rgba(245,158,11,0.14)';
  ctx.beginPath();
  ctx.moveTo(244, 54); ctx.lineTo(260, 54); ctx.lineTo(286, 88); ctx.lineTo(208, 88);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(268, 88); ctx.lineTo(264, 52); ctx.lineTo(248, 52); ctx.stroke();
  ctx.fillStyle = akane;
  ctx.beginPath(); ctx.arc(248, 54, 7, Math.PI, 0); ctx.fill(); ctx.stroke();

  // Açık defter ve çalışan öğrenci
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(172, 82, 42, 6); ctx.strokeRect(172, 82, 42, 6);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(181, 62, 24, 22); ctx.strokeRect(181, 62, 24, 22);
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.arc(193, 52, 9, 0, Math.PI * 2); ctx.fill();

  // Biten görev sayısı kadar masada yükselen kitap yığını
  const yigin = Math.min(8, o.kitap || 0);
  for (let i = 0; i < yigin; i++) {
    ctx.fillStyle = i % 2 === 0 ? akane : '#2563EB';
    ctx.fillRect(98, 83 - i * 5, 34, 5);
    ctx.strokeRect(98, 83 - i * 5, 34, 5);
  }

  // Tüten yeşil çay bardağı (Yunomi)
  ctx.fillStyle = '#059669';
  ctx.fillRect(228, 79, 10, 9); ctx.strokeRect(228, 79, 10, 9);
  if (!az.matches) {
    const duman = (f % 10) * 0.8;
    ctx.strokeStyle = koyu ? 'rgba(255,255,255,0.45)' : 'rgba(20,20,24,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(233, 76 - duman * 0.4);
    ctx.quadraticCurveTo(236, 71 - duman, 232, 66 - duman);
    ctx.stroke();
  }
}

// ================= HARİTA DAĞ PATİKASI (Fuji / TJÜ Zirve Yolu) =================
const YOL_A = 44, YOL_UST = 136, YOL_ALT = 72;
const yolBoy = n => YOL_UST + YOL_ALT + YOL_A * n;
const yolYer = (t, n) => ({
  x: 90 - 58 * Math.cos(Math.PI / 4 + t * Math.PI / 2) * (t > n - 1 ? Math.max(0, 1 - (t - n + 1) / 1.6) : 1),
  y: yolBoy(n) - YOL_ALT - YOL_A * (t + 1)
});

function yolCiz(c, n, yer) {
  const W = 180, H = yolBoy(n);
  const koyu = document.documentElement.dataset.tema === 'koyu';
  c.fillStyle = koyu ? '#11161E' : '#F3EDE0';
  c.fillRect(0, 0, W, H);

  // Hafif manga tarama çizgileri
  c.fillStyle = koyu ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
  for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 1);

  // Zirve: Fuji + Kızıl Güneş + TJÜ Kampüs/Tapınak
  c.fillStyle = '#D63230';
  c.beginPath(); c.arc(90, 44, 24, 0, Math.PI * 2); c.fill();
  c.fillStyle = koyu ? '#232F40' : '#262932';
  c.beginPath(); c.moveTo(22, 82); c.lineTo(76, 32); c.lineTo(104, 32); c.lineTo(158, 82); c.closePath(); c.fill();
  c.fillStyle = '#FAF7F0';
  c.beginPath(); c.moveTo(76, 32); c.lineTo(104, 32); c.lineTo(112, 44); c.lineTo(90, 39); c.lineTo(68, 44); c.closePath(); c.fill();

  // Kıvrımlı Dağ Patikası (geçilen yer kızıl-altın, kalan yer mürekkep gri)
  const son = n - 1 + (YOL_UST - 72) / YOL_A;
  c.lineCap = 'round';
  // Dış kontur
  c.beginPath();
  for (let t = -1; t <= son; t += 0.05) {
    const p = yolYer(t, n);
    t === -1 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y);
  }
  c.strokeStyle = koyu ? '#334155' : '#18181B';
  c.lineWidth = 11;
  c.stroke();

  // Kalan iç yol
  c.strokeStyle = koyu ? '#1E293B' : '#DFD5C3';
  c.lineWidth = 7;
  c.stroke();

  // Geçilen kısım (Akane / Kızıl mürekkep)
  c.beginPath();
  for (let t = -1; t <= Math.min(son, yer); t += 0.04) {
    const p = yolYer(t, n);
    t === -1 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y);
  }
  c.strokeStyle = '#D63230';
  c.lineWidth = 7;
  c.stroke();

  // Kenar Torii ve Sakura süsleri
  for (let i = 3; i < n; i += 6) {
    const p = yolYer(i, n);
    const sx = p.x > 90 ? 24 : 142;
    c.fillStyle = '#D63230';
    c.fillRect(sx, p.y - 10, 2, 14);
    c.fillRect(sx + 10, p.y - 10, 2, 14);
    c.fillRect(sx - 2, p.y - 11, 16, 2.5);
  }
}

function yolcuCiz(c, f, yuru) {
  c.clearRect(0, 0, 26, 24);
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath(); c.ellipse(13, 21, 7, 2.5, 0, 0, Math.PI * 2); c.fill();
  cizOgrenci(c, 11, 2 + (yuru && f % 2 ? -1 : 0), f, yuru, '#111827', '#D63230');
}
