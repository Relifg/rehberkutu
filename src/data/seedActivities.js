export const GRADE_LEVELS = ['İlkokul', 'Ortaokul', 'Lise'];

export const CATEGORIES = [
  'Zaman Yönetimi',
  'Akran Zorbalığı',
  'Sınav Kaygısı',
  'İletişim',
  'Isınma Oyunu',
];

export const USER_TITLES = [
  'PDR Öğrencisi',
  'Okul Psikolojik Danışmanı',
  'Uzman Psikolojik Danışman',
  'RAM Uzmanı',
  'Akademisyen / Süpervizör',
];

export const NOTE_TAGS = [
  'Staj Gözlemi',
  'Oturum Notu',
  'Sınıf Rehberliği',
  'Bireysel Görüşme',
  'Veli Görüşmesi',
  'Süpervizyon',
];

export const SEED_ACTIVITIES = [
  {
    id: 'seed-1',
    user_id: null,
    title: 'Duygu Termometresi ve Güvenli Sınırlarım',
    grade_level: 'İlkokul',
    category: 'Akran Zorbalığı',
    duration_minutes: 30,
    summary:
      'İlkokul öğrencilerinin hoşlanmadıkları akran davranışlarını fark etmelerini, "Dur, bundan hoşlanmıyorum" diyerek güvenli sınır koymalarını ve yardım isteme adımlarını öğrenmelerini sağlayan etkileşimli sınıf rehberliği etkinliği.',
    objective:
      'Öğrenci, akran zorbalığı ile şaka arasındaki farkı ayırt eder; kişisel sınırlarını sözel olarak ifade eder ve güvenilir yetişkinden yardım isteme basamaklarını uygular.',
    materials: [
      'Büyük boy duygu termometresi posteri',
      'Renkli karton şeritler (yeşil, sarı, kırmızı)',
      'Örnek senaryo kartları (6 adet)',
      'Boya kalemleri',
    ],
    steps: [
      {
        title: 'Isınma: Yeşil Işık – Kırmızı Işık',
        description:
          'Öğrencilerle kısa bir sohbet başlatılır. Bizi mutlu ve güvende hissettiren davranışlara "Yeşil Işık", üzen veya rahatsız eden davranışlara "Kırmızı Işık" adı verilir. Her öğrenciden bir yeşil ışık davranışı örneği alınır.',
        duration_minutes: 5,
        tip: 'Somut ve günlük teneffüs örnekleri üzerinden gitmek ilkokul düzeyinde katılımı artırır.',
      },
      {
        title: 'Şaka mı, Zorbalık mı? Kart Oyunu',
        description:
          'Senaryo kartları tek tek okunur (Örn: "Bir arkadaşının kalemini saklayıp ağlayana kadar vermemek"). Öğrenciler ellerindeki yeşil/sarı/kırmızı kartları kaldırarak durumun ne kadar rahatsız edici olduğunu termometrede gösterir.',
        duration_minutes: 10,
        tip: '"İki taraf da gülüyorsa şaka, biri üzülüyorsa ve tekrarlanıyorsa zorbalık" ilkesini vurgulayın.',
      },
      {
        title: '3 Adımda Sınır Koyma Provası',
        description:
          'Öğrenciler ikili gruplar halinde "1. Göz teması kur ve sakin kal, 2. Dur, bundan hoşlanmıyorum de, 3. Devam ederse güvendiğin bir yetişkine haber ver" adımlarını canlandırır.',
        duration_minutes: 10,
        tip: 'İspiyonlamak ile kendini/arkadaşını korumak için yardım istemek arasındaki farkı netleştirin.',
      },
      {
        title: 'Kapanış ve Güvenli Eller Çizimi',
        description:
          'Her öğrenci defterine elini çizer ve beş parmağına zorlandığında destek alabileceği beş güvenilir kişiyi (anne, baba, sınıf öğretmeni, okul psikolojik danışmanı vb.) yazar.',
        duration_minutes: 5,
        tip: 'Etkinlik sonunda sınıfça "Güvenli Sınıf Sözü" yüksek sesle tekrarlanabilir.',
      },
    ],
    counselor_notes:
      'Hassas bir yaşantısı olduğunu fark ettiğiniz öğrenci olursa sınıf içinde detaylandırmadan oturum sonrası bireysel görüşmeye davet ediniz.',
    author_name: 'Uzm. Psk. Dan. Elif Karahan',
    author_title: 'Okul Psikolojik Danışmanı',
    likes_count: 24,
    is_seed: true,
    created_at: '2026-12-01T09:00:00Z',
  },
  {
    id: 'seed-2',
    user_id: null,
    title: 'Zaman Kavanozu: Önce Büyük Taşlar!',
    grade_level: 'Ortaokul',
    category: 'Zaman Yönetimi',
    duration_minutes: 40,
    summary:
      "Stephen Covey'in klasik zaman yönetimi metaforunu ortaokul öğrencilerinin günlük yaşamına uyarlayan; önceliklendirme, erteleme farkındalığı ve dengeli haftalık planlama becerisi kazandıran uygulamalı atölye.",
    objective:
      'Öğrenci, günlük görevlerini önem ve aciliyetine göre sınıflandırır; akademik sorumluluklar ile dinlenme/oyun zamanı arasında sağlıklı denge kurar.',
    materials: [
      '1 adet şeffaf kavanoz (veya tahta çizimi)',
      'Büyük taşlar, küçük çakıllar ve kum',
      'Kavanozum Çalışma Kağıdı (öğrenci sayısı kadar)',
      'Renkli fosforlu kalemler',
    ],
    steps: [
      {
        title: 'Kavanoz Deneyi ve Merak Uyandırma',
        description:
          'Şeffaf kavanoza önce kum (ekran/sosyal medya), sonra çakıllar (küçük işler) doldurulur ve büyük taşların (ödev, sınav hazırlığı, uyku) sığmadığı gösterilir. Ardından tam tersi sırayla tüm taşların sığdığı deneyimlenir.',
        duration_minutes: 8,
        tip: 'Fiziksel kavanoz yoksa tahtaya iki kavanoz çizerek öğrencilerin tahmin yürütmesini sağlayabilirsiniz.',
      },
      {
        title: 'Kendi Taşlarımı Keşfediyorum',
        description:
          'Öğrenciler çalışma kağıdında hafta içi bir günlerini üç sütuna ayırır: Büyük Taşlar (temel sorumluluklar), Çakıllar (günlük rutinler) ve Kum (plansız ekran süresi/zaman tuzakları).',
        duration_minutes: 10,
        tip: 'Kum tamamen yasaklanmamalı; yalnızca büyük taşlardan sonra kalan boşluğa yerleşmesi gerektiği anlatılmalıdır.',
      },
      {
        title: 'Zaman Tuzakları Avı (Grup Paylaşımı)',
        description:
          '4-5 kişilik gruplarda öğrenciler ders başına oturmalarını en çok zorlaştıran 2 zaman tuzağını ve bunlara karşı geliştirdikleri 2 pratik çözümü tartışıp paylaşır.',
        duration_minutes: 12,
        tip: '"Telefonu başka odada bırakmak", "5 dakika kuralı" gibi uygulanabilir mikro alışkanlıkları tahtaya not alın.',
      },
      {
        title: 'Bu Haftanın 1 Büyük Taşı',
        description:
          'Her öğrenci çalışma kağıdının altına bu hafta ertelemeyeceği tek bir "Büyük Taş" hedefi ve bunu yapacağı net saat aralığını yazarak oturumu kapatır.',
        duration_minutes: 10,
        tip: 'Bir sonraki rehberlik saatinde hedeflerin gerçekleşme durumunu kısaca yoklamak motivasyonu güçlendirir.',
      },
    ],
    counselor_notes:
      'Mükemmeliyetçi öğrencilerin tüm günlerini sadece dersle doldurmamasına dikkat edin; dinlenme ve hobi de bir büyük taş olarak ele alınabilir.',
    author_name: 'Psk. Dan. Mert Aydın',
    author_title: 'Okul Psikolojik Danışmanı',
    likes_count: 31,
    is_seed: true,
    created_at: '2026-12-03T10:30:00Z',
  },
  {
    id: 'seed-3',
    user_id: null,
    title: 'Nefes Çapası ve Düşünce Dedektifi',
    grade_level: 'Lise',
    category: 'Sınav Kaygısı',
    duration_minutes: 40,
    summary:
      'Bilişsel Davranışçı Yaklaşım (BDT) temelli bu oturumda lise öğrencileri sınav kaygısının bedensel belirtilerini düzenlemek için 4-4-4-4 Kutu Nefesi uygular ve felaketleştirici otomatik düşünceleri gerçekçi alternatiflerle yeniden yapılandırır.',
    objective:
      'Öğrenci, kaygının işlevsel ve işlevsiz düzeyini ayırt eder; sınav anında bedensel regülasyon tekniği uygular ve olumsuz otomatik düşüncelere kanıt temelli alternatif üretir.',
    materials: [
      'Düşünce Dedektifi Çalışma Formu',
      'Tahta ve renkli tahta kalemleri',
      'Sakinleştirici nefes yönerge kartı',
    ],
    steps: [
      {
        title: 'Kaygı Eğrisi: Düşman mı, Sinyal mi?',
        description:
          'Yerkes-Dodson ters-U eğrisi tahtaya çizilir. Hiç kaygı olmaması ile aşırı kaygının performansı nasıl etkilediği, orta düzeydeki uyarılmanın ise odaklanmayı desteklediği konuşulur.',
        duration_minutes: 7,
        tip: 'Kaygıyı tamamen yok edilmesi gereken bir düşman değil, yönetilebilir bir alarm sistemi olarak çerçeveleyin.',
      },
      {
        title: 'Bedensel Regülasyon: 4-4-4-4 Kutu Nefesi',
        description:
          'Sınıfça dik ve rahat bir oturuş alınır. 4 saniye burundan nefes al, 4 saniye tut, 4 saniye ağızdan yavaşça ver, 4 saniye bekle döngüsü 4 tur boyunca rehber eşliğinde uygulanır.',
        duration_minutes: 8,
        tip: 'Moderatör modundaki geri sayım sayacını kullanabilir, uygulama sonrası kalp atışı ve omuz gerginliğindeki değişimi sorabilirsiniz.',
      },
      {
        title: 'Düşünce Dedektifi Atölyesi',
        description:
          'Öğrenciler "Sınavda kesin bildiklerimi unutacağım" veya "Başaramazsam her şey biter" gibi felaketleştirme düşüncelerini inceleyip 3 soruyu yanıtlar: Kanıtım ne? En yakın arkadaşıma ne derdim? Gerçekçi düşünce ne olabilir?',
        duration_minutes: 17,
        tip: 'Gönüllü öğrencilerin ürettiği gerçekçi alternatif cümleleri tahtada paylaşmak akran normalleşmesi sağlar.',
      },
      {
        title: 'Sınav Anı Acil Durum Kartı',
        description:
          'Her öğrenci küçük bir karta sınav anında kendine söyleyeceği 1 güçlü hatırlatıcı cümle ve uygulayacağı 1 nefes tekniğini yazar.',
        duration_minutes: 8,
        tip: 'Yoğun panik veya uyku/iştah bozulması bildiren öğrenciler için bireysel danışma planlayınız.',
      },
    ],
    counselor_notes:
      'Özellikle 11. ve 12. sınıf (YKS) dönemlerinde deneme sınavlarından hemen önceki haftalarda uygulandığında etkililiği belirgin biçimde artar.',
    author_name: 'Uzm. Psk. Dan. Zeynep Demirtaş',
    author_title: 'Okul Psikolojik Danışmanı',
    likes_count: 42,
    is_seed: true,
    created_at: '2026-12-05T11:15:00Z',
  },
  {
    id: 'seed-4',
    user_id: null,
    title: 'Ben Dili Atölyesi: Empati Köprüsü',
    grade_level: 'Ortaokul',
    category: 'İletişim',
    duration_minutes: 35,
    summary:
      'Thomas Gordon’un Etkili İletişim yaklaşımına dayanan; suçlayıcı "Sen Dili" yerine duygu ve ihtiyaç odaklı "Ben Dili" kullanımını rol oynama (role-play) tekniğiyle pekiştiren sınıf etkinliği.',
    objective:
      'Öğrenci, çatışma anlarında savunmayı tetikleyen Sen Dili ifadelerini fark eder ve "Durum + Duygu + İhtiyaç/İstek" formülüyle Ben Dili cümleleri kurar.',
    materials: [
      'Sen Dili -> Ben Dili Dönüşüm Kartları',
      'Ben Dili Formül Afişi',
      'Kalem ve çalışma kağıtları',
    ],
    steps: [
      {
        title: 'İki Farklı Tepki Canlandırması',
        description:
          'İki gönüllü öğrenciye kısa bir çatışma senaryosu verilir (Örn: Sözünü kesen arkadaş). İlk turda suçlayıcı Sen Dili, ikinci turda Ben Dili ile aynı sahne oynanır. Sınıfın her iki tepkide ne hissettiği sorulur.',
        duration_minutes: 8,
        tip: 'Canlandırma sonrası "İlk cümlede ne yapmak istediniz? Savunmaya mı geçtiniz?" sorusu farkındalık yaratır.',
      },
      {
        title: '3 Parçalı Ben Dili Formülü',
        description:
          'Tahtaya formül yazılır: "[Davranış] olduğunda, ben [duygu] hissediyorum, çünkü [etki]. Bu yüzden [istek] rica ediyorum." Örnek bir cümle sınıfça birlikte dönüştürülür.',
        duration_minutes: 7,
        tip: '"Bence sen çok kabasın" gibi gizli Sen Dili tuzaklarına dikkat çekin.',
      },
      {
        title: 'İletişim Tamir İstasyonu',
        description:
          'Öğrenciler 3-4 kişilik gruplara ayrılır. Her gruba 3 adet Sen Dili kartı verilir (Örn: "Hiç beni dinlemiyorsun!", "Her zaman geç kalıyorsun!"). Gruplar bu cümleleri Ben Diline dönüştürür.',
        duration_minutes: 13,
        tip: 'Gruplar arasında dolaşarak duygu kelimelerini çeşitlendirmelerine (hayal kırıklığı, endişe, değer görmeme vb.) yardımcı olun.',
      },
      {
        title: 'Empati Köprüsü Paylaşımı',
        description:
          'Her grup en beğendiği dönüşümü sınıfla paylaşır. Oturum "İyi iletişim haklı çıkmak değil, anlaşılmak ve anlamaktır" özetiyle sonlandırılır.',
        duration_minutes: 7,
        tip: 'Sınıf panosuna "Duygu Sözlüğü" asmak öğrencilerin sonraki günlerde de Ben Dilini kullanmasını destekler.',
      },
    ],
    counselor_notes:
      'Sınıf içi gruplaşma veya akran çatışmalarının arttığı dönemlerde önleyici rehberlik çalışması olarak idealdir.',
    author_name: 'Selin Yılmaz',
    author_title: 'PDR Öğrencisi',
    likes_count: 19,
    is_seed: true,
    created_at: '2026-12-08T14:20:00Z',
  },
  {
    id: 'seed-5',
    user_id: null,
    title: 'Görünmez İp Ağı: Tanışma ve Grup Uyumu',
    grade_level: 'İlkokul',
    category: 'Isınma Oyunu',
    duration_minutes: 20,
    summary:
      'Dönem başlarında, yeni gelen öğrencilerin uyum sürecinde veya grup rehberliği oturumlarının başında güven ve aidiyet duygusu oluşturan eğlenceli bir çember oyunu.',
    objective:
      'Öğrenci, arkadaşlarıyla ortak yönlerini keşfeder; grup içinde söz alma, dinleme ve iş birliği becerilerini geliştirir.',
    materials: [
      '1 adet kalın renkli yün yumağı',
      'Çember oluşturmaya uygun açık sınıf alanı',
    ],
    steps: [
      {
        title: 'Çember Kurulumu ve Kurallar',
        description:
          'Öğrenciler ayakta veya sandalyelerle geniş bir çember oluşturur. Yün yumağı yalnızca elinde olan kişinin konuşacağı, diğerlerinin dikkatle dinleyeceği açıklanır.',
        duration_minutes: 3,
        tip: 'Yumağın ucunun sıkıca tutulması gerektiğini baştan göstermek ağın dağılmasını önler.',
      },
      {
        title: 'Örümcek Ağı Örüyoruz',
        description:
          'Danışman yumağın ucunu tutup adını ve en sevdiği bir şeyi söyleyerek yumağı karşıdaki bir öğrenciye yuvarlar/atar. Yumağı tutan öğrenci ipi bırakmadan kendini tanıtıp başka bir arkadaşına gönderir.',
        duration_minutes: 10,
        tip: 'Henüz ip gelmemiş öğrencilerin seçilmesini teşvik ederek herkesin ağa dahil olmasını sağlayın.',
      },
      {
        title: 'Birlikte Dalgalandırma ve Metafor',
        description:
          'Tüm sınıf birbirine bağlandığında ağ birlikte hafifçe yukarı-aşağı sallanır. Bir öğrenciden ipi bırakması istenip ağın nasıl gevşediği gözlemlenir; herkesin sınıf için önemli olduğu konuşulur.',
        duration_minutes: 4,
        tip: '"Bir kişi bile kopsa ağımız zayıflıyor, hep birlikte olunca güçlüyüz" mesajı çok etkilidir.',
      },
      {
        title: 'Geri Sarma ve Alkış',
        description:
          'Yumak sondan başa doğru arkadaşların isimleri tekrar edilerek geri sarılır ve grup alkışıyla ısınma tamamlanır.',
        duration_minutes: 3,
        tip: 'Geri sararken bir önceki arkadaşın sevdiği şeyi hatırlamak dikkat ve dinleme becerisini pekiştirir.',
      },
    ],
    counselor_notes:
      'Sadece ilkokulda değil, sorular derinleştirilerek ortaokul ve lise grup psikolojik danışması ilk oturumlarında da başarıyla uygulanabilir.',
    author_name: 'Caner Özkan',
    author_title: 'PDR Öğrencisi',
    likes_count: 28,
    is_seed: true,
    created_at: '2026-12-10T08:45:00Z',
  },
  {
    id: 'seed-6',
    user_id: null,
    title: 'Pomodoro ve Dijital Detoks Planım',
    grade_level: 'Lise',
    category: 'Zaman Yönetimi',
    duration_minutes: 40,
    summary:
      'Lise öğrencilerinin akıllı telefon bildirimleri ve sosyal medya kaynaklı dikkat dağınıklığıyla başa çıkabilmeleri için Pomodoro tekniği ile kişiselleştirilmiş dijital denge planı hazırladıkları modern rehberlik oturumu.',
    objective:
      'Öğrenci, dikkat bölünmesinin öğrenme süresine etkisini kavrar; 25+5 Pomodoro döngüsünü ve bildirim yönetimi stratejilerini kendi çalışma rutinine uyarlar.',
    materials: [
      'Haftalık Dijital Denge & Pomodoro Planlayıcı Kağıdı',
      'Tahta ve kalem',
      'Sınıf zamanlayıcısı (RehberKutu Moderatör Sayacı)',
    ],
    steps: [
      {
        title: 'Dikkat Bölünmesi Mini Testi',
        description:
          'Öğrencilerden 1’den 10’a kadar sayarken aynı anda alfabenin ilk 10 harfini sırayla (1-A, 2-B...) söylemeleri, ardından ayrı ayrı söylemeleri istenir. Çoklu görevin (multitasking) hızı nasıl düşürdüğü tartışılır.',
        duration_minutes: 7,
        tip: 'Araştırmalara göre bir bildirim sonrası derin odağa geri dönmenin ortalama 15-20 dakika sürdüğünü paylaşın.',
      },
      {
        title: 'Ekran Süresi Farkındalığı',
        description:
          'Öğrenciler (isteyenler paylaşarak) son bir haftadaki ortalama günlük ekran sürelerini ve en çok zaman harcadıkları 2 uygulamayı kağıtlarına not eder.',
        duration_minutes: 8,
        tip: 'Yargılayıcı bir dil kullanmadan, tamamen öz-farkındalık ve bilimsel gözlem yaklaşımıyla ilerleyin.',
      },
      {
        title: 'Pomodoro ve Bildirim Kalkanı Tasarımı',
        description:
          '25 dakika odak + 5 dakika mola döngüsü anlatılır. Öğrenciler çalışma kağıdında "Odak Başlamadan Önce Yapacağım 3 Şey" (Uçak modu, telefonu görüş alanından çıkarma, masa düzeni) ve "5 Dakikalık Sağlıklı Mola Listesi" oluşturur.',
        duration_minutes: 15,
        tip: '5 dakikalık molada telefona bakmanın beyni dinlendirmediğini; su içme, esneme veya pencereden uzağa bakmanın daha etkili olduğunu vurgulayın.',
      },
      {
        title: '7 Günlük Mikro Meydan Okuma',
        description:
          'Her öğrenci önümüzdeki 7 gün boyunca günde en az 2 kesintisiz Pomodoro seansı yapacağına dair kendine küçük bir taahhüt yazar ve takip kutucuklarını işaretler.',
        duration_minutes: 10,
        tip: 'Öğrencilere başarıyı saat bazlı değil, tamamladıkları odak bloklarıyla takip etmelerini önerin.',
      },
    ],
    counselor_notes:
      'Verimli ders çalışma becerileri modülü kapsamında Ekim-Kasım aylarında uygulandığında öğrencilerin dönem boyu alışkanlık geliştirmesine katkı sağlar.',
    author_name: 'Psk. Dan. Deniz Aksoy',
    author_title: 'Okul Psikolojik Danışmanı',
    likes_count: 35,
    is_seed: true,
    created_at: '2026-12-12T16:00:00Z',
  },
];
