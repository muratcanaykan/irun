# I Run — Koşanların Ayranı

**Canlı site:** https://irun.rteuceng.com
**GitHub deposu:** https://github.com/muratcanaykan/irun

Muratcan Aykan · 231401005 · CEN303 Web Mobil Programlama final projesi

## Sitenin amacı

I Run, Rize'de kurulmuş hayali bir ayran markası. Hikayesi basit: koşudan sonra içilen ılık, köpüksüz bir ayran
yerine yayla sütünden, yayıkta köpürtülmüş, soğuk bir ayran. Site bu markanın tanıtım sitesi; ürünleri listeliyor,
bulunduğun ilin havasına göre bugün ayran içmenin ne kadar iyi bir fikir olduğunu söylüyor, markanın hikayesini
anlatıyor ve bayilik ya da kulüp başvurusu için bir iletişim formu sunuyor.

Site hiçbir çerçeve ya da kütüphane kullanmadan yalnızca HTML, CSS ve JavaScript ile yazıldı.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana Sayfa | `index.html` | Karşılama bölümü, kayan şerit, markanın üç sözü, 81 il için canlı "ayran endeksi", öne çıkan ürünler, sayaç, reklam filmi, sık sorulan sorular |
| Ürünler | `urunler.html` | 9 ürünün kartları; arama, kategori filtresi, sıralama, tekli / 6'lı koli fiyatı, favoriler, kartı çevirince besin değerleri |
| Hikayemiz | `hikayemiz.html` | Tanıtım filmi, markanın hikayesi, üretim adımları, yıllara göre zaman çizgisi, koşu kulübü, değerler |
| İletişim | `iletisim.html` | Doğrulamalı iletişim formu, taslak kaydı, iletişim bilgileri |
| 404 | `404.html` | Olmayan bir adrese gidildiğinde açılan sayfa |

## Gereksinimler ve karşılandıkları yerler

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 sayfa ve ortak menü | 4 sayfa; menü: `index.html` 36, `urunler.html` 36, `hikayemiz.html` 34, `iletisim.html` 35. satır |
| Anlamsal etiketler | `index.html`: `header` 23, `nav` 36, `main` 58, `section` 59, `article` 129, `footer` 243. satır |
| meta viewport | Her sayfada 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 112. satır; `required` + `minlength` 115, `type="email"` 121, `pattern` 127, `minlength` + `maxlength` 145 |
| Anlamlı alt metinleri | `index.html` 76, `hikayemiz.html` 86 ve 121, `iletisim.html` 188; ürün görselleri `js/catalog.js` 154 |

### CSS (`css/style.css`)

| Gereksinim | Nerede |
|---|---|
| Tek harici stil dosyası | Bütün sayfalar 13. satırda `css/style.css` dosyasını bağlıyor |
| Flexbox | 329 (`.site-header`) |
| Grid | 987 (`.product-grid`) |
| En az iki kırılma noktası | 2462 (640px), 2485 (900px), 2561 (1024px) |
| Mobilde açılıp kapanan menü | 394 (`.nav-toggle`), 446 (`.site-menu`), 466 (`.site-menu.is-open`); açıp kapatan kod `js/main.js` 82 |
| CSS değişkenleri | 18 (`:root`) |
| Geçiş ve animasyon | 198 (`.btn` geçişi), 2159 (`@keyframes letter-drop`) |
| `:hover` ve `:focus` | 204 (`.btn:hover`), 142 (`:focus-visible`), 1693 (`.field__input:focus`) |

### JavaScript

| Gereksinim | Nerede |
|---|---|
| Harici .js, satır içi olay yok | Bütün kod `js/` klasöründe; HTML'de `onclick` gibi nitelik yok |
| En az 3 farklı olay | `click` `js/main.js` 95, `input` `js/products.js` 217, `submit` `js/contact.js` 263, `change` `js/home.js` 298, `keydown` `js/main.js` 105, `focusout` `js/contact.js` 282 |
| JSON'dan `createElement` ile öğe oluşturma | Ürün kartları `js/catalog.js` 227, il listesi `js/home.js` 266-270 |
| Arama ve filtreleme | `js/products.js` 38 (arama), 47 (filtre ve sıralama), 192 (kategori) |
| `classList` ile görünüm değiştirme | Tema `js/main.js` 46-52, menü `js/main.js` 85 |
| `fetch` ve `async/await` | `data/products.json` → `js/catalog.js` 12-15; Open-Meteo → `js/home.js` 57-70; `data/iller.json` → `js/home.js` 246-247 |
| Yükleniyor ve hata durumları | Ürünler `js/products.js` 131 ve 145; hava durumu `js/home.js` 126 ve 138 |
| `localStorage` | `js/main.js` 12-25; saklananlar: tema (`main.js` 4), favoriler (`catalog.js` 5), seçilen il (`home.js` 5), form taslağı (`contact.js` 11) |
| Gönderimde JS doğrulaması (`preventDefault`) | `js/contact.js` 263-264 |
| Hata mesajı alanın yanında | `js/contact.js` 66-71; mesaj kutuları `iletisim.html` 116, 122 ... |
| Başarılı gönderimde geri bildirim | `js/contact.js` 212 |
| Güvenli kodlama | Kodda hiç `innerHTML` yok, kullanıcı girdisi `textContent` ile yazılıyor (`js/contact.js` 215-221); API anahtarsız (`js/home.js` 9) |

### Kod yönetimi

Kod GitHub'da; özellikler adım adım, ne yapıldığını anlatan commit mesajlarıyla eklendi. Klasörler: `css/`, `js/`, `img/`, `data/`, `video/`.

## Kullanılan API ve veriler

- **Open-Meteo Forecast API** (`https://api.open-meteo.com/v1/forecast`): anahtar gerektirmeyen, ücretsiz bir hava
  durumu servisi. Ana sayfadaki "ayran endeksi" seçilen ilin sıcaklık, hissedilen sıcaklık, nem ve rüzgâr bilgisini
  buradan alıyor; hissedilen sıcaklık ve nemden 0-100 arası bir puan hesaplıyor (`js/home.js` 83).
- **`data/products.json`**: 9 ürünün adı, kategorisi, fiyatı, besin değerleri ve görsel yolu.
- **`data/iller.json`**: 81 ilin plaka kodu, bölgesi ve il merkezinin koordinatları. Koordinatlar Open-Meteo
  Geocoding API'den alındı.

## Ek özellikler

- Ürünler filtrelenip sıralanırken kartlar View Transitions API ile yer değiştiriyor; seçilen kategori adres
  çubuğuna yazılıyor (`urunler.html?kategori=Sporcu`).
- Fiyatlar ve sıcaklık rakamları dönerek değişiyor.
- Gece teması: ilk açılışta cihazın ayarına uyuyor, düğmeyle seçilen tema saklanıyor.
- İletişim formunda karakter sayacı, taslak kaydı, forma göre yüz ifadesi değişen maskot; kulüp ve bayilik
  bağlantıları formda konuyu kendiliğinden seçiyor (`iletisim.html?konu=bayilik`).
- Ana sayfada reklam filmi, Hikayemiz sayfasında tanıtım filmi; ikisinde de Türkçe altyazı var.
- Erişilebilirlik: "İçeriğe geç" bağlantısı, klavyeyle kullanılabilen menü (Escape ile kapanıyor), hareketi azaltma
  tercihine uyan animasyonlar.
- Lighthouse (canlı site, 12.12.2026): performans 98-99; erişilebilirlik, en iyi uygulamalar ve SEO 100.

## Ekran görüntüleri

### Masaüstü

| Ana Sayfa | Ayran endeksi |
|---|---|
| ![Ana sayfa](ekran-goruntuleri/masaustu-ana-sayfa.webp) | ![Ayran endeksi](ekran-goruntuleri/masaustu-ayran-endeksi.webp) |
| **Ürünler** | **Hikayemiz** |
| ![Ürünler](ekran-goruntuleri/masaustu-urunler.webp) | ![Hikayemiz](ekran-goruntuleri/masaustu-hikayemiz.webp) |
| **İletişim** | **Gece teması** |
| ![İletişim](ekran-goruntuleri/masaustu-iletisim.webp) | ![Gece teması](ekran-goruntuleri/masaustu-gece-temasi.webp) |

### Telefon

| Ana Sayfa | Menü | Ürünler | Hikayemiz | İletişim |
|---|---|---|---|---|
| ![Ana sayfa](ekran-goruntuleri/telefon-ana-sayfa.webp) | ![Menü](ekran-goruntuleri/telefon-menu.webp) | ![Ürünler](ekran-goruntuleri/telefon-urunler.webp) | ![Hikayemiz](ekran-goruntuleri/telefon-hikayemiz.webp) | ![İletişim](ekran-goruntuleri/telefon-iletisim.webp) |

## Klasör yapısı

```
irun/
├── index.html, urunler.html, hikayemiz.html, iletisim.html, 404.html
├── css/style.css
├── js/        theme.js, main.js, catalog.js, products.js, home.js, contact.js
├── data/      products.json, iller.json
├── img/       favicon.svg, products/, photos/
├── video/     reklam ve tanıtım filmleri, kapak görselleri, altyazılar
└── ekran-goruntuleri/
```

## Yerelde çalıştırma

`fetch` ile `data/` klasöründeki JSON dosyaları okunduğu için `index.html` dosyayı çift tıklayarak değil, bir yerel
sunucu ile açılmalı. VS Code'da Live Server eklentisi ya da klasörün içinde şu komut yeterli:

```
python3 -m http.server 5173
```

Ardından tarayıcıda `http://localhost:5173` adresini aç.

## Kaynaklar ve atıflar

- Yazı tipleri: Big Shoulders Display ve Funnel Sans (Google Fonts, SIL Open Font License).
- Hava durumu verisi: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- Filmlerdeki seslendirme, müzik ve ses efektleri [ElevenLabs](https://elevenlabs.io) ile üretildi.
- Fotoğraflar Google Gemini ile üretildi (ayrıntısı aşağıdaki beyanda).
- Tasarım ilhamı: [uberdesigner.ai](https://uberdesigner.ai) ücretsiz şablonları (ayrıntısı aşağıdaki beyanda).

## Yapay zekâ ve şablon beyanı

Ödev kuralları gereği bu projede hangi araçlardan nerede ve nasıl yararlandığımı aşağıda belirtiyorum.

Projenin asıl gereksinimleri bizzat tarafımca yazılarak temel taslak oluşturuldu. Devamında aşağıdaki gibi yapay
zekâ desteğiyle ilerledim.

**Tasarım ilhamı:** Sitenin görsel dili (kalın konturlar, sert gölgeler, canlı renk blokları, iri başlıklar)
uberdesigner.ai'deki ücretsiz şablonlardan, özellikle Snoot, Pip, Runloom ve Spotlight'tan ilham alınarak
oluşturuldu. Bu şablonların kodu kullanılmadı; sayfalar sıfırdan HTML, CSS ve JavaScript ile yapay zekâ desteğiyle yazıldı.

**Kod:** Siteyi yazarken yapay zekâ destekli kodlama aracı Claude Code'dan yararlandım. Konuyu,
sayfaları, hangi özelliklerin olacağını ve tasarımın yönünü ben belirledim; kod bu yönlendirmelerle Claude'a
yazdırıldı. Her adımda değişiklikleri sitede deneyip onayladıktan sonra commit'ledim, beğenmediğim yerleri (ör.
açık temanın zemin rengi) düzelttirdim.

**Fotoğraflar:** Ürün ve hikaye fotoğrafları Google Gemini (Nano Banana) ile üretildi. İstemleri Claude ile
birlikte hazırladım, görselleri Gemini'de üretip seçtim; siteye koymadan önce boyutlandırılıp WebP'ye çevrildi.

**Filmler:** Reklam ve tanıtım filmlerinin senaryosu ve animasyonları Claude yardımıyla HyperFrames ile
hazırlandı; seslendirme, müzik ve ses efektleri ElevenLabs ile üretildi.

**README:** Bu README'yi de Claude ile birlikte hazırladım.
