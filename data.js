// YKS Rotam — Kişisel Konu, Kaynak ve Hedef Verisi (SAY: TJÜ & İstanbul/Ankara Mühendislik)
// Alanlar: id, s (ders), n (konu adı), f (yıllık ortalama soru), b (senin kaynakların), h (ipucu), k ('konu'+'soru' veya sadece 'soru'), vdk (konu/tekrar video dk, 0 ise sadece soru), p (soru çözümü dk), yt (YouTube arama/kamp sorgusu)

const UNITS = [
  // ================= AYT MATEMATİK (Eyüp B. / Mert Hoca · 3D VDD + Orijinal SB + Orijinal Fasikül) =================
  { id: 'am-fonk', s: 'amat', n: 'Fonksiyon uygulamaları ve dönüşümler', f: 2.0, b: '3D AYT VDD + Orijinal AYT SB', h: 'Grafik okuma, öteleme-simetri. Türev ve integralin gözü.', vdk: 55, p: 130, yt: 'Eyüp B AYT fonksiyon uygulamaları 3D VDD' },
  { id: 'am-poli', s: 'amat', n: 'Polinomlar ve çarpanlara ayırma (AYT)', f: 2.0, b: '3D AYT VDD + Orijinal AYT SB', h: 'TYT ortak ama AYT sorusu denklem kurdurur; Orijinal sarı-mavi testler.', vdk: 45, p: 120, yt: 'Eyüp B polinomlar AYT 3D VDD' },
  { id: 'am-ikinci', s: 'amat', n: '2. dereceden denklemler ve karmaşık sayılar', f: 1.8, b: '3D AYT VDD + Orijinal AYT SB', h: 'Kök-katsayı ilişkisi her konunun içine sızar.', vdk: 45, p: 100, yt: 'Eyüp B ikinci dereceden denklemler AYT' },
  { id: 'am-parabol', s: 'amat', n: 'Parabol', f: 1.4, b: '3D AYT VDD + Orijinal AYT SB', h: 'Tepe noktası, doğru-parabol durumu ve alan soruları.', vdk: 50, p: 120, yt: 'Eyüp B parabol 3D AYT VDD' },
  { id: 'am-esit', s: 'amat', n: '2. dereceden eşitsizlikler', f: 1.6, b: '3D AYT VDD + Orijinal AYT SB', h: 'Tablo, çift katlı kök ve grafik üstünden eşitsizlik.', vdk: 45, p: 110, yt: 'Eyüp B eşitsizlikler AYT 3D VDD' },
  { id: 'am-trigo1', s: 'amat', n: 'Trigonometri 1 (Birim çember, indirgeme, teoremler)', f: 2.2, b: 'Orijinal Trigonometri Fasikülü + Orijinal SB', h: 'Birim çember ve dik üçgen geçişleri tam oturmalı.', vdk: 75, p: 160, yt: 'Eyüp B trigonometri 1 3D AYT VDD' },
  { id: 'am-trigo2', s: 'amat', n: 'Trigonometri 2 (Toplam-fark, yarım açı, denklemler)', f: 2.4, b: 'Orijinal Trigonometri Fasikülü + Orijinal SB', h: 'Her yıl 4-5 soru bandı. Fasikülden sindirerek ilerle.', vdk: 80, p: 180, yt: 'Eyüp B trigonometri toplam fark yarım açı' },
  { id: 'am-log', s: 'amat', n: 'Logaritma', f: 2.4, b: '3D AYT VDD + Orijinal AYT SB', h: 'Özellikler hızlı biter; grafik, eşitsizlik ve basamak soruları net getirir.', vdk: 60, p: 150, yt: 'Eyüp B logaritma 3D AYT VDD' },
  { id: 'am-dizi', s: 'amat', n: 'Diziler', f: 1.6, b: '3D AYT VDD + Orijinal AYT SB', h: 'Aritmetik-geometrik dizi ve indirgemeli dizi kuralları.', vdk: 50, p: 120, yt: 'Eyüp B diziler 3D AYT VDD' },
  { id: 'am-limit', s: 'amat', n: 'Limit ve süreklilik', f: 2.0, b: 'Orijinal Limit-Türev Fasikülü + Orijinal SB', h: 'Grafikte limit, belirsizlik ve parçalı fonksiyonda süreklilik.', vdk: 65, p: 150, yt: 'Eyüp B limit ve süreklilik 3D AYT VDD' },
  { id: 'am-turev1', s: 'amat', n: 'Türev 1 (Alma kuralları, teğet, zincir)', f: 2.2, b: 'Orijinal Türev Fasikülü + 3D VDD', h: 'Türevin geometrik yorumu banko soru.', vdk: 75, p: 170, yt: 'Eyüp B türev alma geometrik yorum' },
  { id: 'am-turev2', s: 'amat', n: 'Türev 2 (Artan-azalan, ekstremum, maksimum-minimum)', f: 2.6, b: 'Orijinal Türev Fasikülü + Orijinal SB', h: "AYT matematiğin kalbi. f'(x) işaret tablosu ve grafik yorumu.", vdk: 85, p: 200, yt: 'Eyüp B türev ekstremum maksimum minimum' },
  { id: 'am-int1', s: 'amat', n: 'İntegral 1 (Belirsiz integral, değişken değiştirme)', f: 1.8, b: 'Orijinal İntegral Fasikülü + 3D VDD', h: 'Değişken değiştirmede el hızı kazan.', vdk: 65, p: 150, yt: 'Eyüp B belirsiz integral değişken değiştirme' },
  { id: 'am-int2', s: 'amat', n: 'İntegral 2 (Belirli integral, Riemann ve alan)', f: 2.6, b: 'Orijinal İntegral Fasikülü + Orijinal SB', h: 'Parabol-doğru alanı ve türev-integral birleşik grafik soruları.', vdk: 80, p: 190, yt: 'Eyüp B belirli integral alan 3D AYT VDD' },
  { id: 'am-pkob', s: 'amat', n: 'Sayma, binom ve olasılık (TYT-AYT ortak)', f: 2.4, b: '3D AYT VDD + Orijinal AYT SB', h: 'Her iki sınavda da çıkar; koşullu olasılık ve binom açılımı.', vdk: 65, p: 160, yt: 'Eyüp B binom olasılık AYT' },

  // ================= GEOMETRİ — TYT + AYT (Eyüp B. / Mert Hoca · Orijinal / Eyüp B.) =================
  { id: 'g-ucgen1', s: 'geo', n: 'Üçgende açılar, dik-özel üçgenler', f: 3.0, b: 'Orijinal Geometri / Eyüp B.', h: 'Katlama ve döndürme sorularının temeli.', vdk: 45, p: 120, yt: 'Eyüp B üçgende açı dik üçgen' },
  { id: 'g-ucgen2', s: 'geo', n: 'Açıortay, kenarortay, benzerlik ve alan', f: 3.2, b: 'Orijinal Geometri / Eyüp B.', h: 'Benzerlik + alan birlikte hem TYT hem AYT kurtarır.', vdk: 60, p: 160, yt: 'Eyüp B üçgende benzerlik ve alan' },
  { id: 'g-cokdort', s: 'geo', n: 'Çokgenler, paralelkenar, eşkenar dörtgen, yamuk', f: 2.2, b: 'Orijinal Geometri', h: 'Üçgene parçalama refleksi.', vdk: 55, p: 140, yt: 'Eyüp B çokgenler dörtgenler yamuk' },
  { id: 'g-dikdkare', s: 'geo', n: 'Dikdörtgen ve kare', f: 1.8, b: 'Orijinal Geometri', h: 'Eş üçgen taşıma soruları sık gelir.', vdk: 45, p: 130, yt: 'Eyüp B dikdörtgen ve kare' },
  { id: 'g-cember', s: 'geo', n: 'Çemberde açı, uzunluk ve dairede alan', f: 2.4, b: 'Orijinal Geometri', h: 'AYT geometride banko; teğet-kiriş dikliklerini kaçırma.', vdk: 65, p: 160, yt: 'Eyüp B çember ve daire' },
  { id: 'g-kati', s: 'geo', n: 'Katı cisimler (Prizma, piramit, silindir, koni, küre)', f: 2.6, b: 'Orijinal Geometri', h: 'TYT son 2 soru + AYT 1 soru.', vdk: 60, p: 150, yt: 'Eyüp B katı cisimler' },
  { id: 'g-analit1', s: 'geo', n: 'Nokta ve doğru analitiği', f: 2.2, b: 'Orijinal Geometri', h: 'Eğim ve diklik hem analitikte hem türevde lazım.', vdk: 65, p: 160, yt: 'Eyüp B nokta ve doğru analitiği' },
  { id: 'g-analit2', s: 'geo', n: 'Dönüşümler ve çemberin analitik incelenmesi', f: 2.0, b: 'Orijinal Geometri', h: 'AYT son geometri soruları buradan gelir.', vdk: 60, p: 140, yt: 'Eyüp B dönüşümler çember analitiği' },

  // ================= AYT KİMYA (Görkem Şahin / Ferrum · Orbital AYT + Aydın AYT) =================
  { id: 'ak-atom', s: 'akim', n: 'Modern atom teorisi ve periyodik özellikler', f: 1.4, b: 'Orbital AYT + Aydın AYT', h: 'Kuantum sayıları, elektron dizilimi ve yükseltgenme basamakları.', vdk: 60, p: 110, yt: 'Görkem Şahin modern atom teorisi AYT' },
  { id: 'ak-gaz', s: 'akim', n: 'Gazlar', f: 1.2, b: 'Orbital AYT + Aydın AYT', h: 'PV=nRT, kısmi basınç, su üstünde toplanan gaz ve gerçek gazlar.', vdk: 70, p: 130, yt: 'Görkem Şahin gazlar AYT kimya' },
  { id: 'ak-coz', s: 'akim', n: 'Sıvı çözeltiler ve çözünürlük', f: 1.4, b: 'Orbital AYT + Aydın AYT', h: 'Molarite, koligatif özellikler (kaynama-donma) ve çözünürlük grafiği.', vdk: 65, p: 125, yt: 'Ferrum sıvı çözeltiler ve çözünürlük AYT' },
  { id: 'ak-enerji', s: 'akim', n: 'Kimyasal tepkimelerde enerji (Entalpi)', f: 1.0, b: 'Orbital AYT + Aydın AYT', h: 'Oluşum entalpisi, bağ enerjisi ve Hess yasası; hızlı net.', vdk: 50, p: 100, yt: 'Görkem Şahin kimyasal tepkimelerde enerji' },
  { id: 'ak-hiz', s: 'akim', n: 'Kimyasal tepkimelerde hız', f: 1.0, b: 'Orbital AYT + Aydın AYT', h: 'Deney tablosundan hız bağıntısı bulma ve mekanizmalı tepkimeler.', vdk: 50, p: 105, yt: 'Görkem Şahin tepkimelerde hız AYT' },
  { id: 'ak-denge', s: 'akim', n: 'Kimyasal denge', f: 1.0, b: 'Orbital AYT + Aydın AYT', h: 'Kc-Kp ve Le Chatelier etki-tepki yorumu.', vdk: 55, p: 115, yt: 'Görkem Şahin kimyasal denge AYT' },
  { id: 'ak-asit', s: 'akim', n: 'Asit-baz dengesi ve titrasyon', f: 1.2, b: 'Orbital AYT + Aydın AYT', h: 'Zayıf asit-baz, tampon, hidroliz ve titrasyon eğrisi.', vdk: 70, p: 135, yt: 'Görkem Şahin asit baz dengesi AYT' },
  { id: 'ak-kcc', s: 'akim', n: 'Çözünürlük dengesi (Kçç)', f: 0.8, b: 'Orbital AYT + Aydın AYT', h: 'Ortak iyon etkisi banko.', vdk: 45, p: 95, yt: 'Ferrum çözünürlük dengesi Kçç' },
  { id: 'ak-elektro', s: 'akim', n: 'Kimya ve elektrik (Redoks, piller, elektroliz)', f: 2.2, b: 'Orbital AYT + Aydın AYT', h: 'Her yıl 2 soru! Nernst, derişim pili ve Faraday elektroliz.', vdk: 80, p: 160, yt: 'Görkem Şahin kimya ve elektrik AYT' },
  { id: 'ak-org1', s: 'akim', n: 'Karbon kimyasına giriş, hibritleşme ve hidrokarbonlar', f: 1.6, b: 'Orbital AYT + Aydın AYT', h: 'Sigma-pi, VSEPR, alkan-alken-alkin adlandırma ve izomeri.', vdk: 75, p: 145, yt: 'Görkem Şahin karbon kimyası hidrokarbonlar' },
  { id: 'ak-org2', s: 'akim', n: 'Fonksiyonel gruplar (Alkol, eter, karbonil, karboksilik asit, ester)', f: 1.4, b: 'Orbital AYT + Aydın AYT', h: 'Yükseltgenme-indirgenme basamakları ve adlandırma.', vdk: 70, p: 145, yt: 'Görkem Şahin fonksiyonel gruplar organik kimya' },

  // ================= AYT FİZİK (Özcan Aykın · 3D AYT + 345 AYT) =================
  { id: 'af-vektor', s: 'afiz', n: 'Vektörler, bağıl hareket ve Newton hareket yasaları', f: 1.4, b: '3D AYT Fizik / 345 AYT', h: 'Eğik düzlem, makara-ip gerilmesi ve nehir problemleri.', vdk: 70, p: 130, yt: 'Özcan Aykın AYT vektörler bağıl hareket Newton' },
  { id: 'af-atis', s: 'afiz', n: 'Bir ve iki boyutta sabit ivmeli hareket (Atışlar)', f: 1.2, b: '3D AYT Fizik / 345 AYT', h: 'Hız-zaman grafiğinin alanı her atış sorusunu çözer.', vdk: 65, p: 125, yt: 'Özcan Aykın bir ve iki boyutta hareket atışlar' },
  { id: 'af-enerji', s: 'afiz', n: 'İş-enerji ve itme-çizgisel momentum', f: 1.6, b: '3D AYT Fizik / 345 AYT', h: 'Yay enerjisi + çarpışmalarda momentum korunumu.', vdk: 65, p: 130, yt: 'Özcan Aykın itme ve çizgisel momentum' },
  { id: 'af-tork', s: 'afiz', n: 'Tork, denge, kütle merkezi ve basit makineler', f: 1.4, b: '3D AYT Fizik / 345 AYT', h: ' Özcan Aykın deneyleriyle mantığını oturt, ezberleme.', vdk: 70, p: 130, yt: 'Özcan Aykın tork denge basit makineler' },
  { id: 'af-elek', s: 'afiz', n: 'Elektrik alan, potansiyel, paralel levhalar ve sığa', f: 1.4, b: '3D AYT Fizik / 345 AYT', h: 'Yüklü parçacığın levhada hızlanması ve kondansatör yorumu.', vdk: 70, p: 125, yt: 'Özcan Aykın elektrik alan potansiyel sığa' },
  { id: 'af-manyet', s: 'afiz', n: 'Manyetizma, elektromanyetik indüksiyon ve alternatif akım', f: 2.0, b: '3D AYT Fizik / 345 AYT', h: 'Sağ el kuralı, Lenz yasası, bobin-sığaç AC devresi ve transformatör.', vdk: 85, p: 150, yt: 'Özcan Aykın manyetizma indüksiyon alternatif akım' },
  { id: 'af-cember', s: 'afiz', n: 'Çembersel hareket, açısal momentum ve kütle çekim', f: 2.0, b: '3D AYT Fizik / 345 AYT', h: 'Dönerek öteleme, eylemsizlik momenti ve Kepler yasaları.', vdk: 75, p: 140, yt: 'Özcan Aykın çembersel hareket açısal momentum' },
  { id: 'af-bhh', s: 'afiz', n: 'Basit harmonik hareket ve dalga mekaniği', f: 1.6, b: '3D AYT Fizik / 345 AYT', h: 'Yay-basit sarkaç periyodu, çift yarık girişim ve Doppler.', vdk: 70, p: 130, yt: 'Özcan Aykın basit harmonik hareket dalga mekaniği' },
  { id: 'af-modern', s: 'afiz', n: 'Atom fiziği, modern fizik ve teknolojideki uygulamaları', f: 2.0, b: '3D AYT Fizik / 345 AYT', h: 'Fotoelektrik olay, Compton, de Broglie ve görüntüleme cihazları; sözel ama net.', vdk: 80, p: 130, yt: 'Özcan Aykın modern fizik fotoelektrik' },

  // ================= AYT BİYOLOJİ (Dr. Biyoloji / Ninja Nerd · Biyotik AYT + Palme AYT) =================
  { id: 'ab-sinir', s: 'abiy', n: 'Sinir sistemi, endokrin sistem ve duyu organları', f: 2.2, b: 'Biyotik AYT + Palme AYT', h: 'İmpuls iletimi ve hipofiz-geri bildirim hormonları (Ninja Nerd harika anlatır).', vdk: 70, p: 120, yt: 'Dr Biyoloji sinir endokrin duyu AYT' },
  { id: 'ab-destek', s: 'abiy', n: 'Destek-hareket ve sindirim sistemi', f: 1.6, b: 'Biyotik AYT + Palme AYT', h: 'Huxley bantlaşma modeli ve kimyasal sindirim enzim-organ eşleşmesi.', vdk: 55, p: 105, yt: 'Dr Biyoloji destek hareket sindirim sistemi' },
  { id: 'ab-dolasim', s: 'abiy', n: 'Dolaşım, bağışıklık ve solunum sistemi', f: 2.0, b: 'Biyotik AYT + Palme AYT', h: 'Starling hipotezi, büyük-küçük dolaşım ve hemoglobin Bohr kayması.', vdk: 65, p: 115, yt: 'Dr Biyoloji dolaşım ve solunum sistemi' },
  { id: 'ab-uriner', s: 'abiy', n: 'Üriner sistem ve üreme sistemi', f: 1.6, b: 'Biyotik AYT + Palme AYT', h: 'Nefron süzülme-geri emilim ve menstrual döngü hormon grafiği.', vdk: 55, p: 105, yt: 'Dr Biyoloji üriner ve üreme sistemi' },
  { id: 'ab-eko', s: 'abiy', n: 'Komünite ve popülasyon ekolojisi', f: 1.4, b: 'Biyotik AYT + Palme AYT', h: 'Rekabet, simbiyoz ve J/S büyüme eğrileri; kısa sürede garanti net.', vdk: 35, p: 80, yt: 'Dr Biyoloji komünite ve popülasyon ekolojisi' },
  { id: 'ab-gen', s: 'abiy', n: 'Genden proteine (Nükleik asitler, replikasyon, protein sentezi)', f: 1.8, b: 'Biyotik AYT + Palme AYT', h: 'Kodon-antikodon ve biyoteknoloji kavramları.', vdk: 55, p: 110, yt: 'Dr Biyoloji genden proteine protein sentezi' },
  { id: 'ab-enerji', s: 'abiy', n: 'Canlılarda enerji dönüşümleri (Fotosentez, kemosentez, solunum)', f: 1.8, b: 'Biyotik AYT + Palme AYT', h: 'Işığa bağımlı/bağımsız evre ve glikoliz-Krebs-ETS basamakları.', vdk: 65, p: 115, yt: 'Dr Biyoloji fotosentez hücresel solunum' },
  { id: 'ab-bitki', s: 'abiy', n: 'Bitki biyolojisi', f: 1.8, b: 'Biyotik AYT + Palme AYT', h: 'Bitkisel dokular, hormonlar, taşıma ve çiçekli bitkide üreme.', vdk: 70, p: 120, yt: 'Dr Biyoloji bitki biyolojisi full' },

  // ================= TYT KİMYA — YOUTUBE KONU TEKRARI + SORU (Görkem Şahin / Ferrum · Orbital + Twins + 345) =================
  { id: 'k-atomper', s: 'kim', n: 'Atom ve periyodik sistem (Konu tekrarı)', f: 1.2, b: 'Orbital TYT + KR Twins + 345', h: 'YouTube konu tekrarıyla başla; iyonlaşma enerjisi istisnalarına dikkat.', vdk: 45, p: 75, yt: 'Ferrum atom ve periyodik sistem TYT tekrar' },
  { id: 'k-tur', s: 'kim', n: 'Kimyasal türler arası etkileşimler (Konu tekrarı)', f: 1.2, b: 'Orbital TYT + KR Twins + 345', h: 'Polar-apolar, hidrojen bağı ve kaynama noktası sıralaması.', vdk: 55, p: 90, yt: 'Ferrum kimyasal türler arası etkileşimler TYT' },
  { id: 'k-hal', s: 'kim', n: 'Maddenin hâlleri ve doğa-kimya', f: 1.0, b: 'Orbital TYT + 345', h: 'Buhar basıncı, viskozite ve hâl değişim grafikleri.', vdk: 45, p: 75, yt: 'Ferrum maddenin halleri TYT' },
  { id: 'k-moltepk', s: 'kim', n: 'Temel kanunlar, mol kavramı ve hesaplamalar', f: 1.2, b: 'Orbital TYT + KR Twins + 345', h: 'AYT gazlar ve çözeltiler için mol el hızı şart.', vdk: 60, p: 105, yt: 'Görkem Şahin mol kavramı kimyasal hesaplamalar' },
  { id: 'k-karis', s: 'kim', n: 'Karışımlar ve ayırma teknikleri', f: 1.2, b: 'Orbital TYT + 345', h: 'Kütlece yüzde, koligatif özellik ve ayırma yöntemleri.', vdk: 45, p: 80, yt: 'Ferrum karışımlar TYT kimya' },
  { id: 'k-asittuz', s: 'kim', n: 'Asitler, bazlar, tuzlar ve kimya her yerde', f: 1.2, b: 'Orbital TYT + KR Twins + 345', h: 'Metallerin asit-baz tepkimeleri her sene yoklanır.', vdk: 50, p: 85, yt: 'Ferrum asitler bazlar tuzlar TYT' },

  // ================= TYT MATEMATİK & PROBLEMLER (Eyüp B. / Mert Hoca · Orijinal TYT + Eyüp B. SB) =================
  { id: 'm-temel', s: 'mat', n: 'Sayı basamakları, bölünebilme, EBOB-EKOK ve rasyonel', f: 3.5, b: 'Orijinal TYT SB + Eyüp B. TYT SB', h: 'Konu anlatımı değil, zor/yorum testleriyle hız taraması.', vdk: 0, p: 110, yt: 'Eyüp B TYT matematik temel kavramlar soru çözümü' },
  { id: 'm-cebir', s: 'mat', n: 'Mutlak değer, üslü, köklü ve eşitsizlik taraması', f: 3.6, b: 'Orijinal TYT SB + Eyüp B. TYT SB', h: 'Yeni nesil öncüllü sorularda işaret hatası kontrolü.', vdk: 0, p: 115, yt: 'Eyüp B mutlak üslü köklü birebir ÖSYM' },
  { id: 'm-prob1', s: 'mat', n: 'Sayı, kesir ve yaş problemleri (Hız & Yorum)', f: 5.0, b: 'Orijinal TYT SB + Eyüp B. TYT SB', h: 'Süre tutarak çöz: 15 soru 25 dakikayı geçmesin.', vdk: 0, p: 140, yt: 'Eyüp B sayı kesir problemleri beceri temelli' },
  { id: 'm-prob2', s: 'mat', n: 'Yüzde-kâr, hız, karışım ve grafik problemleri', f: 4.5, b: 'Orijinal TYT SB + Eyüp B. TYT SB', h: 'Tablo kurma alışkanlığı işlem hatasını sıfırlar.', vdk: 0, p: 140, yt: 'Eyüp B yüzde hız grafik problemleri' },
  { id: 'm-kumefonk', s: 'mat', n: 'Kümeler, mantık, veri ve TYT fonksiyon taraması', f: 3.4, b: 'Orijinal TYT SB + Eyüp B. TYT SB', h: 'Venn şeması + mantık bağlaçları her yıl 2-3 hızlı net.', vdk: 0, p: 120, yt: 'Eyüp B kümeler mantık fonksiyon TYT' },

  // ================= TYT FİZİK (Özcan Aykın · 3D TYT + Benim Hocam + 345) =================
  { id: 'f-maddebas', s: 'fiz', n: 'Madde özellikleri, basınç ve kaldırma kuvveti', f: 1.8, b: '3D TYT Fizik + Benim Hocam', h: 'Özkütle-adezyon ve sıvı-gaz basınç yorum soruları.', vdk: 45, p: 95, yt: 'Özcan Aykın basınç kaldırma kuvveti TYT' },
  { id: 'f-mekanik', s: 'fiz', n: 'Hareket, kuvvet, iş-güç-enerji ve ısı-sıcaklık', f: 2.2, b: '3D TYT Fizik + Benim Hocam', h: 'Sürtünme yönü ve ısı-sıcaklık kavram yanılgıları.', vdk: 45, p: 100, yt: 'Özcan Aykın ısı sıcaklık hareket TYT' },
  { id: 'f-elekdalga', s: 'fiz', n: 'Elektrostatik, elektrik devreleri ve dalgalar', f: 2.0, b: '3D TYT Fizik + Benim Hocam', h: 'Lamba parlaklığı ve dalgalarda frekans-ortam ayrımı.', vdk: 45, p: 95, yt: 'Özcan Aykın elektrik ve dalgalar TYT' },
  { id: 'f-optik', s: 'fiz', n: 'Optik (Aydınlanma, ayna, kırılma, mercek, renk)', f: 1.2, b: '3D TYT Fizik + Benim Hocam', h: 'Neredeyse her yıl 1-2 soru; mercek-ayna odak çizimleri.', vdk: 60, p: 110, yt: 'Özcan Aykın optik TYT' },

  // ================= TYT BİYOLOJİ (Dr. Biyoloji / Ninja Nerd · Palme + Biyotik + 345) =================
  { id: 'b-hucre', s: 'biy', n: 'Temel bileşenler, hücre zarı ve organeller', f: 2.0, b: 'Palme TYT + Biyotik + 345', h: 'Enzim grafikleri ve aktif/pasif taşıma karşılaştırması.', vdk: 35, p: 85, yt: 'Dr Biyoloji hücre ve temel bileşenler TYT' },
  { id: 'b-sinifbol', s: 'biy', n: 'Canlıların sınıflandırılması ve hücre bölünmeleri', f: 2.0, b: 'Palme TYT + Biyotik + 345', h: 'Omurgalı-omurgasız ayırt edici özellikler ve mitoz-mayoz evreleri.', vdk: 40, p: 90, yt: 'Dr Biyoloji sınıflandırma hücre bölünmeleri' },
  { id: 'b-kaliteko', s: 'biy', n: 'Kalıtım ve TYT ekoloji', f: 2.0, b: 'Palme TYT + Biyotik + 345', h: 'Soyağacı olasılıkları ve azot döngüsü banko.', vdk: 45, p: 95, yt: 'Dr Biyoloji kalıtım ve ekoloji TYT' },

  // ================= TYT TÜRKÇE — DİL BİLGİSİ (Paragraf zaten günlük branş rutininde) =================
  { id: 't-yazimnokta', s: 'tur', n: 'Yazım kuralları ve noktalama işaretleri', f: 4.0, b: 'Türkçe Branş Denemeleri / Soru Taraması', h: 'Her yıl 4 garanti soru; TDK birleşik kelimeler ve virgül-noktalı virgül.', vdk: 35, p: 75, yt: 'TYT Türkçe yazım kuralları noktalama tekrar' },
  { id: 't-dilbilgisi', s: 'tur', n: 'Ses, sözcük yapısı, sözcük türleri ve cümlenin ögeleri', f: 3.0, b: 'Türkçe Branş Denemeleri / Soru Taraması', h: 'Ek-kök, fiilimsi ve öge ayırma hızlandırır.', vdk: 40, p: 80, yt: 'TYT Türkçe dil bilgisi genel tekrar' }
];

// Ana Hedefler: Türk-Japon Bilim ve Teknoloji Üniversitesi (TJÜ — Ankara Or-An / Devlet · Ücretsiz · İngilizce + Japonca)
// [2026 sırası, program adı, taban puan, tahmini gereken TYT, tahmini gereken AYT]
const TJU_HEDEFLER = [
  { id: 'tju-ee', sira: 22288, ad: 'TJÜ Elektrik-Elektronik Müh.', dil: 'İngilizce (Devlet)', puan: 496.5, tyt: 88, ayt: 67 },
  { id: 'tju-ceng', sira: 25642, ad: 'TJÜ Bilgisayar Müh.', dil: 'İngilizce (Devlet)', puan: 492.2, tyt: 86, ayt: 65.5 },
  { id: 'tju-mat', sira: 36936, ad: 'TJÜ Malzeme Bilimi ve Müh.', dil: 'İngilizce (Devlet)', puan: 478.9, tyt: 85, ayt: 61 },
  { id: 'tju-cevre', sira: 61731, ad: 'TJÜ Çevre Müh.', dil: 'İngilizce (Devlet)', puan: 452.1, tyt: 78, ayt: 54 }
];

// B Planı: İstanbul ve Ankara Devlet Üniversiteleri Mühendislik Programları (2025-2026 YKS verileri)
// [sıra, üniversite ve bölüm, şehir, dil, son giren TYT neti (yoksa yaklaşık), AYT neti]
const PROGRAM = [
  [20174, 'Türk-Alman Üni. · Makine Müh.', 'İstanbul', 'Almanca', 90.0, 69.5],
  [21993, 'YTÜ · Mekatronik Müh.', 'İstanbul', 'Türkçe', 90.5, 69.0],
  [22288, 'TJÜ · Elektrik-Elektronik Müh. ★', 'Ankara', 'İngilizce', 88.0, 67.0],
  [24412, 'YTÜ · Elektrik Müh.', 'İstanbul', 'Türkçe', 91.0, 69.0],
  [25128, 'Türk-Alman Üni. · Mekatronik Müh.', 'İstanbul', 'Almanca', 87.5, 66.0],
  [25642, 'TJÜ · Bilgisayar Müh. ★', 'Ankara', 'İngilizce', 86.0, 65.5],
  [29301, 'Gazi Üni. · Elektrik-Elektronik Müh.', 'Ankara', '%30 İng.', 85.0, 64.5],
  [29386, 'İTÜ · İnşaat Müh.', 'İstanbul', 'İngilizce', 96.0, 64.5],
  [29948, 'Ankara Üni. · Elektrik-Elektronik Müh.', 'Ankara', 'İngilizce', 83.5, 63.0],
  [30158, 'Marmara Üni. · Elektrik-Elektronik Müh.', 'İstanbul', 'İngilizce', 82.5, 66.5],
  [30452, 'Gazi Üni. · Bilgisayar Müh.', 'Ankara', '%30 İng.', 84.25, 64.25],
  [31639, 'Gazi Üni. · Makine Müh.', 'Ankara', 'İngilizce', 83.5, 63.5],
  [31913, 'Marmara Üni. · Endüstri Müh.', 'İstanbul', 'İngilizce', 82.25, 63.5],
  [33091, 'ODTÜ · İnşaat Müh.', 'Ankara', 'İngilizce', 86.5, 62.0],
  [33390, 'Gazi Üni. · Endüstri Müh.', 'Ankara', 'İngilizce', 83.0, 64.75],
  [34690, 'Ankara Üni. · Bilgisayar Müh.', 'Ankara', 'Türkçe', 86.5, 61.75],
  [36936, 'TJÜ · Malzeme Bilimi ve Müh. ★', 'Ankara', 'İngilizce', 85.0, 61.0],
  [41051, 'İstanbul Üni.-Cerrahpaşa · Bilgisayar Müh.', 'İstanbul', '%30 İng.', 85.5, 60.25],
  [42086, 'Ankara Yıldırım Beyazıt · Elektrik-Elektronik Müh.', 'Ankara', 'İngilizce', 87.25, 59.25],
  [43450, 'Gazi Üni. (Tek. Fak.) · Bilgisayar Müh.', 'Ankara', 'Türkçe', 83.0, 59.0],
  [46156, 'Ankara Üni. · Yazılım Müh.', 'Ankara', 'Türkçe', 86.0, 57.5],
  [46877, 'İstanbul Üni.-Cerrahpaşa · Endüstri Müh.', 'İstanbul', '%30 İng.', 87.5, 56.25],
  [47099, 'İstanbul Üni.-Cerrahpaşa · Elektrik-Elektronik Müh.', 'İstanbul', '%30 İng.', 83.5, 68.5],
  [50537, 'Ankara Yıldırım Beyazıt · Yazılım Müh.', 'Ankara', 'İngilizce', 81.5, 56.5],
  [54297, 'İstanbul Üni.-Cerrahpaşa · Makine Müh.', 'İstanbul', '%30 İng.', 84.5, 55.25],
  [56616, 'İstanbul Medeniyet Üni. · Bilgisayar Müh.', 'İstanbul', 'Türkçe', 78.75, 57.25],
  [56823, 'Marmara Üni. (Tek. Fak.) · Mekatronik Müh.', 'İstanbul', 'Türkçe', 79.5, 56.5],
  [61731, 'TJÜ · Çevre Müh. ★', 'Ankara', 'İngilizce', 78.0, 54.0],
  [67761, 'İstanbul Medeniyet Üni. · Elektrik-Elektronik Müh.', 'İstanbul', 'Türkçe', 66.0, 61.0],
  [88473, 'Hacettepe Üni. · Çevre Müh.', 'Ankara', 'İngilizce', 76.5, 45.75],
  [100206, 'YTÜ · Harita Müh.', 'İstanbul', 'Türkçe', 70.25, 45.75]
];

// Deneme analizinde testlere göre konu seçimi
const EK_KONU = {
  tyt: {
    t: ['Paragraf', 'Sözcükte ve cümlede anlam'],
    s: ['Tarih', 'Coğrafya', 'Felsefe', 'Din kültürü']
  },
  ayt: {
    m: ['Fonksiyon uygulamaları', 'Polinomlar', '2. derece denklemler', 'Parabol', 'Eşitsizlikler', 'Trigonometri', 'Logaritma', 'Diziler', 'Limit ve süreklilik', 'Türev', 'İntegral', 'PKOB', 'AYT Geometri'],
    f: ['Vektör ve bağıl hareket', 'Newton yasaları', 'Atışlar', 'Enerji ve momentum', 'Tork ve denge', 'Elektrik alan ve sığa', 'Manyetizma ve AC', 'Çembersel hareket', 'Basit harmonik ve dalga', 'Modern fizik'],
    k: ['Modern atom', 'Gazlar', 'Sıvı çözeltiler', 'Kimyasal enerji', 'Tepkime hızı', 'Kimyasal denge', 'Asit-baz dengesi', 'Kçç', 'Kimya ve elektrik', 'Organik kimya'],
    b: ['Sinir-endokrin-duyu', 'Destek-hareket', 'Sindirim', 'Dolaşım-bağışıklık', 'Solunum', 'Üriner ve üreme', 'Komünite-popülasyon', 'Genden proteine', 'Fotosentez ve solunum', 'Bitki biyolojisi']
  }
};

if (typeof module !== 'undefined') module.exports = { UNITS, TJU_HEDEFLER, PROGRAM, EK_KONU };
