-- ============================================================================
-- REHBERKUTU - SUPABASE VERİTABANI ŞEMASI, RLS POLİTİKALARI VE ÖRNEK VERİLER
-- Supabase Dashboard -> SQL Editor bölümüne yapıştırıp "Run" butonuna basın.
-- ============================================================================

-- 1) Gerekli uzantı
create extension if not exists "pgcrypto";

-- ============================================================================
-- 2) TABLOLAR
-- ============================================================================

-- 2.1 Kullanıcı Profilleri (Kayıt olurken alınan Ad Soyad ve Ünvan)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  title text not null default 'PDR Öğrencisi',
  created_at timestamptz not null default now()
);

-- 2.2 Etkinlikler Tablosu (activities)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null default 'RehberKutu Editör',
  author_title text not null default 'Okul Psikolojik Danışmanı',
  title text not null,
  grade_level text not null check (grade_level in ('İlkokul', 'Ortaokul', 'Lise')),
  category text not null check (
    category in (
      'Zaman Yönetimi',
      'Akran Zorbalığı',
      'Sınav Kaygısı',
      'İletişim',
      'Isınma Oyunu'
    )
  ),
  duration_minutes integer not null default 40 check (duration_minutes > 0),
  summary text not null,
  objective text not null,
  materials text[] not null default '{}',
  steps jsonb not null default '[]'::jsonb,
  counselor_notes text,
  likes_count integer not null default 0,
  is_seed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2.3 Favoriler Tablosu (favorites)
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid not null references public.activities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, activity_id)
);

-- 2.4 Beğeniler Tablosu (activity_likes - her kullanıcı 1 kez beğenebilir)
create table if not exists public.activity_likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid not null references public.activities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, activity_id)
);

-- 2.5 Kişisel Staj ve Oturum Notları (personal_notes - tamamen hesaba özel)
create table if not exists public.personal_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  tag text not null default 'Oturum Notu',
  content text not null,
  session_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Performans İndeksleri
create index if not exists idx_activities_grade_category on public.activities (grade_level, category);
create index if not exists idx_activities_created_at on public.activities (created_at desc);
create index if not exists idx_favorites_user_id on public.favorites (user_id);
create index if not exists idx_activity_likes_user_id on public.activity_likes (user_id);
create index if not exists idx_personal_notes_user_id on public.personal_notes (user_id, created_at desc);

-- ============================================================================
-- 3) TETİKLEYİCİLER (TRIGGERS)
-- ============================================================================

-- Yeni kullanıcı kayıt olduğunda profiles tablosunu otomatik doldur
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, title)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'title'), ''), 'PDR Öğrencisi')
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    title = excluded.title;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Beğeni eklendiğinde / kaldırıldığında activities.likes_count değerini güvenli şekilde güncelle
create or replace function public.sync_activity_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.activities
    set likes_count = likes_count + 1
    where id = new.activity_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.activities
    set likes_count = greatest(0, likes_count - 1)
    where id = old.activity_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_activity_likes_insert on public.activity_likes;
create trigger trg_activity_likes_insert
  after insert on public.activity_likes
  for each row execute function public.sync_activity_likes_count();

drop trigger if exists trg_activity_likes_delete on public.activity_likes;
create trigger trg_activity_likes_delete
  after delete on public.activity_likes
  for each row execute function public.sync_activity_likes_count();

-- ============================================================================
-- 4) ROW LEVEL SECURITY (RLS) GÜVENLİK POLİTİKALARI
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.activities enable row level security;
alter table public.favorites enable row level security;
alter table public.activity_likes enable row level security;
alter table public.personal_notes enable row level security;

-- PROFILES Politikaları
drop policy if exists "Kullanıcılar kendi profilini görebilir" on public.profiles;
create policy "Kullanıcılar kendi profilini görebilir"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Kullanıcılar kendi profilini oluşturabilir" on public.profiles;
create policy "Kullanıcılar kendi profilini oluşturabilir"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Kullanıcılar kendi profilini güncelleyebilir" on public.profiles;
create policy "Kullanıcılar kendi profilini güncelleyebilir"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ACTIVITIES Politikaları
drop policy if exists "Herkes etkinlikleri görüntüleyebilir" on public.activities;
create policy "Herkes etkinlikleri görüntüleyebilir"
  on public.activities for select
  using (true);

drop policy if exists "Giriş yapan kullanıcılar etkinlik ekleyebilir" on public.activities;
create policy "Giriş yapan kullanıcılar etkinlik ekleyebilir"
  on public.activities for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcılar kendi etkinliğini güncelleyebilir" on public.activities;
create policy "Kullanıcılar kendi etkinliğini güncelleyebilir"
  on public.activities for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcılar kendi etkinliğini silebilir" on public.activities;
create policy "Kullanıcılar kendi etkinliğini silebilir"
  on public.activities for delete
  to authenticated
  using (auth.uid() = user_id);

-- FAVORITES Politikaları
drop policy if exists "Kullanıcılar kendi favorilerini görebilir" on public.favorites;
create policy "Kullanıcılar kendi favorilerini görebilir"
  on public.favorites for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Kullanıcılar favori ekleyebilir" on public.favorites;
create policy "Kullanıcılar favori ekleyebilir"
  on public.favorites for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcılar favori kaldırabilir" on public.favorites;
create policy "Kullanıcılar favori kaldırabilir"
  on public.favorites for delete
  to authenticated
  using (auth.uid() = user_id);

-- ACTIVITY_LIKES Politikaları
drop policy if exists "Kullanıcılar kendi beğenilerini görebilir" on public.activity_likes;
create policy "Kullanıcılar kendi beğenilerini görebilir"
  on public.activity_likes for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Kullanıcılar beğeni ekleyebilir" on public.activity_likes;
create policy "Kullanıcılar beğeni ekleyebilir"
  on public.activity_likes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcılar beğenisini kaldırabilir" on public.activity_likes;
create policy "Kullanıcılar beğenisini kaldırabilir"
  on public.activity_likes for delete
  to authenticated
  using (auth.uid() = user_id);

-- PERSONAL_NOTES Politikaları (Yalnızca hesap sahibi erişebilir)
drop policy if exists "Kullanıcılar sadece kendi notlarını görebilir" on public.personal_notes;
create policy "Kullanıcılar sadece kendi notlarını görebilir"
  on public.personal_notes for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Kullanıcılar kendi hesabına not ekleyebilir" on public.personal_notes;
create policy "Kullanıcılar kendi hesabına not ekleyebilir"
  on public.personal_notes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcılar sadece kendi notunu güncelleyebilir" on public.personal_notes;
create policy "Kullanıcılar sadece kendi notunu güncelleyebilir"
  on public.personal_notes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcılar sadece kendi notunu silebilir" on public.personal_notes;
create policy "Kullanıcılar sadece kendi notunu silebilir"
  on public.personal_notes for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 5) PDR LİTERATÜRÜNE UYGUN 6 ADET ÖRNEK ETKİNLİK (SEED VERİSİ)
-- ============================================================================

insert into public.activities (
  title,
  grade_level,
  category,
  duration_minutes,
  summary,
  objective,
  materials,
  steps,
  counselor_notes,
  author_name,
  author_title,
  likes_count,
  is_seed
)
select * from (
  values
  (
    'Duygu Termometresi ve Güvenli Sınırlarım',
    'İlkokul',
    'Akran Zorbalığı',
    30,
    'İlkokul öğrencilerinin hoşlanmadıkları akran davranışlarını fark etmelerini, "Dur, bundan hoşlanmıyorum" diyerek güvenli sınır koymalarını ve yardım isteme adımlarını öğrenmelerini sağlayan etkileşimli sınıf rehberliği etkinliği.',
    'Öğrenci, akran zorbalığı ile şaka arasındaki farkı ayırt eder; kişisel sınırlarını sözel olarak ifade eder ve güvenilir yetişkinden yardım isteme basamaklarını uygular.',
    array['Büyük boy duygu termometresi posteri', 'Renkli karton şeritler (yeşil, sarı, kırmızı)', 'Örnek senaryo kartları (6 adet)', 'Boya kalemleri'],
    '[
      {
        "title": "Isınma: Yeşil Işık – Kırmızı Işık",
        "description": "Öğrencilerle kısa bir sohbet başlatılır. Bizi mutlu ve güvende hissettiren davranışlara ''Yeşil Işık'', üzen veya rahatsız eden davranışlara ''Kırmızı Işık'' adı verilir. Her öğrenciden bir yeşil ışık davranışı örneği alınır.",
        "duration_minutes": 5,
        "tip": "Somut ve günlük teneffüs örnekleri üzerinden gitmek ilkokul düzeyinde katılımı artırır."
      },
      {
        "title": "Şaka mı, Zorbalık mı? Kart Oyunu",
        "description": "Senaryo kartları tek tek okunur (Örn: ''Bir arkadaşının kalemini saklayıp ağlayana kadar vermemek''). Öğrenciler ellerindeki yeşil/sarı/kırmızı kartları kaldırarak durumun ne kadar rahatsız edici olduğunu termometrede gösterir.",
        "duration_minutes": 10,
        "tip": "''İki taraf da gülüyorsa şaka, biri üzülüyorsa ve tekrarlanıyorsa zorbalık'' ilkesini vurgulayın."
      },
      {
        "title": "3 Adımda Sınır Koyma Provası",
        "description": "Öğrenciler ikili gruplar halinde ''1. Göz teması kur ve sakin kal, 2. Dur, bundan hoşlanmıyorum de, 3. Devam ederse güvendiğin bir yetişkine haber ver'' adımlarını canlandırır.",
        "duration_minutes": 10,
        "tip": "İspiyonlamak ile kendini/arkadaşını korumak için yardım istemek arasındaki farkı netleştirin."
      },
      {
        "title": "Kapanış ve Güvenli Eller Çizimi",
        "description": "Her öğrenci defterine elini çizer ve beş parmağına zorlandığında destek alabileceği beş güvenilir kişiyi (anne, baba, sınıf öğretmeni, okul psikolojik danışmanı vb.) yazar.",
        "duration_minutes": 5,
        "tip": "Etkinlik sonunda sınıfça ''Güvenli Sınıf Sözü'' yüksek sesle tekrarlanabilir."
      }
    ]'::jsonb,
    'Hassas bir yaşantısı olduğunu fark ettiğiniz öğrenci olursa sınıf içinde detaylandırmadan oturum sonrası bireysel görüşmeye davet ediniz.',
    'Uzm. Psk. Dan. Elif Karahan',
    'Okul Psikolojik Danışmanı',
    24,
    true
  ),
  (
    'Zaman Kavanozu: Önce Büyük Taşlar!',
    'Ortaokul',
    'Zaman Yönetimi',
    40,
    'Stephen Covey''in klasik zaman yönetimi metaforunu ortaokul öğrencilerinin günlük yaşamına uyarlayan; önceliklendirme, erteleme farkındalığı ve dengeli haftalık planlama becerisi kazandıran uygulamalı atölye.',
    'Öğrenci, günlük görevlerini önem ve aciliyetine göre sınıflandırır; akademik sorumluluklar ile dinlenme/oyun zamanı arasında sağlıklı denge kurar.',
    array['1 adet şeffaf kavanoz (veya tahta çizimi)', 'Büyük taşlar, küçük çakıllar ve kum', 'Kavanozum Çalışma Kağıdı (öğrenci sayısı kadar)', 'Renkli fosforlu kalemler'],
    '[
      {
        "title": "Kavanoz Deneyi ve Merak Uyandırma",
        "description": "Şeffaf kavanoza önce kum (ekran/sosyal medya), sonra çakıllar (küçük işler) doldurulur ve büyük taşların (ödev, sınav hazırlığı, uyku) sığmadığı gösterilir. Ardından tam tersi sırayla tüm taşların sığdığı deneyimlenir.",
        "duration_minutes": 8,
        "tip": "Fiziksel kavanoz yoksa tahtaya iki kavanoz çizerek öğrencilerin tahmin yürütmesini sağlayabilirsiniz."
      },
      {
        "title": "Kendi Taşlarımı Keşfediyorum",
        "description": "Öğrenciler çalışma kağıdında hafta içi bir günlerini üç sütuna ayırır: Büyük Taşlar (temel sorumluluklar), Çakıllar (günlük rutinler) ve Kum (plansız ekran süresi/zaman tuzakları).",
        "duration_minutes": 10,
        "tip": "Kum tamamen yasaklanmamalı; yalnızca büyük taşlardan sonra kalan boşluğa yerleşmesi gerektiği anlatılmalıdır."
      },
      {
        "title": "Zaman Tuzakları Avı (Grup Paylaşımı)",
        "description": "4-5 kişilik gruplarda öğrenciler ders başına oturmalarını en çok zorlaştıran 2 zaman tuzağını ve bunlara karşı geliştirdikleri 2 pratik çözümü tartışıp paylaşır.",
        "duration_minutes": 12,
        "tip": "''Telefonu başka odada bırakmak'', ''5 dakika kuralı'' gibi uygulanabilir mikro alışkanlıkları tahtaya not alın."
      },
      {
        "title": "Bu Haftanın 1 Büyük Taşı",
        "description": "Her öğrenci çalışma kağıdının altına bu hafta ertelemeyeceği tek bir ''Büyük Taş'' hedefi ve bunu yapacağı net saat aralığını yazarak oturumu kapatır.",
        "duration_minutes": 10,
        "tip": "Bir sonraki rehberlik saatinde hedeflerin gerçekleşme durumunu kısaca yoklamak motivasyonu güçlendirir."
      }
    ]'::jsonb,
    'Mükemmeliyetçi öğrencilerin tüm günlerini sadece dersle doldurmamasına dikkat edin; dinlenme ve hobi de bir büyük taş olarak ele alınabilir.',
    'Psk. Dan. Mert Aydın',
    'Okul Psikolojik Danışmanı',
    31,
    true
  ),
  (
    'Nefes Çapası ve Düşünce Dedektifi',
    'Lise',
    'Sınav Kaygısı',
    40,
    'Bilişsel Davranışçı Yaklaşım (BDT) temelli bu oturumda lise öğrencileri sınav kaygısının bedensel belirtilerini düzenlemek için 4-7-8 / Kutu Nefesi uygular ve felaketleştirici otomatik düşünceleri gerçekçi alternatiflerle yeniden yapılandırır.',
    'Öğrenci, kaygının işlevsel ve işlevsiz düzeyini ayırt eder; sınav anında bedensel regülasyon tekniği uygular ve olumsuz otomatik düşüncelere kanıt temelli alternatif üretir.',
    array['Düşünce Dedektifi Çalışma Formu', 'Tahta ve renkli tahta kalemleri', 'Sakinleştirici nefes yönerge kartı'],
    '[
      {
        "title": "Kaygı Eğrisi: Düşman mı, Sinyal mi?",
        "description": "Yerkes-Dodson ters-U eğrisi tahtaya çizilir. Hiç kaygı olmaması ile aşırı kaygının performansı nasıl etkilediği, orta düzeydeki uyarılmanın ise odaklanmayı desteklediği konuşulur.",
        "duration_minutes": 7,
        "tip": "Kaygıyı tamamen yok edilmesi gereken bir düşman değil, yönetilebilir bir alarm sistemi olarak çerçeveleyin."
      },
      {
        "title": "Bedensel Regülasyon: 4-4-4-4 Kutu Nefesi",
        "description": "Sınıfça dik ve rahat bir oturuş alınır. 4 saniye burundan nefes al, 4 saniye tut, 4 saniye ağızdan yavaşça ver, 4 saniye bekle döngüsü 4 tur boyunca rehber eşliğinde uygulanır.",
        "duration_minutes": 8,
        "tip": "Moderatör modundaki geri sayım sayacını kullanabilir, uygulama sonrası kalp atışı ve omuz gerginliğindeki değişimi sorabilirsiniz."
      },
      {
        "title": "Düşünce Dedektifi Atölyesi",
        "description": "Öğrenciler ''Sınavda kesin bildiklerimi unutacağım'' veya ''Başaramazsam her şey biter'' gibi felaketleştirme düşüncelerini inceleyip 3 soruyu yanıtlar: Kanıtım ne? En yakın arkadaşıma ne derdim? Gerçekçi düşünce ne olabilir?",
        "duration_minutes": 17,
        "tip": "Gönüllü öğrencilerin ürettiği gerçekçi alternatif cümleleri tahtada paylaşmak akran normalleşmesi sağlar."
      },
      {
        "title": "Sınav Anı Acil Durum Kartı",
        "description": "Her öğrenci küçük bir karta sınav anında kendine söyleyeceği 1 güçlü hatırlatıcı cümle ve uygulayacağı 1 nefes tekniğini yazar.",
        "duration_minutes": 8,
        "tip": "Yoğun panik veya uyku/iştah bozulması bildiren öğrenciler için bireysel danışma planlayınız."
      }
    ]'::jsonb,
    'Özellikle 11. ve 12. sınıf (YKS) dönemlerinde deneme sınavlarından hemen önceki haftalarda uygulandığında etkililiği belirgin biçimde artar.',
    'Uzm. Psk. Dan. Zeynep Demirtaş',
    'Okul Psikolojik Danışmanı',
    42,
    true
  ),
  (
    'Ben Dili Atölyesi: Empati Köprüsü',
    'Ortaokul',
    'İletişim',
    35,
    'Thomas Gordon''un Etkili İletişim yaklaşımına dayanan; suçlayıcı "Sen Dili" yerine duygu ve ihtiyaç odaklı "Ben Dili" kullanımını rol oynama (role-play) tekniğiyle pekiştiren sınıf etkinliği.',
    'Öğrenci, çatışma anlarında savunmayı tetikleyen Sen Dili ifadelerini fark eder ve "Durum + Duygu + İhtiyaç/İstek" formülüyle Ben Dili cümleleri kurar.',
    array['Sen Dili -> Ben Dili Dönüşüm Kartları', 'Ben Dili Formül Afişi', 'Kalem ve çalışma kağıtları'],
    '[
      {
        "title": "İki Farklı Tepki Canlandırması",
        "description": "İki gönüllü öğrenciye kısa bir çatışma senaryosu verilir (Örn: Sözünü kesen arkadaş). İlk turda suçlayıcı Sen Dili, ikinci turda Ben Dili ile aynı sahne oynanır. Sınıfın her iki tepkide ne hissettiği sorulur.",
        "duration_minutes": 8,
        "tip": "Canlandırma sonrası ''İlk cümlede ne yapmak istediniz? Savunmaya mı geçtiniz?'' sorusu farkındalık yaratır."
      },
      {
        "title": "3 Parçalı Ben Dili Formülü",
        "description": "Tahtaya formül yazılır: ''[Davranış] olduğunda, ben [duygu] hissediyorum, çünkü [etki]. Bu yüzden [istek] rica ediyorum.'' Örnek bir cümle sınıfça birlikte dönüştürülür.",
        "duration_minutes": 7,
        "tip": "''Bence sen çok kabasın'' gibi gizli Sen Dili tuzaklarına dikkat çekin."
      },
      {
        "title": "İletişim Tamir İstasyonu",
        "description": "Öğrenciler 3-4 kişilik gruplara ayrılır. Her gruba 3 adet Sen Dili kartı verilir (Örn: ''Hiç beni dinlemiyorsun!'', ''Her zaman geç kalıyorsun!''). Gruplar bu cümleleri Ben Diline dönüştürür.",
        "duration_minutes": 13,
        "tip": "Gruplar arasında dolaşarak duygu kelimelerini çeşitlendirmelerine (hayal kırıklığı, endişe, değer görmeme vb.) yardımcı olun."
      },
      {
        "title": "Empati Köprüsü Paylaşımı",
        "description": "Her grup en beğendiği dönüşümü sınıfla paylaşır. Oturum ''İyi iletişim haklı çıkmak değil, anlaşılmak ve anlamaktır'' özetiyle sonlandırılır.",
        "duration_minutes": 7,
        "tip": "Sınıf panosuna ''Duygu Sözlüğü'' asmak öğrencilerin sonraki günlerde de Ben Dilini kullanmasını destekler."
      }
    ]'::jsonb,
    'Sınıf içi gruplaşma veya akran çatışmalarının arttığı dönemlerde önleyici rehberlik çalışması olarak idealdir.',
    'Selin Yılmaz',
    'PDR Öğrencisi',
    19,
    true
  ),
  (
    'Görünmez İp Ağı: Tanışma ve Grup Uyumu',
    'İlkokul',
    'Isınma Oyunu',
    20,
    'Dönem başlarında, yeni gelen öğrencilerin uyum sürecinde veya grup rehberliği oturumlarının başında güven ve aidiyet duygusu oluşturan eğlenceli bir çember oyunu.',
    'Öğrenci, arkadaşlarıyla ortak yönlerini keşfeder; grup içinde söz alma, dinleme ve iş birliği becerilerini geliştirir.',
    array['1 adet kalın renkli yün yumağı', 'Çember oluşturmaya uygun açık sınıf alanı'],
    '[
      {
        "title": "Çember Kurulumu ve Kurallar",
        "description": "Öğrenciler ayakta veya sandalyelerle geniş bir çember oluşturur. Yün yumağı yalnızca elinde olan kişinin konuşacağı, diğerlerinin dikkatle dinleyeceği açıklanır.",
        "duration_minutes": 3,
        "tip": "Yumağın ucunun sıkıca tutulması gerektiğini baştan göstermek ağın dağılmasını önler."
      },
      {
        "title": "Örümcek Ağı Örüyoruz",
        "description": "Danışman yumağın ucunu tutup adını ve en sevdiği bir şeyi söyleyerek yumağı karşıdaki bir öğrenciye yuvarlar/atar. Yumağı tutan öğrenci ipi bırakmadan kendini tanıtıp başka bir arkadaşına gönderir.",
        "duration_minutes": 10,
        "tip": "Henüz ip gelmemiş öğrencilerin seçilmesini teşvik ederek herkesin ağa dahil olmasını sağlayın."
      },
      {
        "title": "Birlikte Dalgalandırma ve Metafor",
        "description": "Tüm sınıf birbirine bağlandığında ağ birlikte hafifçe yukarı-aşağı sallanır. Bir öğrenciden ipi bırakması istenip ağın nasıl gevşediği gözlemlenir; herkesin sınıf için önemli olduğu konuşulur.",
        "duration_minutes": 4,
        "tip": "''Bir kişi bile kopsa ağımız zayıflıyor, hep birlikte olunca güçlüyüz'' mesajı çok etkilidir."
      },
      {
        "title": "Geri Sarma ve Alkış",
        "description": "Yumak sondan başa doğru arkadaşların isimleri tekrar edilerek geri sarılır ve grup alkışıyla ısınma tamamlanır.",
        "duration_minutes": 3,
        "tip": "Geri sararken bir önceki arkadaşın sevdiği şeyi hatırlamak dikkat ve dinleme becerisini pekiştirir."
      }
    ]'::jsonb,
    'Sadece ilkokulda değil, sorular derinleştirilerek ortaokul ve lise grup psikolojik danışması ilk oturumlarında da başarıyla uygulanabilir.',
    'Caner Özkan',
    'PDR Öğrencisi',
    28,
    true
  ),
  (
    'Pomodoro ve Dijital Detoks Planım',
    'Lise',
    'Zaman Yönetimi',
    40,
    'Lise öğrencilerinin akıllı telefon bildirimleri ve sosyal medya kaynaklı dikkat dağınıklığıyla başa çıkabilmeleri için Pomodoro tekniği ile kişiselleştirilmiş dijital denge planı hazırladıkları modern rehberlik oturumu.',
    'Öğrenci, dikkat bölünmesinin öğrenme süresine etkisini kavrar; 25+5 Pomodoro döngüsünü ve bildirim yönetimi stratejilerini kendi çalışma rutinine uyarlar.',
    array['Haftalık Dijital Denge & Pomodoro Planlayıcı Kağıdı', 'Tahta ve kalem', 'Sınıf zamanlayıcısı (RehberKutu Moderatör Sayacı)'],
    '[
      {
        "title": "Dikkat Bölünmesi Mini Testi",
        "description": "Öğrencilerden 1''den 10''a kadar sayarken aynı anda alfabenin ilk 10 harfini sırayla (1-A, 2-B...) söylemeleri, ardından ayrı ayrı söylemeleri istenir. Çoklu görevin (multitasking) hızı nasıl düşürdüğü tartışılır.",
        "duration_minutes": 7,
        "tip": "Araştırmalara göre bir bildirim sonrası derin odağa geri dönmenin ortalama 15-20 dakika sürdüğünü paylaşın."
      },
      {
        "title": "Ekran Süresi Farkındalığı",
        "description": "Öğrenciler (isteyenler paylaşarak) son bir haftadaki ortalama günlük ekran sürelerini ve en çok zaman harcadıkları 2 uygulamayı kağıtlarına not eder.",
        "duration_minutes": 8,
        "tip": "Yargılayıcı bir dil kullanmadan, tamamen öz-farkındalık ve bilimsel gözlem yaklaşımıyla ilerleyin."
      },
      {
        "title": "Pomodoro ve Bildirim Kalkanı Tasarımı",
        "description": "25 dakika odak + 5 dakika mola döngüsü anlatılır. Öğrenciler çalışma kağıdında ''Odak Başlamadan Önce Yapacağım 3 Şey'' (Uçak modu, telefonu görüş alanından çıkarma, masa düzeni) ve ''5 Dakikalık Sağlıklı Mola Listesi'' oluşturur.",
        "duration_minutes": 15,
        "tip": "5 dakikalık molada telefona bakmanın beyni dinlendirmediğini; su içme, esneme veya pencereden uzağa bakmanın daha etkili olduğunu vurgulayın."
      },
      {
        "title": "7 Günlük Mikro Meydan Okuma",
        "description": "Her öğrenci önümüzdeki 7 gün boyunca günde en az 2 kesintisiz Pomodoro seansı yapacağına dair kendine küçük bir taahhüt yazar ve takip kutucuklarını işaretler.",
        "duration_minutes": 10,
        "tip": "Öğrencilere başarıyı saat bazlı değil, tamamladıkları odak bloklarıyla takip etmelerini önerin."
      }
    ]'::jsonb,
    'Verimli ders çalışma becerileri modülü kapsamında Ekim-Kasım aylarında uygulandığında öğrencilerin dönem boyu alışkanlık geliştirmesine katkı sağlar.',
    'Psk. Dan. Deniz Aksoy',
    'Okul Psikolojik Danışmanı',
    35,
    true
  )
) as seed_data(
  title,
  grade_level,
  category,
  duration_minutes,
  summary,
  objective,
  materials,
  steps,
  counselor_notes,
  author_name,
  author_title,
  likes_count,
  is_seed
)
where not exists (
  select 1 from public.activities where is_seed = true
);
