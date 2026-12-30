# RehberKutu — PDR Dijital Asistanı

Okul psikolojik danışmanları ve PDR öğrencileri için geliştirilmiş; **React (Vite)**, **Tailwind CSS**, **Lucide-React** ve **Supabase (Auth + PostgreSQL + RLS)** tabanlı modern, etkileşimli dijital rehberlik asistanı platformudur.

## Temel Özellikler

- **Kullanıcı Girişi (Supabase Auth):** E-posta ve şifre ile kayıt olma, giriş ve çıkış. Kayıt esnasında **Ad Soyad** ve **Ünvan** (PDR Öğrencisi, Okul Psikolojik Danışmanı vb.) alınır ve veritabanı tetikleyicisiyle `profiles` tablosuna kaydedilir.
- **Etkinlik Bankası:** Kademe (İlkokul, Ortaokul, Lise), Kategori (Zaman Yönetimi, Akran Zorbalığı, Sınav Kaygısı, İletişim, Isınma Oyunu) ve anlık arama çubuğu ile filtreleme; 6 adet PDR literatürüne uygun örnek etkinlik; "Yeni Etkinlik Ekle" modalı; favorileme ve beğenme.
- **Canlı "Oturumu Başlat" (Moderatör Modu):** Her etkinlikte adım adım ilerleme (Önceki/Sonraki adım ve klavye ok tuşları), danışman ipuçları, yerleşik **Geri Sayım Sayacı** (Başlat / Duraklat / Sıfırla + hızlı süre presetleri + sesli bitiş uyarısı) ve oturum sonu hızlı not kaydetme.
- **Pano & Broşür Köşesi:** Farklı rehberlik temaları için hazır pano başlıkları, sloganlar, maddeli içerikler, poster önizleme ve tek tıkla **"Metni Kopyala"** özelliği.
- **Çantam (Profil Sayfası):** Favori etkinlikler, kullanıcının kendi eklediği etkinlikler ve yalnızca hesap sahibinin erişebildiği (Supabase RLS korumalı) **Staj / Oturum Notları**.

## Kurulum Adımları

### 1. Supabase Veritabanını Hazırlama
1. [Supabase](https://supabase.com/) üzerinde yeni bir proje oluşturun.
2. Sol menüden **SQL Editor** ekranını açın ve `supabase/schema.sql` dosyasındaki tüm SQL kodunu yapıştırıp **Run** butonuna basın.
3. *(Opsiyonel - hızlı test için)* **Authentication -> Providers -> Email** bölümünden "Confirm email" seçeneğini kapatırsanız kayıt olan kullanıcılar e-posta onayı beklemeden anında giriş yapabilir.

### 2. `.env` Ortam Değişkenlerini Tanımlama
Proje kök dizinindeki `.env.example` dosyasını `.env` adıyla kopyalayıp kendi Supabase bilgilerinizi girin:

```env
VITE_SUPABASE_URL=https://PROJE-ID.supabase.co
VITE_SUPABASE_ANON_KEY=SUPABASE-ANON-PUBLIC-KEY
```

### 3. Yerelde Çalıştırma
```bash
npm install
npm run dev
```

### 4. Netlify ile Yayınlama
1. Projeyi GitHub deposuna yükleyin veya `npm run build` sonrası oluşan `dist/` klasörünü Netlify'a sürükleyip bırakın.
2. GitHub üzerinden bağlarsanız:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Netlify Dashboard -> **Site configuration -> Environment variables** kısmına `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` değişkenlerini ekleyin.
4. `netlify.toml` ve `public/_redirects` dosyaları sayesinde tüm SPA rotaları (`/pano`, `/cantam`, `/etkinlik/:id`, `/giris`) sayfa yenilendiğinde 404 hatası vermeden çalışır.
