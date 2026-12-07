import { useEffect, useMemo, useState } from 'react';
import '../styles/Home.css';

const NAV_CATEGORIES = [
  {
    id: 'kampanjat',
    name: 'KAMPANJAT',
    highlight: true,
    columns: [
      {
        title: 'Ajankohtaiset diilit',
        viewAll: 'Katso kaikki kampanjat',
        items: [
          'Viikon tarjoukset',
          'Jäsentarjoukset (-20 €)',
          'Kreatiini + PWO -paketit',
          'Poistotuotteet',
        ],
      },
    ],
    visualCards: [
      { title: 'WHEY & KREATIINI', badge: '-25%', tone: 'lime' },
      { title: 'PRE-WORKOUT BUNDLE', badge: 'UUTUUS', tone: 'dark' },
    ],
  },
  {
    id: 'lihaskasvu',
    name: 'Lihaskasvu',
    columns: [
      {
        title: 'Voima & massa',
        viewAll: 'Katso lihaskasvutuotteet',
        items: ['Kreatiini', 'Heraproteiini (Whey)', 'Isolaatti', 'Massanlisääjät'],
      },
      {
        title: 'Palautuminen',
        viewAll: 'Katso palautuminen',
        items: ['EAA & BCAA', 'Glutamiini', 'Palautusjuomat'],
      },
    ],
    visualCards: [
      { title: 'KREATIINI', badge: 'SUOSITUIN', tone: 'light' },
      { title: 'WHEY PROTEIN', badge: 'PROTEIINI', tone: 'light' },
    ],
  },
  {
    id: 'energia',
    name: 'Energia',
    columns: [
      {
        title: 'Ennen treeniä',
        viewAll: 'Katso energiatuotteet',
        items: ['Pre-workout (PWO)', 'Kofeiinitabletit', 'Beeta-alaniini', 'Sitrulliini'],
      },
    ],
    visualCards: [
      { title: 'PRE-WORKOUT', badge: 'TEHOA', tone: 'lime' },
      { title: 'ENERGIAJUOMAT', badge: '0 SOKERIA', tone: 'light' },
    ],
  },
  {
    id: 'lisaravinteet',
    name: 'Lisäravinteet',
    columns: [
      {
        title: 'Hyvinvointi',
        viewAll: 'Katso kaikki lisäravinteet',
        items: ['Monivitamiinit', 'Omega-3', 'Magnesium & sinkki', 'D-vitamiini'],
      },
    ],
    visualCards: [
      { title: 'VITAMIINIT', badge: 'PERUS', tone: 'light' },
      { title: 'OMEGA-3', badge: 'TERVEYS', tone: 'light' },
    ],
  },
  { id: 'varusteet', name: 'Shakerit & Varusteet', columns: [], visualCards: [] },
  { id: 'patukat', name: 'Patukat & Välipalat', columns: [], visualCards: [] },
];

const FEATURED_CARDS = [
  { title: 'KREATIINI', subtitle: 'Voimaa & tehoa', badge: 'TOP', tone: 'lime', filter: 'Kreatiini' },
  { title: 'PRE-WORKOUT', subtitle: 'Fokus & energia', badge: 'PWO', tone: 'dark', filter: 'Pre-workout' },
  { title: 'SHEIKKERIT', subtitle: 'Treenikassiin', badge: 'VARUSTE', tone: 'light', filter: 'Shakerit & Varusteet' },
  { title: 'HERAPROTEIINI', subtitle: 'Palautumiseen', badge: 'WHEY', tone: 'light', filter: 'Heraproteiini' },
  { title: 'EAA & BCAA', subtitle: 'Treenin aikana', badge: 'AMINO', tone: 'light', filter: 'EAA & BCAA' },
  { title: 'PAKETIT', subtitle: 'Säästä enemmän', badge: 'DIILI', tone: 'lime', filter: 'KAMPANJAT' },
];

const normalizeProduct = (raw, index) => {
  const numericPrice =
      raw?.price !== undefined && raw?.price !== null && raw?.price !== ''
          ? Number(raw.price)
          : raw?.price_cents !== undefined && raw?.price_cents !== null
              ? Number(raw.price_cents) / 100
              : 0;

  const isActive =
      raw?.isActive === true ||
      raw?.isActive === 'true' ||
      raw?.is_active === 1 ||
      raw?.is_active === true ||
      raw?.isActive === undefined;

  return {
    id: raw?.id ?? `prod-${index}`,
    name: raw?.name ?? 'Nimetön tuote',
    description: raw?.description ?? '',
    sku: raw?.sku ?? '',
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    categoryId: raw?.categoryId ?? raw?.category_id ?? null,
    categoryName:
        raw?.categoryName ??
        raw?.category_name ??
        raw?.category?.name ??
        '',
    brandId: raw?.brandId ?? raw?.brand_id ?? null,
    brandName: raw?.brandName ?? raw?.brand_name ?? raw?.brand?.name ?? '',
    imageUrl: raw?.imageUrl ?? raw?.image_url ?? null,
    isActive,
  };
};

const formatEur = (value) => `${Number(value || 0).toFixed(2).replace('.', ',')} €`;

export default function Home() {
  const [currentView, setCurrentView] = useState('home'); // 'home' | 'products' | 'cart'
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  const [selectedSubFilter, setSelectedSubFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [favorites, setFavorites] = useState([]);
  const [cartItems, setCartItems] = useState([]);

  // Väliaikainen testidata ilman tietokantaa (poista ja käytä getProducts() kun tietokanta on käytössä)
  const fetchLiveProducts = async () => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const mockProducts = [
        {
          id: 1,
          name: '100% Creatine Monohydrate 500g',
          description: 'Mikronisoitu kreatiinimonohydraatti voimaan ja tehoon.',
          sku: 'AKT-CRE-500',
          price: 19.9,
          categoryName: 'Kreatiini',
          brandName: 'Aktiivi',
          isActive: true,
        },
        {
          id: 2,
          name: 'Whey Protein Isolate 900g',
          description: 'Nopeasti imeytyvä heraproteiini-isolaatti palautumiseen.',
          sku: 'AKT-WHEY-900',
          price: 34.9,
          categoryName: 'Heraproteiini (Whey)',
          brandName: 'Aktiivi',
          isActive: true,
        },
        {
          id: 3,
          name: 'Pre-Workout Surge 300g',
          description: 'Energiaa ja keskittymistä ennen treeniä.',
          sku: 'AKT-PWO-300',
          price: 27.5,
          categoryName: 'Pre-workout (PWO)',
          brandName: 'Aktiivi',
          isActive: true,
        },
        {
          id: 4,
          name: 'Aktiivi Pro Shaker 700ml',
          description: 'Tiivis treenishakeri selkeällä mitta-asteikolla.',
          sku: 'AKT-SHK-700',
          price: 9.9,
          categoryName: 'Shakerit & Varusteet',
          brandName: 'Aktiivi',
          isActive: true,
        },
      ];

      const activeOnly = mockProducts
          .map(normalizeProduct)
          .filter((item) => item.isActive);
      setProducts(activeOnly);
    } catch (err) {
      setProducts([]);
      setProductsError(err?.message || 'Tuotteiden lataaminen epäonnistui');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchLiveProducts();
  }, []);

  const openProductsView = (categoryLabel = '', subLabel = '') => {
    setSelectedCategoryFilter(categoryLabel);
    setSelectedSubFilter(subLabel);
    setCurrentView('products');
    setActiveCategory(null);
  };

  const openHomeView = () => {
    setSelectedCategoryFilter('');
    setSelectedSubFilter('');
    setSearchQuery('');
    setCurrentView('home');
    setActiveCategory(null);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentView('products');
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((row) => row.id === product.id);
      if (existing) {
        return prev.map((row) =>
            row.id === product.id ? { ...row, quantity: row.quantity + 1 } : row
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity: 1,
        },
      ];
    });
  };

  const updateCartQuantity = (productId, delta) => {
    setCartItems((prev) =>
        prev
            .map((row) =>
                row.id === productId ? { ...row, quantity: row.quantity + delta } : row
            )
            .filter((row) => row.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((row) => row.id !== productId));
  };

  const cartCount = useMemo(
      () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
      [cartItems]
  );

  const cartTotal = useMemo(
      () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeFilter = (selectedSubFilter || selectedCategoryFilter || '').toLowerCase();

    return products.filter((prod) => {
      if (activeFilter === 'suosikit') {
        return favorites.includes(prod.id);
      }

      const haystack = [
        prod.name,
        prod.description,
        prod.categoryName,
        prod.brandName,
        prod.sku,
      ]
          .join(' ')
          .toLowerCase();

      const matchesQuery = !q || haystack.includes(q);
      const matchesFilter =
          !activeFilter ||
          activeFilter === 'kaikki' ||
          activeFilter === 'kaikki tuotteet' ||
          haystack.includes(activeFilter);

      return matchesQuery && matchesFilter;
    });
  }, [products, searchQuery, selectedCategoryFilter, selectedSubFilter, favorites]);

  const selectedCategoryDropdown = NAV_CATEGORIES.find(
      (cat) => cat.id === activeCategory && (cat.columns.length > 0 || cat.visualCards.length > 0)
  );

  return (
      <div className="page-shell" onMouseLeave={() => setActiveCategory(null)}>
        <div className="top-trust-bar">
          <div className="container trust-inner">
            <span>AKTIIVI — KREATIINIT, PRE-WORKOUT JA TREENIVARUSTEET</span>
            <div className="trust-links">
              <button
                  type="button"
                  className="link-reset-btn"
                  onClick={() => openProductsView('KAMPANJAT', 'Viikon tarjoukset')}
              >
                Kampanjat
              </button>
              <button
                  type="button"
                  className="link-reset-btn"
                  onClick={() => openProductsView('Kaikki tuotteet')}
              >
                Kaikki tuotteet
              </button>
              <button
                  type="button"
                  className="link-reset-btn"
                  onClick={() => setCurrentView('cart')}
              >
                Ostoskori ({cartCount})
              </button>
            </div>
          </div>
        </div>

        <header className="main-header">
          <div className="container header-row">
            <button
                type="button"
                className="brand-logo logo-btn"
                onClick={openHomeView}
            >
              <span className="brand-mark">A</span>
              <span className="brand-text">
              <strong>AKTIIVI</strong>
              <small>SPORTS &amp; NUTRITION</small>
            </span>
            </button>

            <form className="header-search" onSubmit={handleSearch}>
              <span className="search-loupe" aria-hidden="true">🔍</span>
              <input
                  type="text"
                  placeholder="Etsi Aktiivista (esim. kreatiini, pre-workout, whey)"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim() && currentView !== 'products') {
                      setCurrentView('products');
                    }
                  }}
              />
            </form>

            <div className="header-tools">
              <button type="button" className="tool-btn">
                <span aria-hidden="true">👤</span>
                <span>Kirjaudu</span>
              </button>

              <button
                  type="button"
                  className="tool-btn icon-only"
                  onClick={() => openProductsView('Suosikit')}
                  title="Suosikit"
                  aria-label="Suosikit"
              >
                <span className="tool-icon" aria-hidden="true">♡</span>
                {favorites.length > 0 && <span className="mini-pill">{favorites.length}</span>}
              </button>

              <button
                  type="button"
                  className="tool-btn icon-only"
                  onClick={() => setCurrentView('cart')}
                  title="Ostoskori"
                  aria-label="Ostoskori"
              >
                <span className="tool-icon" aria-hidden="true">🛒</span>
                <span className="cart-counter">{cartCount}</span>
              </button>
            </div>
          </div>

          <nav className="nav-strip" aria-label="Tuotekategoriat">
            <div className="container nav-items">
              {NAV_CATEGORIES.map((cat) => (
                  <button
                      key={cat.id}
                      type="button"
                      className={`nav-cat-btn ${cat.highlight ? 'nav-cat-highlight' : ''} ${
                          activeCategory === cat.id ? 'is-open' : ''
                      }`}
                      onMouseEnter={() => setActiveCategory(cat.id)}
                      onClick={() => openProductsView(cat.name)}
                  >
                    {cat.name}
                  </button>
              ))}
            </div>
          </nav>

          {selectedCategoryDropdown && (
              <div className="dropdown-panel">
                <div className="container dropdown-grid">
                  <div className="dropdown-links-col">
                    {selectedCategoryDropdown.columns.map((col) => (
                        <div key={col.title} className="link-group">
                          <h4>{col.title}</h4>
                          <button
                              type="button"
                              className="group-all link-reset-btn"
                              onClick={() => openProductsView(selectedCategoryDropdown.name, col.title)}
                          >
                            {col.viewAll} &rsaquo;
                          </button>
                          <ul>
                            {col.items.map((item) => (
                                <li key={item}>
                                  <button
                                      type="button"
                                      className="link-reset-btn"
                                      onClick={() =>
                                          openProductsView(selectedCategoryDropdown.name, item)
                                      }
                                  >
                                    {item}
                                  </button>
                                </li>
                            ))}
                          </ul>
                        </div>
                    ))}
                  </div>

                  {selectedCategoryDropdown.visualCards.length > 0 && (
                      <div className="dropdown-cards-col">
                        {selectedCategoryDropdown.visualCards.map((card) => (
                            <button
                                key={card.title}
                                type="button"
                                className={`visual-tile tile-${card.tone} tile-btn`}
                                onClick={() =>
                                    openProductsView(selectedCategoryDropdown.name, card.title)
                                }
                            >
                              <span className="tile-tag">{card.badge}</span>
                              <strong>{card.title}</strong>
                            </button>
                        ))}
                      </div>
                  )}
                </div>
              </div>
          )}
        </header>

        <div className="announcement-bar">
          <div className="container">
            AKTIIVI TREENIVIIKKO &amp; LOYALTY-PISTEET KÄYNNISSÄ —{' '}
            <button
                type="button"
                className="link-reset-btn inline-link"
                onClick={() => openProductsView('KAMPANJAT')}
            >
              Katso diilit
            </button>
          </div>
        </div>

        {/* Yläreunan klikattava seurantapolku */}
        {currentView !== 'home' && (
            <div className="breadcrumb-bar">
              <div className="container breadcrumb-inner">
                <button type="button" className="breadcrumb-link" onClick={openHomeView}>
                  Etusivu
                </button>
                <span className="breadcrumb-sep">&rsaquo;</span>
                {currentView === 'cart' ? (
                    <span className="breadcrumb-current">Ostoskori</span>
                ) : (
                    <>
                      <button
                          type="button"
                          className="breadcrumb-link"
                          onClick={() => openProductsView('Kaikki tuotteet', '')}
                      >
                        Tuotteet
                      </button>
                      {selectedCategoryFilter && (
                          <>
                            <span className="breadcrumb-sep">&rsaquo;</span>
                            <button
                                type="button"
                                className="breadcrumb-link"
                                onClick={() => openProductsView(selectedCategoryFilter, '')}
                            >
                              {selectedCategoryFilter}
                            </button>
                          </>
                      )}
                      {selectedSubFilter && (
                          <>
                            <span className="breadcrumb-sep">&rsaquo;</span>
                            <span className="breadcrumb-current">{selectedSubFilter}</span>
                          </>
                      )}
                    </>
                )}
              </div>
            </div>
        )}

        <main className="container content-area">
          {currentView === 'home' && (
              <>
                <section className="promo-hero">
                  <article className="hero-panel panel-dark">
                    <span className="tag-lime">AKTIIVI JÄSENTARJOUS!</span>
                    <h2>
                      <span className="text-red">20€</span> bonuskuponki
                    </h2>
                    <p>jokaisesta 100€ ostoksesta + kerää loyalty-pisteitä</p>
                    <button
                        type="button"
                        className="btn-light"
                        onClick={() => openProductsView('Kaikki tuotteet')}
                    >
                      Ostoksille &rarr;
                    </button>
                  </article>

                  <article className="hero-panel panel-accent">
                    <span className="tag-lime">VIIKON DIILI</span>
                    <h3>100% Creatine Monohydrate 500g</h3>
                    <div className="price-line">
                      <span className="price-now">19,90€</span>
                      <span className="price-off">-33%</span>
                      <span className="price-was">Aiempi hinta 29,90€</span>
                    </div>
                    <button
                        type="button"
                        className="btn-light"
                        onClick={() => openProductsView('Kreatiini')}
                    >
                      Osta tästä &rarr;
                    </button>
                  </article>
                </section>

                <section className="showcase-section" aria-label="Suositut kategoriat">
                  <div className="section-heading">
                    <h2>Suositut tuoteryhmät Aktiivissa</h2>
                    <button
                        type="button"
                        className="link-reset-btn"
                        onClick={() => openProductsView('Kaikki tuotteet')}
                    >
                      Katso kaikki tuotteet &rsaquo;
                    </button>
                  </div>

                  <div className="showcase-grid">
                    {FEATURED_CARDS.map((card) => (
                        <button
                            key={card.title}
                            type="button"
                            className={`showcase-card card-${card.tone} card-btn`}
                            onClick={() => openProductsView(card.title, card.filter)}
                        >
                          <span className="card-chip">{card.badge}</span>
                          <strong>{card.title}</strong>
                          <span>{card.subtitle}</span>
                        </button>
                    ))}
                  </div>
                </section>
              </>
          )}

          {currentView === 'products' && (
              <section className="products-view" aria-label="Tuotteet">
                <div className="section-heading">
                  <div>
                    <h2>
                      {selectedSubFilter || selectedCategoryFilter || 'Kaikki tuotteet'}
                    </h2>
                    <p className="muted-subtitle">
                      {loadingProducts
                          ? 'Haetaan tuotteita...'
                          : `${filteredProducts.length} tuotetta löytyi`}
                    </p>
                  </div>
                  <div className="products-actions">
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={fetchLiveProducts}
                    >
                      Päivitä lista
                    </button>
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={openHomeView}
                    >
                      Takaisin etusivulle
                    </button>
                  </div>
                </div>

                {productsError && (
                    <div className="status-box error-box">
                      <p>{productsError}</p>
                      <button type="button" className="secondary-btn" onClick={fetchLiveProducts}>
                        Yritä uudelleen
                      </button>
                    </div>
                )}

                {!loadingProducts && !productsError && filteredProducts.length === 0 && (
                    <div className="status-box">
                      <p>
                        Hakua tai suodatinta vastaavia tuotteita ei löytynyt.
                      </p>
                      <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => openProductsView('Kaikki tuotteet', '')}
                      >
                        Näytä kaikki tuotteet
                      </button>
                    </div>
                )}

                <div className="live-products-grid">
                  {filteredProducts.map((product) => {
                    const isFav = favorites.includes(product.id);
                    return (
                        <article key={product.id} className="product-card">
                          <div className="product-thumb">
                            {product.imageUrl ? (
                                <img src={product.imageUrl} alt={product.name} />
                            ) : (
                                <div className="product-placeholder-img">
                                  <span>{product.categoryName || product.sku || 'AKTIIVI'}</span>
                                </div>
                            )}
                          </div>

                          <div className="product-body">
                            <div className="product-meta">
                              {product.brandName && <span>{product.brandName}</span>}
                              {product.categoryName && <span>{product.categoryName}</span>}
                              {product.sku && <span>SKU: {product.sku}</span>}
                            </div>

                            <h3>{product.name}</h3>
                            {product.description && (
                                <p className="product-desc">{product.description}</p>
                            )}

                            <div className="product-footer">
                              <strong className="product-price">{formatEur(product.price)}</strong>

                              <div className="product-card-btns">
                                <button
                                    type="button"
                                    className={`fav-btn ${isFav ? 'is-fav' : ''}`}
                                    onClick={() => toggleFavorite(product.id)}
                                    aria-label="Lisää suosikkeihin"
                                >
                                  {isFav ? '♥' : '♡'}
                                </button>
                                <button
                                    type="button"
                                    className="primary-btn"
                                    onClick={() => addToCart(product)}
                                >
                                  Lisää koriin
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                    );
                  })}
                </div>
              </section>
          )}

          {currentView === 'cart' && (
              <section className="cart-view" aria-label="Ostoskori">
                <div className="section-heading">
                  <h2>Ostoskori</h2>
                  <button type="button" className="secondary-btn" onClick={openHomeView}>
                    Jatka ostoksia
                  </button>
                </div>

                {cartItems.length === 0 ? (
                    <div className="status-box">
                      <p>Ostoskorisi on vielä tyhjä.</p>
                      <button
                          type="button"
                          className="primary-btn"
                          onClick={() => openProductsView('Kaikki tuotteet')}
                      >
                        Selaa tuotteita
                      </button>
                    </div>
                ) : (
                    <div className="cart-layout">
                      <div className="cart-items-list">
                        {cartItems.map((item) => (
                            <div key={item.id} className="cart-item-row">
                              <div className="cart-item-info">
                                <strong>{item.name}</strong>
                                {item.sku && <small>SKU: {item.sku}</small>}
                                <span>{formatEur(item.price)} / kpl</span>
                              </div>

                              <div className="cart-item-controls">
                                <button
                                    type="button"
                                    className="qty-btn"
                                    onClick={() => updateCartQuantity(item.id, -1)}
                                >
                                  -
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                    type="button"
                                    className="qty-btn"
                                    onClick={() => updateCartQuantity(item.id, 1)}
                                >
                                  +
                                </button>
                                <strong className="row-total">
                                  {formatEur(item.price * item.quantity)}
                                </strong>
                                <button
                                    type="button"
                                    className="remove-btn"
                                    onClick={() => removeFromCart(item.id)}
                                >
                                  Poista
                                </button>
                              </div>
                            </div>
                        ))}
                      </div>

                      <aside className="cart-summary">
                        <h3>Yhteenveto</h3>
                        <div className="summary-line">
                          <span>Tuotteita yhteensä</span>
                          <strong>{cartCount} kpl</strong>
                        </div>
                        <div className="summary-line">
                          <span>Loppusumma</span>
                          <strong>{formatEur(cartTotal)}</strong>
                        </div>
                        <button
                            type="button"
                            className="primary-btn full-width"
                            onClick={() => openProductsView('Kaikki tuotteet')}
                        >
                          Siirry kassalle
                        </button>
                      </aside>
                    </div>
                )}
              </section>
          )}
        </main>
      </div>
  );
}
