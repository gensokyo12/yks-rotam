# YKS Rotam · 合格への道 (v2)

Sayısal YKS & TJÜ Mühendislik hazırlık PWA uygulaması:
- **Sensei (Gemini Rehber Köprüsü & `GeminiRehber.md`):** Fotoğraflı soru analizi (önce nerede takıldığını soran Sokratik rehber), otomatik güncellenen `GeminiRehber.md` hata hafızası, formül/konu özeti kartları, 1-4-10-25 gün fotoğraflı aralıklı tekrar ve tek tuşla `sorular/*.jpg` + `.md` klasör/ZIP paketi kaydı.
- **Akıllı Ders & Hafta Sonu Alarm Merkezi:** Ders ve kütüphane saatlerine göre otomatik kurulan, güne özel açılıp kapanabilen sesli/titreşimli alarmlar + telefon kilitliyken çalması için `.ics` sistem hatırlatıcısı.
- **Gizlilik:** Tüm veriler, fotoğraflar ve isteğe bağlı Gemini API anahtarı **yalnızca cihazın kendi hafızasında** (`localStorage` + `IndexedDB`) tutulur.
