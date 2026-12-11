// Ana sayfa: ayran endeksi (Open-Meteo), öne çıkan ürünler ve sayaç

// ---------- Ayran endeksi ----------

const CITY_KEY = 'irun-city';
const CITIES_URL = 'data/iller.json';

// Open-Meteo anahtar istemiyor, bu yüzden repoda gizli bir bilgi yok
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';

// 81 il yüklenemezse HTML'deki bu 7 şehirle devam ediyoruz
let cities = {
  rize: { name: 'Rize', lat: 41.0201, lon: 40.5234 },
  trabzon: { name: 'Trabzon', lat: 41.0027, lon: 39.7168 },
  istanbul: { name: 'İstanbul', lat: 41.0082, lon: 28.9784 },
  ankara: { name: 'Ankara', lat: 39.9334, lon: 32.8597 },
  izmir: { name: 'İzmir', lat: 38.4237, lon: 27.1428 },
  antalya: { name: 'Antalya', lat: 36.8969, lon: 30.7133 },
  erzurum: { name: 'Erzurum', lat: 39.9043, lon: 41.2679 }
};

// WMO hava durumu kodlarının Türkçe karşılıkları
const weatherCodes = {
  0: 'Açık',
  1: 'Çoğunlukla açık',
  2: 'Parçalı bulutlu',
  3: 'Kapalı',
  45: 'Sisli',
  48: 'Kırağılı sis',
  51: 'Hafif çisenti',
  53: 'Çisenti',
  55: 'Yoğun çisenti',
  56: 'Dondurucu çisenti',
  57: 'Dondurucu çisenti',
  61: 'Hafif yağmurlu',
  63: 'Yağmurlu',
  65: 'Şiddetli yağmur',
  66: 'Dondurucu yağmur',
  67: 'Dondurucu yağmur',
  71: 'Hafif kar',
  73: 'Kar yağışlı',
  75: 'Yoğun kar',
  77: 'Kar taneleri',
  80: 'Hafif sağanak',
  81: 'Sağanak',
  82: 'Şiddetli sağanak',
  85: 'Kar sağanağı',
  86: 'Yoğun kar sağanağı',
  95: 'Gök gürültülü fırtına',
  96: 'Dolulu fırtına',
  99: 'Dolulu fırtına'
};

const citySelect = document.querySelector('#city-select');
const weatherResult = document.querySelector('#weather-result');

async function fetchWeather(city) {
  const params = new URLSearchParams({
    latitude: city.lat,
    longitude: city.lon,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    timezone: 'auto'
  });

  // 8 saniyede cevap gelmezse vazgeçiyoruz
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(WEATHER_API + '?' + params, { signal: controller.signal });
    if (!response.ok) {
      throw new Error('Hava durumu alınamadı (HTTP ' + response.status + ')');
    }
    const data = await response.json();
    return data.current;
  } finally {
    clearTimeout(timeoutId);
  }
}

// hissedilen sıcaklık ve neme göre 0-100 arası bir puan
function calculateAyranIndex(weather) {
  const score = (weather.apparent_temperature - 2) * 2.4 + (weather.relative_humidity_2m - 50) * 0.2;
  return Math.max(3, Math.min(100, Math.round(score)));
}

function isRainy(code) {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
}

function isSnowy(code) {
  return (code >= 71 && code <= 77) || code === 85 || code === 86;
}

function getAdvice(index, weatherCode) {
  let advice;

  if (index < 10) {
    advice = 'Buz gibi bir gün. Koşudan sonra önce sıcak bir çay, sonra bir I Run Mini.';
  } else if (index < 25) {
    advice = 'Hava serin. Koşudan sonra bir I Run Mini yeter de artar.';
  } else if (index < 50) {
    advice = 'Ilık bir gün. Koşu sonrası bir I Run Klasik tam kıvamında olur.';
  } else if (index < 75) {
    advice = 'Sıcak bir gün! Koşudan sonra iki şişe öneriyoruz, biri Naneli olsun.';
  } else {
    advice = 'Kavurucu sıcak. Gölgede koş, Protein+ ile toparlan, suyu da unutma.';
  }

  if (isRainy(weatherCode)) {
    advice += ' Yağmurda koşacaksan rüzgârlığını da al.';
  } else if (isSnowy(weatherCode)) {
    advice += ' Kar yağıyor, ayakkabını sıkı bağla.';
  }

  return advice;
}

function makeTextElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function showWeatherLoading(city) {
  weatherResult.setAttribute('aria-busy', 'true');

  const loading = document.createElement('div');
  loading.className = 'weather__loading';
  loading.append(
    makeTextElement('span', 'spinner', ''),
    makeTextElement('p', '', city.name + ' için hava durumu alınıyor…')
  );
  weatherResult.replaceChildren(loading);
}

function showWeatherError(city) {
  weatherResult.setAttribute('aria-busy', 'false');

  const errorBox = document.createElement('div');
  errorBox.className = 'weather__error';

  const retryButton = makeTextElement('button', 'btn btn--cobalt', 'Tekrar dene');
  retryButton.type = 'button';
  retryButton.addEventListener('click', () => updateWeather());

  errorBox.append(
    makeTextElement('p', '', city.name + ' için hava durumunu şu an alamadık. İnternet bağlantını kontrol edip tekrar dener misin?'),
    retryButton
  );
  weatherResult.replaceChildren(errorBox);
}

function showWeather(city, weather) {
  weatherResult.setAttribute('aria-busy', 'false');

  const index = calculateAyranIndex(weather);
  const temperature = Math.round(weather.temperature_2m);
  const description = weatherCodes[weather.weather_code] || 'Bilinmiyor';

  // sol taraf: sıcaklık
  const now = document.createElement('div');
  now.className = 'weather__now';

  const temp = document.createElement('p');
  temp.className = 'weather__temp';
  const tempDigits = document.createElement('span');
  tempDigits.className = 'weather__digits';
  tempDigits.setAttribute('aria-hidden', 'true');
  const tempSpoken = makeTextElement('span', 'visually-hidden', temperature + ' derece');
  const tempSign = makeTextElement('span', 'weather__sign', temperature < 0 ? '−' : '');
  tempSign.setAttribute('aria-hidden', 'true');
  const tempUnit = makeTextElement('span', 'weather__unit', '°C');
  tempUnit.setAttribute('aria-hidden', 'true');
  temp.append(tempSign, tempDigits, tempUnit, tempSpoken);
  setRollingNumber(tempDigits, Math.abs(temperature));

  const details = makeTextElement(
    'p',
    'weather__details',
    city.name + ' · ' + description + ' · Hissedilen ' + Math.round(weather.apparent_temperature) +
      '°C · Nem %' + weather.relative_humidity_2m + ' · Rüzgâr ' + Math.round(weather.wind_speed_10m) + ' km/s'
  );

  now.append(temp, details);

  // sağ taraf: endeks göstergesi ve öneri
  const indexBox = document.createElement('div');
  indexBox.className = 'weather__index';

  const indexLabel = document.createElement('p');
  indexLabel.className = 'weather__index-label';
  indexLabel.append(
    makeTextElement('span', '', 'Ayran endeksi'),
    makeTextElement('strong', '', index + ' / 100')
  );

  const gauge = document.createElement('div');
  gauge.className = 'gauge';
  gauge.setAttribute('role', 'meter');
  gauge.setAttribute('aria-label', 'Ayran endeksi');
  gauge.setAttribute('aria-valuemin', '0');
  gauge.setAttribute('aria-valuemax', '100');
  gauge.setAttribute('aria-valuenow', String(index));
  const gaugeFill = makeTextElement('span', 'gauge__fill', '');
  const gaugeKnob = makeTextElement('span', 'gauge__knob', '');
  gauge.append(gaugeFill, gaugeKnob);

  const advice = makeTextElement('p', 'weather__advice', getAdvice(index, weather.weather_code));

  const time = new Date(weather.time);
  const updated = makeTextElement(
    'p',
    'weather__updated',
    'Son ölçüm ' + time.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + ' · Veri: Open-Meteo'
  );

  indexBox.append(indexLabel, gauge, advice, updated);
  weatherResult.replaceChildren(now, indexBox);

  // gösterge 0'dan değerine doğru dolsun
  requestAnimationFrame(() => {
    requestAnimationFrame(() => gauge.style.setProperty('--value', index));
  });
}

async function updateWeather() {
  const city = cities[citySelect.value] || cities.rize;
  showWeatherLoading(city);

  try {
    const weather = await fetchWeather(city);
    // bu arada kullanıcı şehir değiştirdiyse eski cevabı basmıyoruz
    if (cities[citySelect.value] !== city) return;
    showWeather(city, weather);
  } catch (error) {
    console.error(error);
    if (cities[citySelect.value] === city) {
      showWeatherError(city);
    }
  }
}

// 81 ili JSON'dan alıp seçim kutusuna bölge bölge (optgroup) ekliyoruz
async function loadCities() {
  const response = await fetch(CITIES_URL);
  if (!response.ok) {
    throw new Error('İl listesi alınamadı (HTTP ' + response.status + ')');
  }
  const provinces = await response.json();

  const provincesByRegion = new Map();
  provinces
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    .forEach((province) => {
      if (!provincesByRegion.has(province.region)) {
        provincesByRegion.set(province.region, []);
      }
      provincesByRegion.get(province.region).push(province);
    });

  const regionNames = [...provincesByRegion.keys()].sort((a, b) => a.localeCompare(b, 'tr'));
  const groups = regionNames.map((region) => {
    const group = document.createElement('optgroup');
    group.label = region;

    provincesByRegion.get(region).forEach((province) => {
      const option = document.createElement('option');
      option.value = province.id;
      option.textContent = province.name;
      group.append(option);
    });

    return group;
  });

  const loadedCities = {};
  provinces.forEach((province) => {
    loadedCities[province.id] = { name: province.name, lat: province.lat, lon: province.lon };
  });

  cities = loadedCities;
  citySelect.replaceChildren(...groups);
}

async function initWeather() {
  try {
    await loadCities();
  } catch (error) {
    console.error(error);
  }

  const savedCity = readStorage(CITY_KEY);
  citySelect.value = savedCity && cities[savedCity] ? savedCity : 'rize';

  citySelect.addEventListener('change', () => {
    writeStorage(CITY_KEY, citySelect.value);
    updateWeather();
  });

  updateWeather();
}

if (citySelect && weatherResult) {
  initWeather();
}


// ---------- Öne çıkan ürünler ----------

const featuredGrid = document.querySelector('#featured-grid');

async function showFeaturedProducts() {
  const skeletons = [];
  for (let i = 0; i < 3; i++) {
    const skeleton = document.createElement('li');
    skeleton.className = 'product-card is-skeleton';
    skeleton.setAttribute('aria-hidden', 'true');
    skeletons.push(skeleton);
  }
  featuredGrid.replaceChildren(...skeletons);
  featuredGrid.setAttribute('aria-busy', 'true');

  try {
    const products = await loadProducts();
    const featuredProducts = products.filter((product) => product.featured);
    featuredGrid.replaceChildren(...featuredProducts.map((product) => createProductCard(product, 'single')));
  } catch (error) {
    console.error(error);
    const errorItem = makeTextElement('li', 'shop__error', 'Ürünler şu an yüklenemedi. Ürünler sayfasından tekrar deneyebilirsin.');
    featuredGrid.replaceChildren(errorItem);
  } finally {
    featuredGrid.setAttribute('aria-busy', 'false');
  }
}

if (featuredGrid) {
  setupCardInteractions(featuredGrid);
  showFeaturedProducts();
}


// ---------- Sayaç ----------

function animateCounter(counter) {
  const target = Number(counter.dataset.target);
  const duration = 1800;
  const startTime = performance.now();

  function step(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = formatNumber(Math.round(target * eased));

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

const counters = document.querySelectorAll('.counter');

if (counters.length && !reducedMotionQuery.matches && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach((counter) => counterObserver.observe(counter));
}
