import PostiPickupMap from "../components/PostiPickupMap.jsx";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getProducts } from "../services/productApi.js";
import { createOrder } from "../services/orderApi.js";
import {
  getSavedUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/authApi.js";
import "../styles/Home.css";

const WAREHOUSE_INFO = {
  name: "Aktiivi Keskusvarasto",
  address: "Postimiehenkuja 1, 01530 Vantaa, Finland",
};

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    variantId: 1,
    name: "100% Creatine Monohydrate 500g",
    description: "Mikronisoitu kreatiinimonohydraatti voimaan ja tehoon.",
    sku: "AKT-CRE-500",
    priceCents: 1990,
    categoryName: "Kreatiini",
    brandName: "Aktiivi",
    isActive: 1,
    productIsActive: 1,
  },
  {
    id: 2,
    variantId: 2,
    name: "Whey Protein Isolate 900g",
    description: "Nopeasti imeytyvä heraproteiini-isolaatti palautumiseen.",
    sku: "AKT-WHEY-900",
    priceCents: 3490,
    categoryName: "Heraproteiini (Whey)",
    brandName: "Aktiivi",
    isActive: 1,
    productIsActive: 1,
  },
  {
    id: 3,
    variantId: 3,
    name: "Pre-Workout Surge 300g",
    description: "Energiaa ja keskittymistä ennen treeniä.",
    sku: "AKT-PWO-300",
    priceCents: 2750,
    categoryName: "Pre-workout (PWO)",
    brandName: "Aktiivi",
    isActive: 1,
    productIsActive: 1,
  },
  {
    id: 4,
    variantId: 4,
    name: "Aktiivi Pro Shaker 700ml",
    description: "Tiivis treenishakeri selkeällä mitta-asteikolla.",
    sku: "AKT-SHK-700",
    priceCents: 990,
    categoryName: "Shakerit & Varusteet",
    brandName: "Aktiivi",
    isActive: 1,
    productIsActive: 1,
  },
];

const NAV_CATEGORIES = [
  {
    id: "kampanjat",
    name: "KAMPANJAT",
    highlight: true,
    columns: [
      {
        title: "Ajankohtaiset diilit",
        viewAll: "Katso kaikki kampanjat",
        items: [
          "Viikon tarjoukset",
          "Jäsentarjoukset (-20 €)",
          "Kreatiini + PWO -paketit",
          "Poistotuotteet",
        ],
      },
    ],
    visualCards: [
      { title: "WHEY & KREATIINI", badge: "-25%", tone: "lime" },
      { title: "PRE-WORKOUT BUNDLE", badge: "UUTUUS", tone: "dark" },
    ],
  },
  {
    id: "lihaskasvu",
    name: "Lihaskasvu",
    columns: [
      {
        title: "Voima & massa",
        viewAll: "Katso lihaskasvutuotteet",
        items: [
          "Kreatiini",
          "Heraproteiini (Whey)",
          "Isolaatti",
          "Massanlisääjät",
        ],
      },
      {
        title: "Palautuminen",
        viewAll: "Katso palautuminen",
        items: ["EAA & BCAA", "Glutamiini", "Palautusjuomat"],
      },
    ],
    visualCards: [
      { title: "KREATIINI", badge: "SUOSITUIN", tone: "light" },
      { title: "WHEY PROTEIN", badge: "PROTEIINI", tone: "light" },
    ],
  },
  {
    id: "energia",
    name: "Energia",
    columns: [
      {
        title: "Ennen treeniä",
        viewAll: "Katso energiatuotteet",
        items: [
          "Pre-workout (PWO)",
          "Kofeiinitabletit",
          "Beeta-alaniini",
          "Sitrulliini",
        ],
      },
    ],
    visualCards: [
      { title: "PRE-WORKOUT", badge: "TEHOA", tone: "lime" },
      { title: "ENERGIAJUOMAT", badge: "0 SOKERIA", tone: "light" },
    ],
  },
  {
    id: "lisaravinteet",
    name: "Lisäravinteet",
    columns: [
      {
        title: "Hyvinvointi",
        viewAll: "Katso kaikki lisäravinteet",
        items: [
          "Monivitamiinit",
          "Omega-3",
          "Magnesium & sinkki",
          "D-vitamiini",
        ],
      },
    ],
    visualCards: [
      { title: "VITAMIINIT", badge: "PERUS", tone: "light" },
      { title: "OMEGA-3", badge: "TERVEYS", tone: "light" },
    ],
  },
  {
    id: "varusteet",
    name: "Shakerit & Varusteet",
    columns: [
      {
        title: "Juomapullot & Shakerit",
        viewAll: "Katso kaikki varusteet",
        items: [
          "Shakerit",
          "Juomapullot",
          "Treenikassit",
          "Vetoremmit & vyöt",
        ],
      },
    ],
    visualCards: [
      { title: "SHAKERIT", badge: "VARUSTE", tone: "light" },
      { title: "TREENIVARUSTEET", badge: "SUOSITTU", tone: "dark" },
    ],
  },
  {
    id: "patukat",
    name: "Patukat & Välipalat",
    columns: [
      {
        title: "Proteiinipatukat & juomat",
        viewAll: "Katso kaikki välipalat",
        items: [
          "Proteiinipatukat",
          "Energiajuomat",
          "Proteiinivanukkaat",
          "Pähkinät & välipalat",
        ],
      },
    ],
    visualCards: [
      { title: "PROTEIINIPATUKAT", badge: "VÄLIPALA", tone: "lime" },
      { title: "VALMISJUOMAT", badge: "NOPEA", tone: "light" },
    ],
  },
];

const FEATURED_CARDS = [
  {
    title: "KREATIINI",
    subtitle: "Voimaa & tehoa",
    badge: "TOP",
    tone: "lime",
    filter: "Kreatiini",
  },
  {
    title: "PRE-WORKOUT",
    subtitle: "Fokus & energia",
    badge: "PWO",
    tone: "dark",
    filter: "Pre-workout",
  },
  {
    title: "SHEIKKERIT",
    subtitle: "Treenikassiin",
    badge: "VARUSTE",
    tone: "light",
    filter: "Shakerit & Varusteet",
  },
  {
    title: "HERAPROTEIINI",
    subtitle: "Palautumiseen",
    badge: "WHEY",
    tone: "light",
    filter: "Heraproteiini",
  },
  {
    title: "EAA & BCAA",
    subtitle: "Treenin aikana",
    badge: "AMINO",
    tone: "light",
    filter: "EAA & BCAA",
  },
  {
    title: "PAKETIT",
    subtitle: "Säästä enemmän",
    badge: "DIILI",
    tone: "lime",
    filter: "KAMPANJAT",
  },
];

const SEARCH_ALIASES = {
  kreatiini: ["creatine", "monohydrate"],
  creatine: ["kreatiini"],
  heraproteiini: ["whey", "protein", "isolate", "isolaatti"],
  whey: ["heraproteiini", "proteiini"],
  shakerit: ["shaker", "sheikkeri", "bottle", "juomapullo"],
  patukat: ["bar", "bars", "patukka", "snack", "välipala"],
  lisäravinteet: ["vitamin", "vitamiini", "omega", "magnesium", "supplement"],
  energia: ["pre-workout", "pwo", "energy", "kofeiini", "caffeine"],
  lihaskasvu: ["kreatiini", "creatine", "whey", "heraproteiini", "mass", "eaa", "bcaa"],
};

const normalizeProduct = (raw) => {
  return {
    id: raw.variantId,
    productId: raw.id,
    variantId: raw.variantId,
    name: raw.name,
    description: raw.description ?? "",
    sku: raw.sku,
    price: Number(raw.priceCents) / 100,
    categoryId: raw.categoryId,
    categoryName: raw.categoryName ?? "",
    brandId: raw.brandId,
    brandName: raw.brandName ?? "",
    imageUrl: raw.imageUrl ?? null,
    isActive: Number(raw.isActive) === 1 && Number(raw.productIsActive) === 1,
  };
};

const formatEur = (value) =>
    `${Number(value || 0)
        .toFixed(2)
        .replace(".", ",")} €`;

export default function Home() {
  const [currentView, setCurrentView] = useState("home"); // 'home' | 'products' | 'cart' | 'checkout' | 'orderConfirmation' | 'auth'
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("");
  const [selectedSubFilter, setSelectedSubFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [favorites, setFavorites] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState(null);

  const [currentUser, setCurrentUser] = useState(() => getSavedUser());
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'register'
  const [authForm, setAuthForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");

  const [checkoutForm, setCheckoutForm] = useState(() => ({
    fullName: getSavedUser()?.fullName || "",
    email: getSavedUser()?.email || "",
    phone: "",
    streetAddress: "",
    postalCode: "",
    city: "",
    notes: "",
  }));
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const fetchLiveProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError("");
    try {
      const data = await getProducts();
      const list = Array.isArray(data) ? data : (data?.products ?? []);
      const activeOnly = list
          .map(normalizeProduct)
          .filter((item) => item.isActive);
      setProducts(activeOnly);
    } catch (err) {
      const fallbackActive = FALLBACK_PRODUCTS.map(normalizeProduct).filter(
          (item) => item.isActive,
      );
      setProducts(fallbackActive);
      setProductsError(
          `Back-endiin ei saatu yhteyttä (${err?.message || "palvelin ei vastaa"}). Näytetään väliaikaiset testituotteet.`,
      );
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveProducts();
  }, [fetchLiveProducts]);

  const openProductsView = (categoryLabel = "", subLabel = "") => {
    setSelectedCategoryFilter(categoryLabel);
    setSelectedSubFilter(subLabel);
    setCurrentView("products");
    setActiveCategory(null);
    fetchLiveProducts();
  };

  const openHomeView = () => {
    setSelectedCategoryFilter("");
    setSelectedSubFilter("");
    setSearchQuery("");
    setCurrentView("home");
    setActiveCategory(null);
  };

  const openAuthView = (mode = "login") => {
    setAuthMode(mode);
    setAuthError("");
    setAuthNotice("");
    setCurrentView("auth");
    setActiveCategory(null);
  };

  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthNotice("");
    setAuthLoading(true);

    try {
      const result =
          authMode === "register"
              ? await registerUser(authForm)
              : await loginUser(authForm);

      setCurrentUser(result.user);
      setCheckoutForm((prev) => ({
        ...prev,
        fullName: prev.fullName || result.user.fullName || "",
        email: prev.email || result.user.email || "",
      }));
      setAuthForm({ firstName: "", lastName: "", email: "", password: "" });
      setAuthNotice(`Kirjauduttu sisään käyttäjänä ${result.user.email}.`);
    } catch (err) {
      setAuthError(err?.message || "Kirjautuminen epäonnistui.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setAuthNotice("Olet kirjautunut ulos.");
    setAuthError("");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSelectedCategoryFilter("");
    setSelectedSubFilter("");
    setCurrentView("products");
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) =>
        prev.includes(productId)
            ? prev.filter((id) => id !== productId)
            : [...prev, productId],
    );
  };

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((row) => row.id === product.id);
      if (existing) {
        return prev.map((row) =>
            row.id === product.id ? { ...row, quantity: row.quantity + 1 } : row,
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
                row.id === productId
                    ? { ...row, quantity: row.quantity + delta }
                    : row,
            )
            .filter((row) => row.quantity > 0),
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((row) => row.id !== productId));
  };

  const cartCount = useMemo(
      () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
      [cartItems],
  );

  const cartTotal = useMemo(
      () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      [cartItems],
  );

  const shippingPrice = Math.round(cartTotal * 100) >= 7500 ? 0 : 5.90;
  const orderTotal = cartTotal + shippingPrice;

  const handleCheckoutChange = (e) => {
    const { name, value } = e.target;
    setCheckoutForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setOrderError("");

    if (cartItems.length === 0) {
      setOrderError("Ostoskori on tyhjä.");
      return;
    }

    const [firstName, ...lastNameParts] = checkoutForm.fullName.trim().split(/\s+/);
    const lastName = lastNameParts.join(" ");

    const orderPayload = {
      userId: currentUser?.id ?? null,
      customer: {
        firstName,
        lastName,
        fullName: checkoutForm.fullName.trim(),
        email: checkoutForm.email.trim(),
        phone: checkoutForm.phone.trim(),
        streetAddress: checkoutForm.streetAddress.trim(),
        postalCode: checkoutForm.postalCode.trim(),
        city: checkoutForm.city.trim(),
        notes: checkoutForm.notes.trim(),
      },
      warehouse: WAREHOUSE_INFO,
      pickupPoint: selectedPickup,
      items: cartItems.map((item) => ({
        variantId: item.id,
        name: item.name,
        sku: item.sku,
        price: item.price,
        quantity: item.quantity,
      })),
      totalPrice: orderTotal,
      status: "pending",
    };

    setOrderSubmitting(true);
    try {
      const response = await createOrder(orderPayload);
      setConfirmedOrder({
        orderId:
            response?.id ??
            response?.orderId ??
            `AKT-${Date.now().toString().slice(-6)}`,
        ...orderPayload,
        totalPrice: response?.savedLocally
            ? orderTotal
            : response.totalCents / 100,
      });
      setCartItems([]);
      setSelectedPickup(null);
      setCheckoutForm({
        fullName: currentUser?.fullName || "",
        email: currentUser?.email || "",
        phone: "",
        streetAddress: "",
        postalCode: "",
        city: "",
        notes: "",
      });
      setCurrentView("orderConfirmation");
    } catch (err) {
      setOrderError(err?.message || "Tilauksen lähettäminen epäonnistui.");
    } finally {
      setOrderSubmitting(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeFilter = (
        selectedSubFilter ||
        selectedCategoryFilter ||
        ""
    ).toLowerCase();

    const expandTerm = (term) => {
      if (!term) return [];
      const extra = Object.entries(SEARCH_ALIASES)
          .filter(([key]) => term.includes(key) || key.includes(term))
          .flatMap(([, aliases]) => aliases);
      return [term, ...extra];
    };

    const queryTerms = expandTerm(q);
    const filterTerms = expandTerm(activeFilter);

    return products.filter((prod) => {
      if (activeFilter === "suosikit") {
        return favorites.includes(prod.id);
      }

      const haystack = [
        prod.name,
        prod.description,
        prod.categoryName,
        prod.brandName,
        prod.sku,
      ]
          .join(" ")
          .toLowerCase();

      const matchesQuery =
          queryTerms.length === 0 ||
          queryTerms.some((term) => haystack.includes(term));

      const matchesFilter =
          filterTerms.length === 0 ||
          activeFilter === "kaikki" ||
          activeFilter === "kaikki tuotteet" ||
          filterTerms.some((term) => haystack.includes(term));

      return matchesQuery && matchesFilter;
    });
  }, [
    products,
    searchQuery,
    selectedCategoryFilter,
    selectedSubFilter,
    favorites,
  ]);

  const selectedCategoryDropdown = NAV_CATEGORIES.find(
      (cat) =>
          cat.id === activeCategory &&
          (cat.columns.length > 0 || cat.visualCards.length > 0),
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
                  onClick={() => openProductsView("KAMPANJAT", "Viikon tarjoukset")}
              >
                Kampanjat
              </button>
              <button
                  type="button"
                  className="link-reset-btn"
                  onClick={() => openProductsView("Kaikki tuotteet")}
              >
                Kaikki tuotteet
              </button>
              <button
                  type="button"
                  className="link-reset-btn"
                  onClick={() => setCurrentView("cart")}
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
            <span className="search-loupe" aria-hidden="true">
              🔍
            </span>
              <input
                  type="text"
                  placeholder="Etsi Aktiivista (esim. kreatiini, pre-workout, whey)"
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    if (val.trim()) {
                      setSelectedCategoryFilter("");
                      setSelectedSubFilter("");
                      if (currentView !== "products") {
                        setCurrentView("products");
                      }
                    }
                  }}
              />
            </form>

            <div className="header-tools">
              <button
                  type="button"
                  className="tool-btn"
                  onClick={() => openAuthView("login")}
              >
                <span aria-hidden="true">👤</span>
                <span>{currentUser ? currentUser.fullName : "Kirjaudu"}</span>
              </button>

              <button
                  type="button"
                  className="tool-btn icon-only"
                  onClick={() => openProductsView("Suosikit")}
                  title="Suosikit"
                  aria-label="Suosikit"
              >
              <span className="tool-icon" aria-hidden="true">
                ♡
              </span>
                {favorites.length > 0 && (
                    <span className="mini-pill">{favorites.length}</span>
                )}
              </button>

              <button
                  type="button"
                  className="tool-btn icon-only"
                  onClick={() => setCurrentView("cart")}
                  title="Ostoskori"
                  aria-label="Ostoskori"
              >
              <span className="tool-icon" aria-hidden="true">
                🛒
              </span>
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
                      className={`nav-cat-btn ${cat.highlight ? "nav-cat-highlight" : ""} ${
                          activeCategory === cat.id ? "is-open" : ""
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
                              onClick={() =>
                                  openProductsView(
                                      selectedCategoryDropdown.name,
                                      col.title,
                                  )
                              }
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
                                          openProductsView(
                                              selectedCategoryDropdown.name,
                                              item,
                                          )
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
                                    openProductsView(
                                        selectedCategoryDropdown.name,
                                        card.title,
                                    )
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
            AKTIIVI TREENIVIIKKO &amp; LOYALTY-PISTEET KÄYNNISSÄ —{" "}
            <button
                type="button"
                className="link-reset-btn inline-link"
                onClick={() => openProductsView("KAMPANJAT")}
            >
              Katso diilit
            </button>
          </div>
        </div>

        {currentView !== "home" && (
            <div className="breadcrumb-bar">
              <div className="container breadcrumb-inner">
                <button
                    type="button"
                    className="breadcrumb-link"
                    onClick={openHomeView}
                >
                  Etusivu
                </button>
                <span className="breadcrumb-sep">&rsaquo;</span>
                {currentView === "cart" ? (
                    <span className="breadcrumb-current">Ostoskori</span>
                ) : currentView === "checkout" ? (
                    <>
                      <button
                          type="button"
                          className="breadcrumb-link"
                          onClick={() => setCurrentView("cart")}
                      >
                        Ostoskori
                      </button>
                      <span className="breadcrumb-sep">&rsaquo;</span>
                      <span className="breadcrumb-current">Tilaus</span>
                    </>
                ) : currentView === "orderConfirmation" ? (
                    <span className="breadcrumb-current">Tilausvahvistus</span>
                ) : currentView === "auth" ? (
                    <span className="breadcrumb-current">Kirjautuminen</span>
                ) : (
                    <>
                      <button
                          type="button"
                          className="breadcrumb-link"
                          onClick={() => openProductsView("Kaikki tuotteet", "")}
                      >
                        Tuotteet
                      </button>
                      {selectedCategoryFilter && (
                          <>
                            <span className="breadcrumb-sep">&rsaquo;</span>
                            <button
                                type="button"
                                className="breadcrumb-link"
                                onClick={() =>
                                    openProductsView(selectedCategoryFilter, "")
                                }
                            >
                              {selectedCategoryFilter}
                            </button>
                          </>
                      )}
                      {selectedSubFilter && (
                          <>
                            <span className="breadcrumb-sep">&rsaquo;</span>
                            <span className="breadcrumb-current">
                      {selectedSubFilter}
                    </span>
                          </>
                      )}
                    </>
                )}
              </div>
            </div>
        )}

        <main className="container content-area">
          {currentView === "home" && (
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
                        onClick={() => openProductsView("Kaikki tuotteet")}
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
                        onClick={() => openProductsView("Kreatiini")}
                    >
                      Osta tästä &rarr;
                    </button>
                  </article>
                </section>

                <section
                    className="showcase-section"
                    aria-label="Suositut kategoriat"
                >
                  <div className="section-heading">
                    <h2>Suositut tuoteryhmät Aktiivissa</h2>
                    <button
                        type="button"
                        className="link-reset-btn"
                        onClick={() => openProductsView("Kaikki tuotteet")}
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

          {currentView === "auth" && (
              <section
                  className="auth-view"
                  aria-label="Kirjautuminen ja rekisteröityminen"
              >
                <div className="section-heading">
                  <h2>Asiakastili</h2>
                  <button
                      type="button"
                      className="secondary-btn"
                      onClick={openHomeView}
                  >
                    Takaisin etusivulle
                  </button>
                </div>

                <div className="auth-card">
                  {currentUser ? (
                      <div className="auth-signed-in-box">
                        <span className="tag-lime">KIRJAUTUNEENA</span>
                        <h3>Hei, {currentUser.fullName}!</h3>
                        <p className="muted-subtitle">
                          Sähköposti: {currentUser.email}
                        </p>
                        {authNotice && <p>{authNotice}</p>}
                        <div className="products-actions">
                          <button
                              type="button"
                              className="primary-btn"
                              onClick={() => openProductsView("Kaikki tuotteet")}
                          >
                            Siirry tuotteisiin
                          </button>
                          <button
                              type="button"
                              className="secondary-btn"
                              onClick={handleLogout}
                          >
                            Kirjaudu ulos
                          </button>
                        </div>
                      </div>
                  ) : (
                      <>
                        <div className="auth-tabs" role="tablist">
                          <button
                              type="button"
                              role="tab"
                              aria-selected={authMode === "login"}
                              className={`auth-tab-btn ${authMode === "login" ? "is-active" : ""}`}
                              onClick={() => {
                                setAuthMode("login");
                                setAuthError("");
                                setAuthNotice("");
                              }}
                          >
                            Kirjaudu sisään
                          </button>
                          <button
                              type="button"
                              role="tab"
                              aria-selected={authMode === "register"}
                              className={`auth-tab-btn ${authMode === "register" ? "is-active" : ""}`}
                              onClick={() => {
                                setAuthMode("register");
                                setAuthError("");
                                setAuthNotice("");
                              }}
                          >
                            Luo tili
                          </button>
                        </div>

                        {authError && (
                            <div className="status-box error-box">
                              <p>{authError}</p>
                            </div>
                        )}

                        {authNotice && (
                            <div className="warehouse-banner">
                              <span>{authNotice}</span>
                            </div>
                        )}

                  <form className="auth-form" onSubmit={handleAuthSubmit}>
                    {authMode === "register" && (
                      <>
                        <label className="form-field">
                          <span>Etunimi *</span>
                          <input
                            type="text"
                            name="firstName"
                            required
                            value={authForm.firstName}
                            onChange={handleAuthChange}
                          />
                        </label>

                        <label className="form-field">
                          <span>Sukunimi *</span>
                          <input
                            type="text"
                            name="lastName"
                            required
                            value={authForm.lastName}
                            onChange={handleAuthChange}
                          />
                        </label>
                      </>
                    )}

                          <label className="form-field">
                            <span>Sähköposti *</span>
                            <input
                                type="email"
                                name="email"
                                required
                                value={authForm.email}
                                onChange={handleAuthChange}
                                placeholder="matti@esimerkki.fi"
                            />
                          </label>

                    <label className="form-field">
                      <span>Salasana *</span>
                      <input
                        type="password"
                        name="password"
                        required
                        minLength={5}
                        maxLength={72}
                        value={authForm.password}
                        onChange={handleAuthChange}
                        placeholder="••••••••"
                      />
                    </label>

                          <button
                              type="submit"
                              className="primary-btn full-width"
                              disabled={authLoading}
                          >
                            {authLoading
                                ? "Käsitellään..."
                                : authMode === "register"
                                    ? "Rekisteröidy"
                                    : "Kirjaudu sisään"}
                          </button>
                        </form>
                      </>
                  )}
                </div>
              </section>
          )}

          {currentView === "products" && (
              <section className="products-view" aria-label="Tuotteet">
                <div className="section-heading">
                  <div>
                    <h2>
                      {selectedSubFilter ||
                          selectedCategoryFilter ||
                          "Kaikki tuotteet"}
                    </h2>
                    <p className="muted-subtitle">
                      {loadingProducts
                          ? "Haetaan tuotteita..."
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
                    <div className="warehouse-banner">
                      <span>{productsError}</span>
                    </div>
                )}

                {!loadingProducts && filteredProducts.length === 0 && (
                    <div className="status-box">
                      <p>
                        Hakua tai suodatinta vastaavia aktiivisia tuotteita ei
                        löytynyt.
                      </p>
                      <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => openProductsView("Kaikki tuotteet", "")}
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
                          <span>
                            {product.categoryName || product.sku || "AKTIIVI"}
                          </span>
                                </div>
                            )}
                          </div>

                          <div className="product-body">
                            <div className="product-meta">
                              {product.brandName && <span>{product.brandName}</span>}
                              {product.categoryName && (
                                  <span>{product.categoryName}</span>
                              )}
                              {product.sku && <span>SKU: {product.sku}</span>}
                            </div>

                            <h3>{product.name}</h3>
                            {product.description && (
                                <p className="product-desc">{product.description}</p>
                            )}

                            <div className="product-footer">
                              <strong className="product-price">
                                {formatEur(product.price)}
                              </strong>

                              <div className="product-card-btns">
                                <button
                                    type="button"
                                    className={`fav-btn ${isFav ? "is-fav" : ""}`}
                                    onClick={() => toggleFavorite(product.id)}
                                    aria-label="Lisää suosikkeihin"
                                >
                                  {isFav ? "♥" : "♡"}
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

          {currentView === "cart" && (
              <section className="cart-view" aria-label="Ostoskori">
                <div className="section-heading">
                  <h2>Ostoskori</h2>
                  <button
                      type="button"
                      className="secondary-btn"
                      onClick={openHomeView}
                  >
                    Jatka ostoksia
                  </button>
                </div>

                {cartItems.length === 0 ? (
                    <div className="status-box">
                      <p>Ostoskorisi on vielä tyhjä.</p>
                      <button
                          type="button"
                          className="primary-btn"
                          onClick={() => openProductsView("Kaikki tuotteet")}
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
                          <span>Tuotteet yhteensä</span>
                          <strong>{formatEur(cartTotal)}</strong>
                        </div>
                        <div className="summary-line">
                          <span>Toimituskulut</span>
                          <strong>{formatEur(shippingPrice)}</strong>
                        </div>
                        <div className="summary-line summary-total-row">
                          <span>Loppusumma</span>
                          <strong>{formatEur(orderTotal)}</strong>
                        </div>
                        <button
                            type="button"
                            className="primary-btn full-width"
                            onClick={() => {
                              setOrderError("");
                              setCurrentView("checkout");
                            }}
                        >
                          Siirry kassalle
                        </button>
                      </aside>
                    </div>
                )}
              </section>
          )}

          {currentView === "checkout" && (
              <section className="checkout-view" aria-label="Tilaus">
                <div className="section-heading">
                  <h2>Tilauksen tiedot</h2>
                  <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => setCurrentView("cart")}
                  >
                    Takaisin ostoskoriin
                  </button>
                </div>

                <div className="warehouse-banner">
                  <strong>Lähetyspiste:</strong> {WAREHOUSE_INFO.name} —{" "}
                  {WAREHOUSE_INFO.address}
                </div>

                {orderError && (
                    <div className="status-box error-box">
                      <p>{orderError}</p>
                    </div>
                )}

                <div className="cart-layout">
                  <form className="checkout-form" onSubmit={handlePlaceOrder}>
                    <h3>Yhteys- ja toimitusosoite</h3>

                    <div className="form-grid">
                      <label className="form-field full-span">
                        <span>Koko nimi *</span>
                        <input
                            type="text"
                            name="fullName"
                            required
                            value={checkoutForm.fullName}
                            onChange={handleCheckoutChange}
                            placeholder="Esim. Matti Meikäläinen"
                        />
                      </label>

                      <label className="form-field">
                        <span>Sähköposti *</span>
                        <input
                            type="email"
                            name="email"
                            required
                            value={checkoutForm.email}
                            onChange={handleCheckoutChange}
                            placeholder="matti@esimerkki.fi"
                        />
                      </label>

                      <label className="form-field">
                        <span>Puhelinnumero *</span>
                        <input
                            type="tel"
                            name="phone"
                            required
                            value={checkoutForm.phone}
                            onChange={handleCheckoutChange}
                            placeholder="040 123 4567"
                        />
                      </label>

                      <label className="form-field full-span">
                        <span>Katuosoite *</span>
                        <input
                            type="text"
                            name="streetAddress"
                            required
                            value={checkoutForm.streetAddress}
                            onChange={handleCheckoutChange}
                            placeholder="Esim. Mannerheimintie 10"
                        />
                      </label>

                      <label className="form-field">
                        <span>Postinumero *</span>
                        <input
                            type="text"
                            name="postalCode"
                            required
                            value={checkoutForm.postalCode}
                            onChange={handleCheckoutChange}
                            placeholder="00100"
                        />
                      </label>

                      <label className="form-field">
                        <span>Kaupunki *</span>
                        <input
                            type="text"
                            name="city"
                            required
                            value={checkoutForm.city}
                            onChange={handleCheckoutChange}
                            placeholder="Helsinki"
                        />
                      </label>

                      <label className="form-field full-span">
                        <span>Lisätiedot toimitukseen (valinnainen)</span>
                        <textarea
                            name="notes"
                            rows="3"
                            value={checkoutForm.notes}
                            onChange={handleCheckoutChange}
                            placeholder="Esim. ovikoodi tai toimitustoive"
                        />
                      </label>
                    </div>

                    <PostiPickupMap
                        streetAddress={checkoutForm.streetAddress}
                        postalCode={checkoutForm.postalCode}
                        city={checkoutForm.city}
                        selectedPickup={selectedPickup}
                        onSelectPickup={setSelectedPickup}
                    />

                    <button
                        type="submit"
                        className="primary-btn full-width"
                        disabled={orderSubmitting}
                    >
                      {orderSubmitting
                          ? "Lähetetään tilausta..."
                          : "Vahvista tilaus"}
                    </button>
                  </form>

                  <aside className="cart-summary">
                    <h3>Tilauksen yhteenveto</h3>
                    <div className="checkout-items-mini">
                      {cartItems.map((item) => (
                          <div key={item.id} className="summary-line">
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                            <strong>{formatEur(item.price * item.quantity)}</strong>
                          </div>
                      ))}
                    </div>
                    {selectedPickup && (
                        <div className="summary-line">
                          <span>Noutopiste</span>
                          <strong>{selectedPickup.name}</strong>
                        </div>
                    )}
                    <div className="summary-line">
                      <span>Tuotteet yhteensä</span>
                      <strong>{formatEur(cartTotal)}</strong>
                    </div>
                    <div className="summary-line">
                      <span>Toimituskulut</span>
                      <strong>{formatEur(shippingPrice)}</strong>
                    </div>
                    <div className="summary-line summary-total-row">
                      <span>Maksettavaa yhteensä</span>
                      <strong>{formatEur(orderTotal)}</strong>
                    </div>
                    <small className="muted-subtitle">
                      Demotilaus — maksua ei veloiteta. Tilaus siirtyy
                      admin-hallintaan käsiteltäväksi.
                    </small>
                  </aside>
                </div>
              </section>
          )}

          {currentView === "orderConfirmation" && confirmedOrder && (
              <section className="confirmation-view" aria-label="Tilausvahvistus">
                <div className="status-box confirmation-box">
                  <span className="tag-lime">TILAUS VASTAANOTETTU</span>
                  <h2>Kiitos tilauksestasi, {confirmedOrder.customer.fullName}!</h2>
                  <p>
                    Tilausnumero: <strong>{confirmedOrder.orderId}</strong>
                  </p>
                  <p>
                    Lähetämme tilauksesi keskusvarastoltamme (
                    {confirmedOrder.warehouse.address}) osoitteeseen{" "}
                    <strong>
                      {confirmedOrder.customer.streetAddress},{" "}
                      {confirmedOrder.customer.postalCode}{" "}
                      {confirmedOrder.customer.city}
                    </strong>
                    .
                  </p>
                  {confirmedOrder.pickupPoint && (
                      <p>
                        Valittu noutopiste:{" "}
                        <strong>{confirmedOrder.pickupPoint.name}</strong> (
                        {confirmedOrder.pickupPoint.address})
                      </p>
                  )}
                  <p>
                    Loppusumma:{" "}
                    <strong>{formatEur(confirmedOrder.totalPrice)}</strong>
                  </p>
                  <button
                      type="button"
                      className="primary-btn"
                      onClick={openHomeView}
                  >
                    Palaa etusivulle
                  </button>
                </div>
              </section>
          )}
        </main>
      </div>
  );
}
