// Ürün verisi, ürün kartları ve favoriler.
// Hem ürünler sayfası hem ana sayfa bu dosyayı kullanıyor.

const PRODUCTS_URL = 'data/products.json';
const FAVORITES_KEY = 'irun-favorites';

let productsCache = null;


// ---------- Veri ----------

async function loadProducts() {
  if (productsCache) return productsCache;

  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) {
    throw new Error('Ürünler alınamadı (HTTP ' + response.status + ')');
  }

  productsCache = await response.json();
  return productsCache;
}

function formatNumber(value) {
  return value.toLocaleString('tr-TR');
}

// "/ şişe", "/ 6'lı koli" gibi fiyat bilgisini pakete göre hesaplar
function getPriceInfo(product, pack) {
  if (product.sixPackPrice === null) {
    return { value: product.price, unit: "/ 12'li kasa", saving: null };
  }

  if (pack === 'six') {
    const normalTotal = product.price * 6;
    const saving = Math.round(((normalTotal - product.sixPackPrice) / normalTotal) * 100);
    return { value: product.sixPackPrice, unit: "/ 6'lı koli", saving: saving };
  }

  return { value: product.price, unit: '/ şişe', saving: null };
}


// ---------- Favoriler (localStorage) ----------

function getFavorites() {
  try {
    const saved = JSON.parse(readStorage(FAVORITES_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function isFavorite(productId) {
  return getFavorites().includes(productId);
}

function toggleFavorite(productId) {
  const favorites = getFavorites();
  const index = favorites.indexOf(productId);

  if (index === -1) {
    favorites.push(productId);
  } else {
    favorites.splice(index, 1);
  }

  writeStorage(FAVORITES_KEY, JSON.stringify(favorites));
  updateFavoriteCounters();
  return index === -1;
}

function updateFavoriteCounters() {
  const count = getFavorites().length;
  document.querySelectorAll('.fav-count').forEach((element) => {
    element.textContent = count;
  });
}


// ---------- Dönen rakamlar (fiyat değişince makara gibi döner) ----------

function createDigitReel() {
  const reel = document.createElement('span');
  reel.className = 'reel';

  const strip = document.createElement('span');
  strip.className = 'reel__strip';

  for (let digit = 0; digit <= 9; digit++) {
    const digitElement = document.createElement('span');
    digitElement.textContent = digit;
    strip.append(digitElement);
  }

  reel.append(strip);
  return reel;
}

function setRollingNumber(container, value) {
  const digits = String(value).split('');

  // basamak sayısı değiştiyse makaraları baştan kur
  if (container.children.length !== digits.length) {
    container.replaceChildren();
    digits.forEach((digit, index) => {
      const reel = createDigitReel();
      reel.style.setProperty('--i', index);
      container.append(reel);
    });
  }

  // yeni makaralar 0'dan dönmeye başlasın diye bir kare bekliyoruz
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      digits.forEach((digit, index) => {
        container.children[index].style.setProperty('--digit', digit);
      });
    });
  });
}


// ---------- Ürün kartı ----------

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// fotoğraf yoksa ya da yüklenemezse CSS ile çizilmiş şişe gösterilir
function createBottleDrawing(product) {
  const bottle = makeElement('div', 'bottle');
  if (product.id === 'mini') bottle.classList.add('bottle--mini');

  const cap = makeElement('span', 'bottle__cap');
  const body = makeElement('span', 'bottle__body');
  const label = makeElement('span', 'bottle__label', 'I RUN');

  body.append(label);
  bottle.append(cap, body);
  bottle.setAttribute('aria-hidden', 'true');
  return bottle;
}

function createProductMedia(product) {
  const media = makeElement('div', 'product-card__media');

  const image = document.createElement('img');
  image.src = product.image;
  image.alt = product.name + ' şişesi, ' + product.volume;
  image.loading = 'lazy';
  image.width = 800;
  image.height = 1000;

  image.addEventListener('error', () => {
    image.replaceWith(createBottleDrawing(product));
  });

  media.append(image);

  if (product.badge) {
    media.append(makeElement('span', 'product-card__badge', product.badge));
  }

  const favoriteButton = makeElement('button', 'fav-btn');
  favoriteButton.type = 'button';
  favoriteButton.dataset.productId = product.id;
  favoriteButton.setAttribute('aria-pressed', String(isFavorite(product.id)));
  favoriteButton.setAttribute('aria-label', product.name + ' favorilerime ekle');
  favoriteButton.append(makeElement('span', 'fav-btn__heart'));
  media.append(favoriteButton);

  return media;
}

function createPriceBlock(product, pack) {
  const priceInfo = getPriceInfo(product, pack);

  const price = makeElement('p', 'price');
  const digits = makeElement('span', 'price__digits');
  digits.setAttribute('aria-hidden', 'true');
  const currency = makeElement('span', 'price__currency', '₺');
  currency.setAttribute('aria-hidden', 'true');
  const spoken = makeElement('span', 'visually-hidden price__spoken');
  const unit = makeElement('span', 'price__unit', priceInfo.unit);
  const saving = makeElement('span', 'price__saving');

  price.append(digits, currency, spoken, unit, saving);
  updatePriceBlock(price, product, pack);
  return price;
}

function updatePriceBlock(price, product, pack) {
  const priceInfo = getPriceInfo(product, pack);

  setRollingNumber(price.querySelector('.price__digits'), priceInfo.value);
  price.querySelector('.price__spoken').textContent = priceInfo.value + ' lira';
  price.querySelector('.price__unit').textContent = priceInfo.unit;

  const saving = price.querySelector('.price__saving');
  saving.textContent = priceInfo.saving ? '%' + priceInfo.saving + ' tasarruf' : '';
  saving.hidden = !priceInfo.saving;
}

function createNutritionList(product) {
  const list = makeElement('dl', 'nutrition');
  const rows = [
    ['Enerji', formatNumber(product.nutrition.kcal) + ' kcal'],
    ['Protein', formatNumber(product.nutrition.protein) + ' g'],
    ['Yağ', formatNumber(product.nutrition.fat) + ' g'],
    ['Tuz', formatNumber(product.nutrition.salt) + ' g']
  ];

  rows.forEach(([name, value]) => {
    const row = makeElement('div', 'nutrition__row');
    row.append(makeElement('dt', '', name), makeElement('dd', '', value));
    list.append(row);
  });

  return list;
}

function createProductCard(product, pack) {
  const card = makeElement('li', 'product-card product-card--' + product.color);
  card.dataset.productId = product.id;
  card.style.viewTransitionName = 'product-' + product.id;

  const inner = makeElement('article', 'product-card__inner');
  inner.setAttribute('aria-labelledby', 'product-name-' + product.id);

  // ön yüz
  const front = makeElement('div', 'product-card__face product-card__front');
  const body = makeElement('div', 'product-card__body');
  const meta = makeElement('p', 'product-card__meta', product.category + ' · ' + product.volume);
  const name = makeElement('h3', 'product-card__name', product.name);
  name.id = 'product-name-' + product.id;
  const description = makeElement('p', 'product-card__desc', product.description);

  const footer = makeElement('div', 'product-card__footer');
  const flipButton = makeElement('button', 'flip-btn', 'Besin değerleri');
  flipButton.type = 'button';
  footer.append(createPriceBlock(product, pack), flipButton);

  body.append(meta, name, description, footer);
  front.append(createProductMedia(product), body);

  // arka yüz
  const back = makeElement('div', 'product-card__face product-card__back');
  back.inert = true;
  const backTitle = makeElement('h4', 'product-card__back-title', 'Besin değerleri');
  const per = makeElement('p', 'product-card__per', 'Şişe başına (' + (product.id === 'mini' ? '200' : '330') + ' ml)');
  const backButton = makeElement('button', 'flip-btn flip-btn--back', 'Öne dön');
  backButton.type = 'button';
  back.append(backTitle, per, createNutritionList(product), backButton);

  inner.append(front, back);
  card.append(inner);
  return card;
}

function setCardFlipped(card, isFlipped) {
  card.classList.toggle('is-flipped', isFlipped);
  card.querySelector('.product-card__front').inert = isFlipped;
  card.querySelector('.product-card__back').inert = !isFlipped;

  // odak kaybolmasın diye görünen yüzdeki butona taşıyoruz
  const visibleButton = card.querySelector(isFlipped ? '.flip-btn--back' : '.product-card__front .flip-btn');
  visibleButton.focus();
}

// kartlardaki tıklamaları tek bir dinleyiciyle yakalıyoruz
function setupCardInteractions(container, onFavoriteChange) {
  container.addEventListener('click', (event) => {
    const favoriteButton = event.target.closest('.fav-btn');
    if (favoriteButton) {
      const nowFavorite = toggleFavorite(favoriteButton.dataset.productId);
      favoriteButton.setAttribute('aria-pressed', String(nowFavorite));
      favoriteButton.classList.remove('is-popping');
      favoriteButton.offsetWidth; // animasyonu yeniden başlatmak için
      favoriteButton.classList.add('is-popping');
      if (onFavoriteChange) onFavoriteChange();
      return;
    }

    const flipButton = event.target.closest('.flip-btn');
    if (flipButton) {
      const card = flipButton.closest('.product-card');
      setCardFlipped(card, !card.classList.contains('is-flipped'));
    }
  });

  container.addEventListener('animationend', (event) => {
    if (event.target.classList.contains('is-popping')) {
      event.target.classList.remove('is-popping');
    }
  });
}

updateFavoriteCounters();
