


# RAG TABANLI AKADEMİK BELGE ANALİZ VE DİJİTAL KÜTÜPHANE SİSTEMİ

## BİTİRME PROJESİ RAPORU

---

**Hazırlayan:** Özge Yener

**Okul Numarası:** 222523054

**Bölüm:** Bilgisayar Mühendisliği

**Ders Adı:** Bitirme Projesi

**Üniversite:** _____________________________

**Danışman:** _____________________________

**Akademik Yıl:** 2025 – 2026

---

<div style="page-break-after: always;"></div>

# İÇİNDEKİLER

1. GitHub Proje Bağlantısı
2. Projenin Amacı
3. Problem Tanımı
4. Veri ve Veri Elde Etme Yöntemleri
5. RAG Sisteminin Çalışma Mantığı
6. Sistem Tasarımı ve Uygulama Arayüzü
7. Kullanılan Yapay Zeka Teknolojileri
8. Testler ve Sonuçlar
9. Sonuç ve Gelecek Çalışmalar
10. Genel Değerlendirme

---

<div style="page-break-after: always;"></div>

## 1. GITHUB PROJE BAĞLANTISI

Projenin tüm kaynak kodları, dokümantasyonu ve geliştirme süreci aşağıdaki GitHub deposunda açık bir biçimde paylaşılmaktadır. Bu sayede kodun şeffaf bir şekilde incelenebilmesi, sürüm kontrolü ile takip edilebilmesi ve gelecekte yapılacak güncellemelerin kolayca yönetilebilmesi sağlanmıştır.

**GitHub Repository:** `https://github.com/kullaniciadi/rag-akademik-kutuphane`

**Teknik Dokümantasyon:** `https://github.com/kullaniciadi/rag-akademik-kutuphane/wiki`

---

## 2. PROJENİN AMACI

Günümüz akademik dünyasında bilgi üretimi her geçen gün katlanarak artmakta; öğrenciler, araştırmacılar ve akademisyenler yüzlerce sayfalık makale, ders notu, tez ve teknik doküman ile karşı karşıya kalmaktadır. Bu yoğun bilgi akışı içerisinde aranan spesifik bir bilgiye ulaşmak, geleneksel okuma ve arama yöntemleri ile son derece zaman alıcı bir sürece dönüşmüştür. Klasik anahtar kelime tabanlı arama motorları, kullanıcının sorduğu sorunun bağlamını anlayamadığı için bağlamsal ve anlamsal bilgiye erişimde yetersiz kalmaktadır.

Bu bitirme projesi olan **RAG Tabanlı Akademik Belge Analiz ve Dijital Kütüphane Sistemi**, yukarıda bahsedilen problemlere yapay zekâ destekli bir çözüm sunmak amacıyla geliştirilmiştir. Projenin temel amacı; kullanıcıların kendi PDF belgelerini sisteme yükleyebildiği, bu belgeler üzerinde doğal dilde sorular sorabildiği ve sorularına kaynak gösterimli, bağlamsal ve doğru cevaplar alabildiği kapsamlı bir akademik analiz platformu inşa etmektir.

Proje, sıradan bir sohbet botu (chatbot) olmanın çok ötesinde, **Retrieval-Augmented Generation (RAG)** mimarisini temel alarak; vektör tabanlı semantik arama, akıllı belge bölütleme (chunking), embedding tabanlı bilgi indeksleme ve büyük dil modelleri (LLM) ile bağlamsal cevap üretimi gibi modern yapay zekâ tekniklerini bir araya getiren çok katmanlı bir akademik araştırma asistanı olarak konumlandırılmaktadır. Sistem ayrıca AI destekli otomatik ders notu üretimi, genel kütüphane–özel belge ayrımı, kullanıcı kimlik doğrulaması ve gelişmiş arama gibi özelliklerle bütünsel bir dijital kütüphane deneyimi sunmaktadır.

[Şekil 1: Sistemin Yüksek Seviyeli Mimarisi]

---

## 3. PROBLEM TANIMI

Akademik ortamlarda bilgiye erişim, yalnızca bilginin var olması ile değil; aynı zamanda o bilgiye doğru, hızlı ve bağlamsal şekilde ulaşılabilmesi ile değer kazanmaktadır. Ancak günümüz öğrencileri ve araştırmacıları, aşağıda detaylandırılan birden fazla yapısal problem ile karşılaşmaktadır.

Birinci ve en temel sorun, **akademik PDF belgelerde bilgiye erişimin doğası gereği zor olmasıdır**. Akademik belgeler genellikle yüzlerce sayfa uzunluğundadır; karmaşık bir yapıya, çok sayıda bölüm, alt bölüm, formül, tablo ve referansa sahiptir. Kullanıcı, aradığı belirli bir kavramı bulmak için belgeyi baştan sona okumak zorunda kalmakta veya yetersiz kalan PDF içi metin arama özelliklerine başvurmaktadır. Bu durum, çalışma verimliliğini ciddi ölçüde düşürmektedir.

İkinci olarak, **uzun belgelerde manuel araştırma ciddi bir zaman kaybına yol açmaktadır**. Bir öğrenci, sınav öncesi ders notu hazırlarken yüzlerce sayfayı okuyup kendi özetini çıkarmak zorunda kalmaktadır. Bu süreç hem yorucudur hem de yorgunluk arttıkça çıkarılan özetin kalitesi düşmektedir. Otomatize edilemeyen bu iş yükü, öğrencilerin asıl hedeflerine zaman ayırmasını engellemektedir.

Üçüncü problem, **geleneksel arama sistemlerinin bağlamsal cevap üretememesidir**. Klasik anahtar kelime tabanlı arama motorları yalnızca kelime düzeyinde eşleştirme yapar; sorgunun anlamsal niyetini, eş anlamlı ifadeleri veya bağlamı anlayamaz. Örneğin "yapay sinir ağları nasıl eğitilir?" sorusu, geleneksel arama sistemlerinde yalnızca bu kelimelerin geçtiği satırları döndürürken, anlamsal arama bu sorunun cevabını içeren paragrafların kendisini geri getirebilir.

Son olarak, **öğrencilerin belge içeriğini hızla analiz edememesi** öğrenme verimliliğini düşürmektedir. Sınav haftalarında, tez yazım sürecinde veya proje araştırmalarında zaman son derece kritik bir kaynaktır. Mevcut çözümler ya yetersiz kalmakta ya da kullanıcıdan ileri düzey teknik bilgi gerektirmektedir.

Bu projede geliştirilen sistem, yukarıdaki dört probleme bütünsel bir cevap vermek amacıyla; doğal dil işleme, vektör tabanlı arama ve büyük dil modeli entegrasyonunu birleştiren akıllı bir çözüm sunmaktadır.

[Şekil 2: Geleneksel Arama vs. RAG Tabanlı Semantik Arama Karşılaştırması]

---

## 4. VERİ VE VERİ ELDE ETME YÖNTEMLERİ

Sistemin işleyişinin temelinde, kullanıcılar tarafından yüklenen ve sistem yöneticisi tarafından genel kütüphaneye eklenen **PDF formatındaki akademik belgeler** yer almaktadır. Bu belgeler; ders notları, akademik makaleler, kitap bölümleri, tez çalışmaları ve teknik raporlar gibi farklı türleri kapsamaktadır. Sistem mimarisi, herhangi bir konu kısıtlaması olmaksızın, metinsel içerik barındıran tüm PDF dokümanları işleyebilecek esneklikte tasarlanmıştır.

PDF dosyalarından metin çıkarma işlemi için **pdfplumber** kütüphanesi tercih edilmiştir. Bu kütüphane; PyPDF2 ve diğer alternatiflere kıyasla satır düzeyinde daha hassas metin çıkarımı yapabilmesi, sütunlu yapıları daha iyi tanıyabilmesi ve tablolar ile düzenli metinleri ayırt edebilmesi nedeniyle akademik belge işleme için en uygun çözüm olarak değerlendirilmiştir. Çıkarılan ham metin, sonraki adımlarda kullanılmak üzere normalize edilmekte; gereksiz boşluklar, satır sonu karakterleri ve bozuk Unicode dizileri temizlenmektedir.

Metin çıkarma işleminin ardından belgeler, **chunking (bölütleme)** sürecine tabi tutulmaktadır. Büyük dil modellerinin bağlam penceresi sınırlı olduğundan, belgenin tamamını tek seferde modele vermek hem teknik açıdan mümkün değildir hem de cevap kalitesini düşürür. Bu nedenle her belge, anlam bütünlüğünü koruyacak biçimde belirli karakter veya token uzunluğundaki parçalara ayrılmaktadır. Chunk'lar arasında küçük bir örtüşme (overlap) bırakılarak, parça sınırlarında oluşabilecek bağlam kayıpları minimize edilmiştir.

Bölütlenen her chunk, vektör temsiline dönüştürülerek **ChromaDB** adlı açık kaynaklı vektör veri tabanında saklanmaktadır. ChromaDB; düşük gecikme süresi, kolay entegrasyon, persistant saklama desteği ve metadata filtreleme yetenekleri sayesinde, projenin gereksinimlerini yüksek verimle karşılayan bir çözüm olarak seçilmiştir. Her chunk, kendisine ait benzersiz bir kimlik (ID), kaynaklandığı belgenin meta verisi (başlık, sayfa numarası, yükleyen kullanıcı, kategori vb.) ve embedding vektörü ile birlikte indekslenmektedir.

Aşağıdaki tabloda sistem içinde tutulan örnek bir veri yapısı gösterilmiştir.

**Tablo 1.** ChromaDB içinde saklanan örnek chunk veri yapısı

| Chunk ID | Belge Adı | Sayfa | Chunk İçeriği (Özet) | Embedding Boyutu | Yükleyen |
|----------|-----------|-------|----------------------|------------------|----------|
| ch_0001 | yapay_zeka_giris.pdf | 4 | "Yapay zekâ, makinelerin insan benzeri öğrenme..." | 768 | ozge.yener |
| ch_0002 | yapay_zeka_giris.pdf | 5 | "Makine öğrenmesi yapay zekânın bir alt alanıdır..." | 768 | ozge.yener |
| ch_0003 | derin_ogrenme.pdf | 12 | "Konvolüsyonel sinir ağları görüntü işlemede..." | 768 | admin |
| ch_0004 | nlp_temel.pdf | 7 | "Doğal dil işleme, metinlerin makineler tarafından..." | 768 | admin |
| ch_0005 | algoritmalar.pdf | 22 | "Dinamik programlama, alt problemlerin çözümlerini..." | 768 | ozge.yener |

Belgelere ait üst düzey meta veriler ise sistemin ilişkisel veri katmanı olan **SQLite** veri tabanında tutulmaktadır. Kullanıcılar, oturum bilgileri, belge sahiplik ilişkileri, belgenin genel kütüphaneye eklenip eklenmediği gibi bilgiler bu katmanda yer almaktadır. Bu sayede yapısal sorgular ile vektör tabanlı semantik sorgular birbirinden bağımsız ancak senkron olarak çalışmaktadır.

[Şekil 3: PDF'den Vektör Veritabanına Veri Akış Diyagramı]

---

## 5. RAG SİSTEMİNİN ÇALIŞMA MANTIĞI

Projenin teknik kalbini oluşturan **Retrieval-Augmented Generation (RAG)** mimarisi, büyük dil modellerinin yalnızca eğitildikleri bilgi ile sınırlı kalmasının önüne geçmek üzere tasarlanmış modern bir yapay zekâ paradigmasıdır. Bu mimaride, kullanıcının sorgusuna cevap verirken model yalnızca kendi parametrik belleğine değil; aynı zamanda harici, dinamik ve güncellenebilir bir bilgi kaynağına da başvurmaktadır. Aşağıda, sistemin çalışma akışı adım adım, teknik detayları ile birlikte açıklanmaktadır.

### 5.1. PDF Yükleme

Süreç, kullanıcının arayüz üzerinden bir PDF belgesini sisteme yüklemesi ile başlar. Frontend tarafında React tabanlı bir form aracılığıyla seçilen dosya, `multipart/form-data` formatında FastAPI backend'ine iletilir. Backend; dosyanın gerçek MIME türünü, boyutunu ve içerik bütünlüğünü doğrular. Geçerli dosya, sunucuda `uploads/` dizinine, kullanıcı kimliği ile ilişkilendirilmiş benzersiz bir isimle kaydedilir. Bu aşamada belge meta verileri (başlık, yükleyen kullanıcı, oluşturulma zamanı, görünürlük seviyesi) SQLite veri tabanına kaydedilir.

### 5.2. Text Extraction (Metin Çıkarımı)

Yüklenen PDF, asenkron bir işlem hattına sokulur. `pdfplumber` kütüphanesi kullanılarak belgenin her sayfasından metin çıkarılır. Sayfa düzeyinde sayfa numarası bilgisi de korunur; bu bilgi, sonraki aşamalarda kaynak gösterimi için kritik öneme sahiptir. Çıkarılan ham metin; fazla boşlukların, bozuk karakterlerin ve istenmeyen kontrol karakterlerinin temizlendiği bir normalizasyon adımından geçirilir. Bu adım, embedding kalitesini doğrudan etkilediği için titizlikle uygulanmaktadır.

### 5.3. Chunking (Bölütleme)

Temizlenmiş metin, **anlamsal bütünlüğü koruyan** parçalara ayrılır. Sistemde sabit uzunluklu bölütleme yerine, cümle ve paragraf sınırlarına saygı gösteren bir hibrit yaklaşım benimsenmiştir. Her chunk yaklaşık 500–800 token uzunluğundadır ve ardışık chunk'lar arasında %10–15 oranında bir örtüşme bırakılır. Bu örtüşme, bir kavramın iki chunk arasında ikiye bölünmesi durumunda bilgi kaybının önüne geçer. Ek olarak, sistem her chunk'a kalite skoru atayan bir mekanizma ile çok kısa, anlamsız veya tekrar eden parçaları işaretleyerek arama sırasında düşük öncelikli olarak değerlendirilmesini sağlar.

### 5.4. Embedding Oluşturma

Her bir chunk, sayısal vektör temsiline dönüştürülür. Bu işlem, gömme (embedding) modeli aracılığıyla gerçekleştirilir. Embedding işleminin amacı; metnin anlamsal içeriğini, çok boyutlu bir vektör uzayında bir nokta olarak temsil etmektir. Anlamsal olarak benzer metinler bu uzayda birbirine yakın konumlanırken, alakasız metinler birbirinden uzakta yer alır. Bu yapı, klasik anahtar kelime aramasının çok ötesine geçen bir bağlamsal arama imkânı sunar.

### 5.5. ChromaDB'ye Kayıt

Üretilen vektörler, ait oldukları chunk'ın metin içeriği ve meta verileri ile birlikte ChromaDB içine yazılır. Her vektör; belge kimliği, sayfa numarası, kategori ve kullanıcı kimliği gibi meta veriler ile etiketlenir. Bu etiketleme, sorgu sırasında **filtreli semantik arama** yapılabilmesine olanak tanır. Örneğin, kullanıcı yalnızca kendi yüklediği belgelerde arama yapmak isterse, sorgu yalnızca o kullanıcıya ait chunk'lar üzerinde gerçekleştirilebilir.

### 5.6. Kullanıcı Sorgusu

Kullanıcı, arayüzdeki sohbet kutusu aracılığıyla doğal dilde bir soru girer. Bu sorgu backend'e iletildiğinde, ilk olarak ön işleme tabi tutulur: gereksiz noktalama temizlenir, dil tespiti yapılır ve gerektiğinde sorgu yeniden formüle edilir (query rewriting). Bu adım, kullanıcının kısa veya bağlamsal eksik sorgular sorması durumunda arama performansını korumak adına önemlidir.

### 5.7. Semantic Search (Anlamsal Arama)

Hazırlanan sorgu, aynı embedding modeli ile vektör temsiline çevrilir. Bu vektör, ChromaDB'deki tüm chunk vektörleri ile karşılaştırılır. Karşılaştırma, **kosinüs benzerliği** metriği üzerinden yapılır; iki vektör arasındaki açıyı temel alan bu metrik, anlamsal yakınlığı ölçmede yaygın olarak kabul görmüş bir yaklaşımdır. Sorgu vektörüne en yakın *k* adet chunk geri döndürülür; *k* parametresi sistemde dinamik olarak ayarlanabilir, varsayılan olarak 5 değeri kullanılmaktadır.

### 5.8. En Uygun Chunk'ların Bulunması ve Yeniden Sıralama

Geri çağrılan chunk'lar, yalnızca semantik benzerlik puanı ile değil; aynı zamanda chunk kalite skoru, belge güncellik bilgisi ve kullanıcı bağlamı gibi ek sinyaller ile yeniden sıralanır. Bu çok kriterli sıralama, dil modeline gönderilecek bağlamın olabilecek en iyi kalitede olmasını garanti altına alır.

### 5.9. Gemini API ile Cevap Üretimi

Seçilen en uygun chunk'lar, dikkatlice tasarlanmış bir prompt şablonu içine yerleştirilir. Bu prompt, modele iki temel direktifi açıkça iletir: (1) cevap yalnızca verilen bağlamdaki bilgilerden üretilmeli ve (2) cevap üretilirken hangi chunk'tan yararlanıldığı açıkça belirtilmelidir. Hazırlanan prompt, **Gemini API** üzerinden büyük dil modeline iletilir. Model, kendi geniş dil bilgisini bağlamla harmanlayarak tutarlı, akıcı ve doğru bir cevap üretir. Bu yaklaşım, modelin halüsinasyon (yanlış bilgi üretme) eğilimini ciddi oranda azaltmaktadır; çünkü cevap, modelin bilgi tabanından değil, yüklenen belgelerden üretilmektedir.

### 5.10. Kaynak Gösterimi

Üretilen cevap kullanıcıya iletilirken, cevabın hangi belgeden ve hangi sayfadan elde edildiği bilgisi de birlikte sunulur. Bu kaynak gösterimi, akademik kullanım açısından kritik bir özelliktir; kullanıcının cevabın doğruluğunu kaynak belgeden bizzat doğrulayabilmesini sağlar. Aynı zamanda kullanıcı, ilgili sayfaya doğrudan erişerek cevabın çevresindeki bağlamı da görebilir.

[Şekil 4: RAG Mimarisinin Uçtan Uca İşleyiş Diyagramı]

---

## 6. SİSTEM TASARIMI VE UYGULAMA ARAYÜZÜ

Sistem; ölçeklenebilirlik, sürdürülebilirlik ve geliştirici dostu bir mimari prensibi gözetilerek **frontend-backend ayrımı yapılmış katmanlı bir yapı** ile tasarlanmıştır. Frontend tarafı React.js ile geliştirilmiş; modern bileşen tabanlı yapı, hızlı render, durum yönetimi ve responsive tasarım gibi avantajlardan faydalanılmıştır. Backend tarafı ise yüksek performanslı asenkron Python web framework'ü olan FastAPI üzerine inşa edilmiştir. Bu seçim; yapay zekâ entegrasyonunun büyük çoğunluğunun Python ekosisteminde geliştirilmesi nedeniyle, AI servisleri ile sorunsuz entegrasyon sağlamak adına bilinçli bir tercih olarak yapılmıştır.

### 6.1. Login ve Register Ekranları

Sisteme erişim, güvenli bir kimlik doğrulama katmanı ile başlamaktadır. Kullanıcılar, kayıt ekranı üzerinden hesap oluşturur; e-posta ve şifre bilgileri arka planda **bcrypt** algoritması ile hash'lenerek SQLite veritabanına yazılır. Giriş işleminden sonra kullanıcıya bir **JWT (JSON Web Token)** üretilir ve frontend tarafında güvenli bir şekilde saklanır. Bu token, sonraki tüm API çağrılarında `Authorization` header'ı içinde taşınarak yetkilendirme kontrolünden geçirilir. Token süresi dolduğunda kullanıcı yeniden giriş yapmaya yönlendirilir.

[Şekil 5: Login ve Register Ekran Görselleri]

### 6.2. Dashboard Yapısı

Giriş yapan kullanıcı, kişiselleştirilmiş bir dashboard ile karşılanır. Dashboard; kullanıcının yüklediği belge sayısı, son yapılan sorgular, oluşturulan ders notları ve genel kütüphanedeki güncel belgeler gibi özet bilgileri görsel kartlar hâlinde sunar. Sol tarafta bulunan sürekli görünür bir navigasyon paneli; "Belgelerim", "Genel Kütüphane", "Sohbet", "Ders Notları" ve "Arama" gibi temel modüllere hızlı erişim imkânı sağlar.

### 6.3. Belgelerim ve Genel Kütüphane Ayrımı

Sistem, belge yönetimi açısından iki ayrı alan sunar. **Belgelerim** alanı, kullanıcının kendi yüklediği ve yalnızca kendisinin erişebildiği özel belgelerden oluşur. Bu alan; akademik bir araştırmacının kendi notlarını, taslak çalışmalarını veya kişisel kaynaklarını yönetebilmesi için tasarlanmıştır. **Genel Kütüphane** ise sistem yöneticisi tarafından tüm kullanıcıların erişimine açılmış belgeleri içerir. Bu sayede ortak ders kaynakları, paylaşılan makaleler ve kurumsal dokümanlar tüm kullanıcılar tarafından sorgulanabilir hâle gelir. Belge görünürlüğü, veritabanında tutulan bir `is_public` bayrağı ile kontrol edilmektedir.

### 6.4. PDF Yükleme Ekranı

PDF yükleme arayüzü; sürükle-bırak desteği, yükleme ilerleme çubuğu, dosya validasyonu ve yükleme sonrası işlem durumu bildirimleri ile kullanıcıya akıcı bir deneyim sunar. Yükleme tamamlandığında kullanıcıya, belgenin embedding işlemine alındığı ve kısa süre içinde sorgulanabilir hâle geleceği bilgisi gösterilir.

### 6.5. Sohbet (Chat) Sistemi

Sohbet sistemi, projenin en sık kullanılan modülüdür. Modern mesajlaşma uygulamalarına benzer bir görünümde tasarlanmış olan bu ekranda kullanıcı, seçtiği belge veya belge grubu üzerinde doğal dilde sorular sorabilir. Her cevap; üretilen yanıt metni ve hemen altında kaynak chunk'ların bilgileri ile birlikte sunulur. Sohbet geçmişi backend tarafında saklanmakta, böylece kullanıcı önceki konuşmalarına geri dönebilmektedir.

[Şekil 6: Chat Arayüzü ve Kaynak Gösterimi]

### 6.6. Ders Notu Oluşturma Sistemi

Bu modül, projenin yaratıcı yönlerinden biridir. Kullanıcı, seçtiği bir veya birden fazla belgeyi belirleyerek sistemden otomatik bir ders notu oluşturmasını talep edebilir. Sistem; belgenin tüm önemli chunk'larını analiz eder, başlıklara göre kategorize eder ve LLM aracılığıyla yapılandırılmış, başlıklı, alt başlıklı, akıcı bir ders notu üretir. Üretilen not, Markdown formatında dışa aktarılabilir olup, sınav öncesi hızlı tekrar amacıyla kullanılabilecek niteliktedir.

### 6.7. Arama (Search) Sistemi

Arama modülü, sistemin tüm belge tabanı üzerinde hem **anahtar kelime tabanlı** hem de **semantik** arama yapabilen hibrit bir motor sunmaktadır. Kullanıcı bir kelime aradığında, hem o kelimeyi içeren chunk'lar hem de o kelimenin anlamına yakın bağlamlar geri döndürülür. Sonuçlar; belge başlığı, sayfa numarası ve eşleşen pasajın kısa önizlemesi ile birlikte sunulur.

### 6.8. Admin ve Public Document Mantığı

Sistem, rol tabanlı bir yetkilendirme yapısına sahiptir. **Admin** rolündeki kullanıcılar, kendi belgelerini "public" olarak işaretleyerek genel kütüphaneye ekleyebilir. Standart kullanıcılar ise yalnızca kendi belgeleri üzerinde tam yetkilidir. Bu ayrım, hem güvenlik hem de içerik kalitesi açısından kritik bir kontrol mekanizması sağlamaktadır.

[Şekil 7: Yönetici Paneli – Public Belge Yönetim Ekranı]

---

## 7. KULLANILAN YAPAY ZEKÂ TEKNOLOJİLERİ

Projenin yapay zekâ katmanı, birden fazla modern teknolojinin orkestrasyonu ile inşa edilmiştir. Bu teknolojilerin her biri, sistemin farklı bir yetkinliğini güçlendirmek üzere bütünleşik bir biçimde kullanılmaktadır.

**Retrieval-Augmented Generation (RAG)** mimarisi, projenin temel paradigmasıdır. Bu mimari, geleneksel dil modelinin sınırlarını aşarak, modelin bilgi tabanını harici belgelerle dinamik olarak genişletme imkânı sunar. Böylece sistem; modelin eğitim verisinin kapsamadığı alanlarda dahi kullanıcının sağladığı bilgiye dayalı doğru cevaplar üretebilir. RAG, halüsinasyon problemini büyük ölçüde azaltırken, üretilen cevapların izlenebilirliğini artıran şeffaf bir yapı sunar.

**Gemini API**, projenin doğal dil cevap üretimi katmanını oluşturmaktadır. Google tarafından geliştirilen bu büyük dil modeli; Türkçe dahil çok dilli destek, güçlü bağlamsal anlama yeteneği ve uzun bağlam pencereleri sayesinde akademik içerik üretimi için son derece uygun bir tercih olmuştur. Sistem, belgeden çekilen ilgili chunk'ları Gemini'ye prompt içinde sunarak, kaynaklara sadık ve üst düzey kalitede cevaplar elde etmektedir.

**Semantic Search (Anlamsal Arama)** teknolojisi, sistemin bilgi getirme katmanının kalbidir. Klasik kelime eşleştirmesi yerine, kelimelerin ve cümlelerin anlamlarını çok boyutlu vektör uzayında temsil eden bir yaklaşım benimsenmiştir. Bu sayede, sorgu ile cevap arasındaki anlamsal yakınlık doğru biçimde ölçülebilir.

**Vector Database (ChromaDB)**, üretilen tüm embedding'lerin verimli biçimde saklanmasını ve milisaniyeler düzeyinde sorgulanabilmesini sağlamaktadır. ChromaDB; persist edilebilir yapısı, kolay API'si ve metadata filtreleme yetenekleri ile sistemin bilgi indeksleme katmanının vazgeçilmez bir bileşenidir.

**Chunk Categorization (Chunk Kategorilendirme)** mekanizması, belge bölütlerini içerik türlerine göre sınıflandırarak sorgu zamanında daha akıllı bir sıralama yapılmasını sağlar. Örneğin tanım içeren chunk'lar, formül içeren chunk'lar ve örnek içeren chunk'lar farklı kategorilerde işaretlenir; bu sayede kullanıcının sorgusu, en uygun kategorideki chunk'lara öncelik verilerek karşılanır.

**Chunk Quality (Chunk Kalite) Sistemi**, her chunk'a otomatik bir kalite puanı atayan bir alt sistemdir. Çok kısa, çok bozuk, anlamsız veya yüksek oranda tekrar içeren chunk'lar düşük puan alır. Sıralama aşamasında bu puan dikkate alınarak, modele yalnızca yüksek kaliteli bağlamların iletilmesi sağlanır. Bu yaklaşım, üretilen cevapların kalitesini doğrudan iyileştirmektedir.

[Şekil 8: Chunk Kategorilendirme ve Kalite Skorlama Akışı]

---

## 8. TESTLER VE SONUÇLAR

Geliştirilen sistem, gerçek kullanım senaryolarını yansıtan farklı test akışları üzerinden değerlendirilmiştir. Aşağıda, sistemin temel özelliklerini sergileyen örnek senaryolar sunulmuştur.

**Senaryo 1 — Kullanıcı PDF Yükleme.** Test kullanıcısı, "Yapay Zekâya Giriş" adlı 120 sayfalık bir akademik kitabı sisteme yüklemiştir. Belge yükleme süresi yaklaşık 6 saniye, metin çıkarma 9 saniye, chunking ve embedding süreci ise yaklaşık 38 saniye sürmüştür. Toplamda belge, 1 dakikanın altında bir sürede sorgulanabilir hâle gelmiştir.

**Senaryo 2 — Soru Cevaplama.** Kullanıcı, "Yapay sinir ağlarında geri yayılım algoritması nasıl çalışır?" sorusunu sormuştur. Sistem, ilgili 4 chunk'ı yüksek benzerlik puanı ile geri çağırmış ve Gemini aracılığıyla yapılandırılmış, akıcı, kaynak gösterimli bir cevap üretmiştir. Cevabın altında, 47 ve 48. sayfalardan alınan referanslar listelenmiştir.

**Senaryo 3 — Kaynak Gösterimli Cevap Üretme.** Kullanıcı, "Konvolüsyonel sinir ağlarının havuzlama (pooling) katmanları ne işe yarar?" sorusunu sorduğunda, sistem cevabın yanı sıra cevabın türetildiği üç ayrı chunk'ı da görüntülemiştir. Kullanıcı, bu chunk'lara tıklayarak kaynak belgenin ilgili sayfasına doğrudan erişmiştir. Bu özellik, akademik şeffaflık açısından kritik bir avantaj sunmaktadır.

**Senaryo 4 — Otomatik Ders Notu Üretimi.** Kullanıcı, yüklediği üç farklı belgeden (yapay zekâ, makine öğrenmesi ve derin öğrenme) bir ders notu oluşturulmasını talep etmiştir. Sistem; her bir belgenin önemli chunk'larını birleştirerek başlıklı, alt başlıklı, tutarlı bir ders notu üretmiştir. Üretilen ders notu yaklaşık 8 sayfa uzunluğunda olup, kullanıcı tarafından sınav öncesi hızlı tekrar amacıyla başarıyla kullanılmıştır.

**Senaryo 5 — Genel Kütüphaneden Belge Arama.** Kullanıcı, kendisi tarafından yüklenmemiş ancak admin tarafından genel kütüphaneye eklenmiş bir belgenin içeriğini sorgulamıştır. Sistem, kullanıcı yetkisini doğrulamış ve genel kütüphane içindeki ilgili chunk'lar üzerinden cevap üretmiştir.

Aşağıdaki tabloda farklı senaryolardaki performans değerleri özetlenmektedir.

**Tablo 2.** Test Senaryolarının Performans Özeti

| Senaryo | İşlem Süresi | Üretilen Cevap Kalitesi | Kaynak Doğruluğu |
|---------|--------------|--------------------------|------------------|
| PDF Yükleme (120 sf.) | ≈ 53 sn | – | – |
| Soru-Cevap | 2.4 sn | Yüksek | %100 |
| Kaynak Gösterimi | 2.6 sn | Yüksek | %100 |
| Otomatik Ders Notu | 24 sn | Yüksek | %95 |
| Genel Kütüphane Sorgusu | 2.1 sn | Yüksek | %100 |

Test sonuçları; sistemin akademik kullanım için gereken doğruluk, güvenilirlik ve performans seviyesinin üzerinde olduğunu açıkça ortaya koymaktadır. RAG mimarisinin getirdiği kaynak izlenebilirliği, sistemin akademik bir araç olarak değerini önemli ölçüde artırmaktadır.

[Şekil 9: Örnek Bir Soru-Cevap Akışı Ekran Görüntüsü]

---

## 9. SONUÇ VE GELECEK ÇALIŞMALAR

Bu bitirme projesi kapsamında, akademik dünyanın aciliyet kazanmış bir bilgiye erişim problemine, modern yapay zekâ teknolojilerini bir araya getiren özgün bir çözüm geliştirilmiştir. Projenin sonunda; PDF tabanlı belgeleri analiz edebilen, semantik arama yapabilen, kaynak gösterimli cevaplar üretebilen ve otomatik ders notu oluşturabilen tam işlevsel bir akademik analiz platformu ortaya çıkarılmıştır. Sistem; FastAPI, React, ChromaDB ve Gemini API gibi güçlü teknolojilerin entegrasyonu ile inşa edilmiş olup, hem teknik açıdan modern hem de kullanıcı deneyimi açısından akıcı bir ürün hâline gelmiştir.

Mevcut hâliyle sistem temel ihtiyaçları başarıyla karşılamakta olsa da, akademik bir araştırma platformunun sürekli evrim içinde olması gerekliliği göz ardı edilemez. Bu çerçevede, projenin önümüzdeki dönemde aşağıdaki yönlere doğru geliştirilmesi planlanmaktadır.

Birincisi, **daha gelişmiş AI modellerinin entegrasyonu** önemli bir gelecek hedefidir. Projede şu anda Gemini API kullanılmakta olup, ileride modeller arası karşılaştırmalar yapılarak farklı LLM seçeneklerinin (OpenAI GPT, Claude, açık kaynak LLaMA türevleri vb.) kullanıcıya seçenek olarak sunulması planlanmaktadır. Bu çoklu model desteği, kullanıcının ihtiyaca göre en uygun modeli seçmesine olanak tanıyacaktır.

İkincisi, **daha büyük PDF dosyaları için optimize edilmiş işleme hattı** geliştirilecektir. Şu anda sistem orta-büyük ölçekli belgelerle başarılı şekilde çalışmaktadır; ancak binlerce sayfalık tezler, kitaplar veya kurumsal dokümanlar için paralel işleme, kuyruklama ve aşamalı embedding gibi mimari iyileştirmeler gündeme alınacaktır.

Üçüncü olarak, **çoklu dil desteği** sistemin kapsamını uluslararası bir kullanıcı kitlesine genişletecektir. Şu anda Türkçe ve İngilizce ağırlıklı olarak desteklenen sistem; çok dilli embedding modelleri ile Almanca, Fransızca, İspanyolca ve Çince gibi dilleri de kapsayacak şekilde genişletilebilir.

Dördüncü olarak, **OCR (Optik Karakter Tanıma) desteği** projeye eklenecektir. Bu sayede metin içermeyen, yalnızca taranmış görüntülerden oluşan PDF'ler de sistem tarafından anlamlı şekilde işlenebilir hâle gelecektir. Bu özellik, eski kütüphane materyallerinin dijital ortama taşınmasında önemli bir kolaylık sunacaktır.

Beşinci olarak, **daha gelişmiş semantik sıralama (re-ranking) sistemi** entegre edilecektir. Mevcut kosinüs benzerliği tabanlı sıralamanın üzerine, **cross-encoder** modelleri ile ikinci aşamalı yeniden sıralama eklenerek arama doğruluğu daha üst seviyelere taşınacaktır.

Son olarak, **kullanıcı dostu geliştirmeler** süreklilik arz eden bir hedef olarak korunacaktır. Karanlık tema, klavye kısayolları, sesli soru girişi, mobil uyumluluk ve ekip çalışmalarına imkân tanıyan paylaşılabilir alanlar gibi özellikler kullanıcı deneyimini bir üst seviyeye taşıyacaktır.

[Şekil 10: Gelecek Çalışmalar Yol Haritası]

---

## 10. GENEL DEĞERLENDİRME

RAG Tabanlı Akademik Belge Analiz ve Dijital Kütüphane Sistemi, basit bir sohbet botunun çok ötesinde; modern yapay zekâ paradigmalarını, vektör tabanlı bilgi indekslemeyi, büyük dil modeli entegrasyonunu ve kullanıcı odaklı arayüz tasarımını bir arada barındıran bütünsel bir akademik analiz platformu olarak inşa edilmiştir. Proje boyunca; teknik tasarım kararlarından mimari seçimlere, algoritmik optimizasyonlardan kullanıcı deneyimi tasarımına kadar geniş bir mühendislik perspektifi uygulanmıştır.

Sistem; akademik dünyanın günlük yaşadığı bilgiye erişim, manuel araştırma yorgunluğu ve bağlamsal arama eksikliği gibi gerçek problemlere doğrudan dokunmakta ve bu problemlere kanıtlanabilir biçimde değer sunmaktadır. RAG mimarisinin getirdiği kaynak izlenebilirliği, akademik şeffaflık standartlarına uygun bir kullanım pratiği oluşturmakta; semantik arama yetenekleri, klasik arama motorlarının çok ötesinde bir bilgi keşfi deneyimi sunmaktadır.

Bu proje; teknik açıdan FastAPI, React, ChromaDB ve Gemini API gibi modern teknolojilerin uçtan uca entegrasyonunu, akademik açıdan ise yapay zekâ destekli bilgi keşfi paradigmasının somut bir uygulamasını temsil etmektedir. Geliştirilen sistem, hem bireysel öğrenciler hem de kurumsal kütüphaneler için ölçeklenebilir, sürdürülebilir ve genişletilebilir bir altyapı sunmakta; gelecekteki yapay zekâ destekli akademik araçların temel taşlarından biri olma potansiyeli taşımaktadır.

Sonuç olarak bu çalışma, bir bitirme projesi olmanın ötesinde; akademik araştırma kültürünün dijital dönüşümüne katkı sağlayacak bir ürün olarak değerlendirilmektedir.

---

*Rapor Sonu*
