// Ürünler sayfası: yükleme, arama, kategori, sıralama, paket ve favori filtresi

const productGrid = document.querySelector('#product-grid');
const shopStatus = document.querySelector('#shop-status');
const searchInput = document.querySelector('#search-input');
const filterTabs = document.querySelector('.filter-tabs');
const sortSelect = document.querySelector('#sort-select');
const packButtons = document.querySelectorAll('[data-pack]');
const favoritesFilterButton = document.querySelector('.fav-filter');

const shopState = {
  search: '',
  category: 'all',
  sort: 'featured',
  pack: 'single',
  onlyFavorites: false
};

let allProducts = [];
const cardsById = new Map();


// ---------- Yardımcılar ----------

// "köpük" yazan da "kopuk" yazan da bulsun
function normalizeText(text) {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .trim();
}

function matchesSearch(product, searchTerm) {
  if (!searchTerm) return true;

  const searchableText = normalizeText(
    [product.name, product.category, product.description, ...product.keywords].join(' ')
  );
  return searchableText.includes(searchTerm);
}

function getVisibleProducts() {
  const searchTerm = normalizeText(shopState.search);
  const favorites = getFavorites();

  const visibleProducts = allProducts.filter((product) => {
    const categoryOk = shopState.category === 'all' || product.category === shopState.category;
    const favoriteOk = !shopState.onlyFavorites || favorites.includes(product.id);
    return categoryOk && favoriteOk && matchesSearch(product, searchTerm);
  });

  const priceOf = (product) => getPriceInfo(product, shopState.pack).value;

  if (shopState.sort === 'price-asc') {
    visibleProducts.sort((a, b) => priceOf(a) - priceOf(b));
  } else if (shopState.sort === 'price-desc') {
    visibleProducts.sort((a, b) => priceOf(b) - priceOf(a));
  } else if (shopState.sort === 'protein-desc') {
    visibleProducts.sort((a, b) => b.nutrition.protein - a.nutrition.protein);
  } else {
    visibleProducts.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return visibleProducts;
}


// ---------- Ekrana basma ----------

const emptyState = document.createElement('div');
emptyState.className = 'shop__empty';
emptyState.hidden = true;

const emptyText = document.createElement('p');
const clearFiltersButton = document.createElement('button');
clearFiltersButton.type = 'button';
clearFiltersButton.className = 'btn btn--sun';
clearFiltersButton.textContent = 'Filtreleri temizle';
emptyState.append(emptyText, clearFiltersButton);
productGrid.after(emptyState);

function updateStatus(count) {
  // kullanıcının yazdığı metin textContent ile basılıyor, HTML olarak yorumlanmıyor
  if (count === 0) {
    shopStatus.textContent = 'Sonuç yok.';
    if (shopState.onlyFavorites && getFavorites().length === 0) {
      emptyText.textContent = 'Henüz favorin yok. Beğendiğin şişenin kalbine dokunman yeterli.';
    } else if (shopState.search) {
      emptyText.textContent = '"' + shopState.search + '" ile eşleşen bir ayran bulamadık.';
    } else {
      emptyText.textContent = 'Bu filtrelere uyan bir ürün yok.';
    }
    return;
  }

  if (shopState.search) {
    shopStatus.textContent = '"' + shopState.search + '" için ' + count + ' sonuç';
  } else {
    shopStatus.textContent = count + ' ürün gösteriliyor';
  }
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();

  const updateGrid = () => {
    productGrid.replaceChildren(...visibleProducts.map((product) => cardsById.get(product.id)));
    emptyState.hidden = visibleProducts.length > 0;
    updateStatus(visibleProducts.length);
  };

  // destekleyen tarayıcılarda kartlar yeni yerlerine kayarak geçiyor
  const canAnimate = document.startViewTransition &&
    !reducedMotionQuery.matches &&
    document.visibilityState === 'visible';

  if (canAnimate) {
    const transition = document.startViewTransition(updateGrid);
    // hızlı yazarken önceki geçiş iptal olabilir, bu bir hata değil
    transition.ready.catch(() => {});
  } else {
    updateGrid();
  }
}

function showLoading() {
  shopStatus.textContent = 'Ürünler yükleniyor…';
  productGrid.setAttribute('aria-busy', 'true');

  const skeletonCards = [];
  for (let i = 0; i < 6; i++) {
    const skeleton = document.createElement('li');
    skeleton.className = 'product-card is-skeleton';
    skeleton.setAttribute('aria-hidden', 'true');
    skeletonCards.push(skeleton);
  }
  productGrid.replaceChildren(...skeletonCards);
}

function showError() {
  productGrid.replaceChildren();
  productGrid.setAttribute('aria-busy', 'false');
  shopStatus.textContent = 'Ürünler yüklenemedi.';

  const errorBox = document.createElement('div');
  errorBox.className = 'shop__error';

  const errorText = document.createElement('p');
  errorText.textContent = 'Rafı getirirken bir şeyler ters gitti. Bağlantını kontrol edip tekrar dener misin?';

  const retryButton = document.createElement('button');
  retryButton.type = 'button';
  retryButton.className = 'btn btn--cobalt';
  retryButton.textContent = 'Tekrar dene';
  retryButton.addEventListener('click', () => {
    errorBox.remove();
    initShop();
  });

  errorBox.append(errorText, retryButton);
  productGrid.after(errorBox);
}


// ---------- Kategori sekmelerinin altındaki kayan ışık ----------

const tabBeam = document.createElement('span');
tabBeam.className = 'filter-tabs__beam';
tabBeam.setAttribute('aria-hidden', 'true');
filterTabs.prepend(tabBeam);
filterTabs.classList.add('has-beam');

function moveTabBeam() {
  const activeTab = filterTabs.querySelector('[aria-pressed="true"]');
  tabBeam.style.width = activeTab.offsetWidth + 'px';
  tabBeam.style.height = activeTab.offsetHeight + 'px';
  tabBeam.style.translate = activeTab.offsetLeft + 'px ' + activeTab.offsetTop + 'px';
}

new ResizeObserver(moveTabBeam).observe(filterTabs);
document.fonts.ready.then(() => {
  moveTabBeam();
  // ilk yerleşimden sonra geçiş animasyonunu açıyoruz
  requestAnimationFrame(() => tabBeam.classList.add('is-ready'));
});

function selectCategory(category) {
  const targetTab = filterTabs.querySelector('[data-category="' + category + '"]');
  if (!targetTab) return;

  filterTabs.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.setAttribute('aria-pressed', String(tab === targetTab));
  });
  shopState.category = category;
  moveTabBeam();

  // seçilen kategori adres çubuğunda da dursun (paylaşılabilsin)
  const url = new URL(window.location.href);
  if (category === 'all') {
    url.searchParams.delete('kategori');
  } else {
    url.searchParams.set('kategori', category);
  }
  history.replaceState(null, '', url);
}


// ---------- Olaylar ----------

let searchTimer = null;

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    shopState.search = searchInput.value.trim();
    renderProducts();
  }, 180);
});

filterTabs.addEventListener('click', (event) => {
  const tab = event.target.closest('.filter-tab');
  if (!tab || tab.getAttribute('aria-pressed') === 'true') return;

  selectCategory(tab.dataset.category);
  renderProducts();
});

sortSelect.addEventListener('change', () => {
  shopState.sort = sortSelect.value;
  renderProducts();
});

packButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (shopState.pack === button.dataset.pack) return;

    shopState.pack = button.dataset.pack;
    packButtons.forEach((other) => {
      other.setAttribute('aria-pressed', String(other === button));
    });

    // fiyatlar kartın içinde yerinde döner
    allProducts.forEach((product) => {
      const card = cardsById.get(product.id);
      updatePriceBlock(card.querySelector('.price'), product, shopState.pack);
    });

    if (shopState.sort.startsWith('price')) {
      renderProducts();
    }
  });
});

favoritesFilterButton.addEventListener('click', () => {
  shopState.onlyFavorites = !shopState.onlyFavorites;
  favoritesFilterButton.setAttribute('aria-pressed', String(shopState.onlyFavorites));
  renderProducts();
});

clearFiltersButton.addEventListener('click', () => {
  searchInput.value = '';
  shopState.search = '';
  shopState.onlyFavorites = false;
  favoritesFilterButton.setAttribute('aria-pressed', 'false');
  selectCategory('all');
  renderProducts();
  searchInput.focus();
});

setupCardInteractions(productGrid, () => {
  // favori filtresi açıkken kalbi kaldırılan ürün listeden çıksın
  if (shopState.onlyFavorites) {
    renderProducts();
  }
});


// ---------- Başlangıç ----------

async function initShop() {
  showLoading();

  try {
    allProducts = await loadProducts();

    allProducts.forEach((product) => {
      if (!cardsById.has(product.id)) {
        cardsById.set(product.id, createProductCard(product, shopState.pack));
      }
    });

    productGrid.setAttribute('aria-busy', 'false');
    renderProducts();
  } catch (error) {
    console.error(error);
    showError();
  }
}

const categoryFromUrl = new URLSearchParams(window.location.search).get('kategori');
if (categoryFromUrl) {
  selectCategory(categoryFromUrl);
}

initShop();
