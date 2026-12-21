import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gamepad2,
  Gift,
  Headphones,
  Home,
  Laptop,
  Layers,
  Package,
  Palette,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sliders,
  Smartphone,
  Watch,
  X,
  Zap,
} from 'lucide-react';
import { AccountView } from './components/AccountView';
import { AdminPanelView, AdminTabId } from './components/AdminPanelView';
import { ArticleReaderView } from './components/ArticleReaderView';
import { CartDrawer } from './components/CartDrawer';
import { ChatbotWidget } from './components/ChatbotWidget';
import { CompareView } from './components/CompareView';
import { HardwareVisual, HeroStudioStage } from './components/HardwareVisuals';
import { AuthSessionUser, GadgetChapterLogo, Header } from './components/Header';
import { MediaShowcaseSlider } from './components/MediaShowcaseSlider';
import { OrdersDrawer } from './components/OrdersDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { PromoAdBanner } from './components/PromoAdBanner';
import { SeoManager } from './components/SeoManager';
import { TechBlogSection } from './components/TechBlogSection';
import { TECH_ARTICLES } from './data/articles';
import { DEFAULT_WEBSITE_SETTINGS } from './data/defaultSettings';
import { CATEGORIES, PRODUCTS } from './data/products';
import { SEED_REVIEWS } from './data/reviews';
import {
  CartItem,
  CategoryId,
  OrderRecord,
  Product,
  ProductReview,
  TechArticle,
  TrustItem,
  WebsiteSettings,
} from './types/store';

const STORAGE_KEYS = {
  CART: 'gc_cart_v1',
  WISHLIST: 'gc_wishlist_v1',
  ORDERS: 'gc_orders_v1',
  BOOKMARKS: 'gc_bookmarks_v1',
  COMPARE: 'gc_compare_v1',
  THEME: 'gc_theme_v1',
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const CategoryTileIcon: React.FC<{ id: CategoryId }> = ({ id }) => {
  switch (id) {
    case 'headsets':
      return <Headphones className="w-5 h-5" />;
    case 'phones':
      return <Smartphone className="w-5 h-5" />;
    case 'laptops':
      return <Laptop className="w-5 h-5" />;
    case 'wearables':
      return <Watch className="w-5 h-5" />;
    case 'accessories':
      return <Cpu className="w-5 h-5" />;
    case 'gaming':
      return <Gamepad2 className="w-5 h-5" />;
    case 'cameras':
      return <Camera className="w-5 h-5" />;
    case 'smarthome':
      return <Home className="w-5 h-5" />;
    default:
      return <ArrowRight className="w-5 h-5" />;
  }
};

const TrustIcon: React.FC<{ icon: TrustItem['icon'] }> = ({ icon }) => {
  switch (icon) {
    case 'truck':
      return <Zap className="w-6 h-6 shrink-0" style={{ color: 'var(--gc-accent)' }} />;
    case 'returns':
      return <RotateCcw className="w-6 h-6 shrink-0" style={{ color: 'var(--gc-accent)' }} />;
    case 'shield':
      return <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--gc-accent)' }} />;
    case 'gift':
      return <Gift className="w-6 h-6 shrink-0" style={{ color: 'var(--gc-accent)' }} />;
    case 'support':
      return <Headphones className="w-6 h-6 shrink-0" style={{ color: 'var(--gc-accent)' }} />;
  }
};

function renderSplitHeadline(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) {
    return <>{title}</>;
  }
  const mid = Math.ceil(words.length / 2);
  const firstHalf = words.slice(0, mid).join(' ');
  const secondHalf = words.slice(mid).join(' ');
  return (
    <>
      {firstHalf}{' '}
      <span style={{ color: 'var(--gc-accent)' }}>{secondHalf}</span>
    </>
  );
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [articles, setArticles] = useState<TechArticle[]>(TECH_ARTICLES);
  const [reviews, setReviews] = useState<ProductReview[]>(SEED_REVIEWS);
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [localThemeOverride, setLocalThemeOverride] = useState<'light' | 'dark' | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch {
      return null;
    }
  });

  const [activeView, setActiveView] = useState<'home' | 'product' | 'article' | 'account' | 'admin' | 'compare'>('home');
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTabId>('design');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [productFilterTab, setProductFilterTab] = useState<'latest' | 'featured' | 'deals' | 'saved'>('latest');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIdx, setHeroIdx] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; finishName?: string } | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<TechArticle | null>(null);

  // In-memory auth session token & user (never stored in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthSessionUser | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStored<CartItem[]>(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStored<OrderRecord[]>(STORAGE_KEYS.ORDERS, [])
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_KEYS.BOOKMARKS, [])
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    readStored<string[]>(STORAGE_KEYS.COMPARE, ['airpods-pro-usb-c', 'beats-solo-2'])
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeThemeMode: 'light' | 'dark' = localThemeOverride ?? settings.themeMode;

  // Sync live catalog, articles & settings from Express backend
  useEffect(() => {
    fetch('/api/storefront')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products?.length) setProducts(data.products);
        if (data?.articles?.length) setArticles(data.articles);
        if (data?.reviews?.length) setReviews(data.reviews);
        if (data?.settings) setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...data.settings });
      })
      .catch(() => {});
  }, []);

  // Verify returning Stripe Checkout or SSLCOMMERZ Gateway session if present in query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('checkout_session');
    const sslOrderId = params.get('sslcz_order');

    if (sessionId) {
      fetch(`/api/checkout/verify-session?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.order) {
            setOrders((prev) => {
              const filtered = prev.filter((o) => o.id !== data.order.id);
              return [data.order, ...filtered];
            });
            setCart([]);
            setToastMessage(`Payment confirmed for Order #${data.order.id}`);
          }
        })
        .catch(() => {});
    } else if (sslOrderId) {
      fetch(`/api/checkout/verify-sslcommerz?order_id=${encodeURIComponent(sslOrderId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.order) {
            setOrders((prev) => {
              const filtered = prev.filter((o) => o.id !== data.order.id);
              return [data.order, ...filtered];
            });
            setCart([]);
            setToastMessage(`SSLCOMMERZ payment confirmed for Order #${data.order.id}`);
          }
        })
        .catch(() => {});
    }
  }, []);

  // Apply studio theme mode, accent color, and corner radius CSS variables globally
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', activeThemeMode === 'dark');

    const safeAccent = /^#[0-9a-fA-F]{6}$/.test(settings.accentColor)
      ? settings.accentColor
      : '#436614';
    const isDarkDefaultOlive =
      activeThemeMode === 'dark' && safeAccent.toLowerCase() === '#436614';
    const resolvedAccent = isDarkDefaultOlive ? '#a3e635' : safeAccent;
    const resolvedHover = isDarkDefaultOlive ? '#bef264' : safeAccent;
    const resolvedFg = isDarkDefaultOlive ? '#111906' : '#ffffff';

    root.style.setProperty('--gc-accent', resolvedAccent);
    root.style.setProperty('--gc-accent-hover', resolvedHover);
    root.style.setProperty('--gc-accent-fg', resolvedFg);

    const radiusMap: Record<WebsiteSettings['radiusStyle'], string> = {
      sharp: '0.25rem',
      balanced: '0.625rem',
      rounded: '1rem',
    };
    root.style.setProperty('--gc-radius', radiusMap[settings.radiusStyle] || '1rem');
  }, [activeThemeMode, settings.accentColor, settings.radiusStyle]);

  const handleToggleTheme = () => {
    const next: 'light' | 'dark' = activeThemeMode === 'dark' ? 'light' : 'dark';
    setLocalThemeOverride(next);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    } catch {
      // ignore storage write failures
    }
    setSettings((prev) => ({ ...prev, themeMode: next }));
    if (authToken && (currentUser?.role === 'admin' || currentUser?.role === 'moderator')) {
      fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ themeMode: next }),
      }).catch(() => {});
    }
  };

  const handleAdminSettingsChange = (nextSettings: WebsiteSettings) => {
    setSettings(nextSettings);
    setLocalThemeOverride(nextSettings.themeMode);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, nextSettings.themeMode);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(compareIds));
  }, [compareIds]);

  // Lock body scroll ONLY when a side drawer is open
  useEffect(() => {
    const hasDrawer = isCartOpen || isOrdersOpen;
    document.body.style.overflow = hasDrawer ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen, isOrdersOpen]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (productFilterTab === 'saved' && !wishlist.includes(product.id)) return false;
      if (productFilterTab === 'featured' && !product.collections.includes('featured')) return false;
      if (productFilterTab === 'deals' && !product.originalPrice && product.stockStatus !== 'Limited Run') {
        return false;
      }
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          product.name.toLowerCase().includes(q) ||
          product.brand.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.shortSummary.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [products, selectedCategory, productFilterTab, searchQuery, wishlist]);

  const navigateToView = (view: typeof activeView, scrollToId?: string) => {
    setActiveView(view);
    if (scrollToId) {
      window.setTimeout(() => {
        document.getElementById(scrollToId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const openAdminOnTab = (tab: AdminTabId) => {
    setAdminInitialTab(tab);
    navigateToView('admin');
  };

  const openProductPage = (product: Product, finishName?: string) => {
    setSelectedProduct({ product, finishName });
    navigateToView('product');
  };

  const openArticlePage = (article: TechArticle) => {
    setSelectedArticle(article);
    navigateToView('article');
  };

  const showAddedToast = (label: string) => {
    setToastMessage(label);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === label ? null : prev));
    }, 2600);
  };

  const isCartLocked = settings.cartLocked !== false;

  const handleAddToCart = (
    product: Product,
    finishName: string,
    finishHex: string,
    quantity = 1
  ) => {
    if (isCartLocked) {
      showAddedToast('Shopping cart is locked — no access');
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.finishName === finishName
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { productId: product.id, finishName, finishHex, quantity }];
    });
    showAddedToast(`Added ${product.name} to cart`);
  };

  const handleUpdateCartQty = (productId: string, finishName: string, delta: number) => {
    if (isCartLocked) return;
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.finishName === finishName
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, finishName: string) => {
    if (isCartLocked) return;
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.finishName === finishName))
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const handleToggleBookmark = (articleId: string) => {
    setBookmarks((prev) =>
      prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId]
    );
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleReviewSubmitted = (review: ProductReview, updatedProduct: Product) => {
    setReviews((prev) => [review, ...prev.filter((r) => r.id !== review.id)]);
    setProducts((prev) =>
      prev.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
    );
    setSelectedProduct((prev) =>
      prev && prev.product.id === updatedProduct.id
        ? { ...prev, product: updatedProduct }
        : prev
    );
    showAddedToast(`Review published for ${updatedProduct.name}`);
  };

  const handleHelpfulVote = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    fetch(`/api/reviews/${encodeURIComponent(reviewId)}/helpful`, {
      method: 'POST',
    }).catch(() => {});
  };

  const heroSlides = useMemo(() => {
    if (settings.heroSlides && settings.heroSlides.length > 0) {
      return settings.heroSlides;
    }
    return DEFAULT_WEBSITE_SETTINGS.heroSlides;
  }, [settings.heroSlides]);

  useEffect(() => {
    if (heroIdx >= heroSlides.length) {
      setHeroIdx(0);
    }
  }, [heroIdx, heroSlides.length]);

  useEffect(() => {
    if (heroSlides.length <= 1 || !settings.showHero || activeView !== 'home' || isHeroPaused) {
      return;
    }
    const timer = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % heroSlides.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, settings.showHero, activeView, isHeroPaused]);

  const activeHero = heroSlides[heroIdx] || heroSlides[0];
  const trustItems = settings.trustItems?.length ? settings.trustItems : DEFAULT_WEBSITE_SETTINGS.trustItems;
  const isStaff = Boolean(currentUser && (currentUser.role === 'admin' || currentUser.role === 'moderator'));
  const fullStoreName = `${settings.storeName}${settings.storeAccentName ? ' ' + settings.storeAccentName : ''}`.trim();

  const categoryTiles = CATEGORIES.filter((c) => c.id !== 'all');
  const featuredRowProducts = filteredProducts.slice(0, 4);
  const remainingProducts = filteredProducts.slice(4);
  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [compareIds, products]
  );

  const liveSelectedProduct = selectedProduct
    ? products.find((p) => p.id === selectedProduct.product.id) || selectedProduct.product
    : null;

  return (
    <MotionConfig reducedMotion="user">
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#F7F8F5] dark:bg-[#0A0D08] text-[#18181B] dark:text-zinc-100 transition-colors"
    >
      <SeoManager
        activeView={activeView}
        settings={settings}
        products={products}
        selectedProduct={liveSelectedProduct}
        selectedArticle={selectedArticle}
        compareProducts={compareProducts}
      />
      {/* Admin Studio Quick Bar on live storefront */}
      {isStaff && activeView !== 'admin' && (
        <div className="bg-[#18181B] dark:bg-[#070906] text-white border-b border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 overflow-x-auto">
            <div className="inline-flex items-center gap-2 text-xs font-semibold whitespace-nowrap shrink-0">
              <Sliders className="w-3.5 h-3.5" style={{ color: 'var(--gc-accent)' }} />
              <span>Studio Editor Active</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openAdminOnTab('design')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium whitespace-nowrap"
              >
                <Palette className="w-3 h-3" />
                <span>Theme & Layout</span>
              </button>
              <button
                type="button"
                onClick={() => openAdminOnTab('hero')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium whitespace-nowrap"
              >
                <Layers className="w-3 h-3" />
                <span>Edit Hero</span>
              </button>
              <button
                type="button"
                onClick={() => openAdminOnTab('inventory')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium whitespace-nowrap"
              >
                <Package className="w-3 h-3" />
                <span>Products</span>
              </button>
              <button
                type="button"
                onClick={() => openAdminOnTab('journal')}
                style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap hover:opacity-90"
              >
                <span>Open Studio</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Header
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        compareCount={compareProducts.length}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        currentUser={currentUser}
        activeView={activeView}
        settings={settings}
        themeMode={activeThemeMode}
        onToggleTheme={handleToggleTheme}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (activeView !== 'home') setActiveView('home');
        }}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setProductFilterTab('latest');
          if (activeView !== 'home') setActiveView('home');
        }}
        onSearchSubmit={() => navigateToView('home', 'catalog')}
        onNavigateView={navigateToView}
        onOpenDeals={() => {
          setSelectedCategory('all');
          setProductFilterTab('deals');
          navigateToView('home', 'catalog');
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenWishlist={() => {
          setProductFilterTab('saved');
          navigateToView('home', 'catalog');
        }}
        onOpenChat={() => setIsChatOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
        {activeView === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* 1. Rounded Botanical Sage / Obsidian Lime Hero Showcase Card */}
            {settings.showHero && activeHero && (
              <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5 pb-4">
                <div
                  onMouseEnter={() => setIsHeroPaused(true)}
                  onMouseLeave={() => setIsHeroPaused(false)}
                  onFocusCapture={() => setIsHeroPaused(true)}
                  onBlurCapture={() => setIsHeroPaused(false)}
                  className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#F3F5EE] via-[#EEF1E7] to-[#DCE4CE] dark:from-[#10140D] dark:via-[#12180E] dark:to-[#1E2B14] border border-[#E5E9DD] dark:border-[#232A1E]"
                >
                  <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHero.id || heroIdx}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 lg:grid-cols-12 items-center"
                  >
                    {/* Left Copy Column */}
                    <div className="lg:col-span-6 px-7 sm:px-10 lg:pl-12 lg:pr-4 py-8 sm:py-10 flex flex-col justify-between gap-4">
                      <div>
                        <motion.div
                          initial={{ opacity: 0, y: 12, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          whileHover={{ scale: 1.04 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="inline-flex items-center gap-3 mb-3 origin-left cursor-default"
                        >
                          <span
                            className="text-[11px] font-bold uppercase tracking-[0.2em]"
                            style={{ color: 'var(--gc-accent)' }}
                          >
                            {activeHero.kicker}
                          </span>
                          <span
                            className="w-8 h-[1.5px] opacity-60"
                            style={{ backgroundColor: 'var(--gc-accent)' }}
                          />
                        </motion.div>

                        <p className="font-display font-extrabold text-[#18181B] dark:text-white text-3xl sm:text-[40px] leading-[1.05] tracking-tight">
                          {fullStoreName}
                        </p>
                        <h1 className="font-display font-bold text-[#18181B] dark:text-white text-2xl sm:text-[34px] leading-[1.12] tracking-tight text-balance mt-0.5 mb-3">
                          {renderSplitHeadline(activeHero.title)}
                        </h1>

                        {activeHero.subtitle && (
                          <p className="text-sm sm:text-base text-[#4B5546] dark:text-zinc-300 max-w-md leading-relaxed">
                            {activeHero.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="pt-1 flex flex-wrap items-center gap-4">
                        <motion.button
                          type="button"
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          whileHover={{ scale: 1.05, y: -1 }}
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.3, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                          onClick={() => {
                            const target =
                              products.find((p) => p.id === activeHero.productId) || products[0];
                            if (target) openProductPage(target);
                          }}
                          style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full hover:opacity-95 text-sm font-semibold shadow-sm transition-opacity"
                        >
                          <span>{activeHero.ctaLabel || 'Shop Now'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                      </div>

                      {/* Bottom-left dash + dots slide indicators */}
                      {heroSlides.length > 1 && (
                        <div className="flex items-center gap-2 pt-3">
                          {heroSlides.map((slide, idx) => (
                            <button
                              key={slide.id || idx}
                              type="button"
                              onClick={() => setHeroIdx(idx)}
                              aria-label={`Go to slide ${idx + 1}`}
                              className={`relative h-1.5 rounded-full overflow-hidden transition-all ${
                                idx === heroIdx
                                  ? 'w-7 bg-[#C5CFB4] dark:bg-zinc-700'
                                  : 'w-1.5 bg-[#B8C2A8] dark:bg-zinc-600'
                              }`}
                            >
                              {idx === heroIdx && (
                                <motion.span
                                  key={`progress-${heroIdx}-${isHeroPaused ? 'paused' : 'play'}`}
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{ duration: isHeroPaused ? 0 : 4.8, ease: 'linear' }}
                                  style={{ backgroundColor: 'var(--gc-accent)' }}
                                  className="absolute inset-0 origin-left block rounded-full"
                                />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right Hardware Studio Pedestal Column */}
                    <div className="lg:col-span-6 self-end">
                      <HeroStudioStage
                        slideIdx={heroIdx}
                        visualType={activeHero.visualType}
                        colorHex={activeHero.colorHex}
                        accentHex={activeHero.accentHex}
                      />
                    </div>
                  </motion.div>
                  </AnimatePresence>

                  {/* Subtle Prev/Next buttons on desktop */}
                  {heroSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setHeroIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length)}
                        aria-label="Previous slide"
                        className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/75 dark:bg-[#1E222A]/85 hover:bg-white dark:hover:bg-[#2A2F3A] text-[#18181B] dark:text-white items-center justify-center shadow-xs transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroIdx((i) => (i + 1) % heroSlides.length)}
                        aria-label="Next slide"
                        className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/75 dark:bg-[#1E222A]/85 hover:bg-white dark:hover:bg-[#2A2F3A] text-[#18181B] dark:text-white items-center justify-center shadow-xs transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </section>
            )}

            {/* 2. Horizontal Category Tile Strip (Audio, Mobiles, Laptops, ..., View All) */}
            <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3">
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3">
                {categoryTiles.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setProductFilterTab('latest');
                        navigateToView('home', 'catalog');
                      }}
                      style={
                        active
                          ? { borderColor: 'var(--gc-accent)' }
                          : undefined
                      }
                      className={`group rounded-2xl px-2 py-3.5 border flex flex-col items-center justify-center gap-2 transition-all ${
                        active
                          ? 'bg-[#EEF3E4] dark:bg-[#1D2814] text-[#18181B] dark:text-white shadow-xs'
                          : 'bg-white dark:bg-[#141812] border-[#ECEEE7] dark:border-[#232A1E] text-[#18181B] dark:text-zinc-200 hover:border-[var(--gc-accent)]'
                      }`}
                    >
                      <span
                        className="transition-colors"
                        style={active ? { color: 'var(--gc-accent)' } : undefined}
                      >
                        <CategoryTileIcon id={cat.id} />
                      </span>
                      <span className="text-[11px] font-semibold whitespace-nowrap">{cat.label}</span>
                    </motion.button>
                  );
                })}

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSelectedCategory('all');
                    setProductFilterTab('latest');
                    setSearchQuery('');
                    navigateToView('home', 'catalog');
                  }}
                  className="rounded-2xl px-2 py-3.5 border border-[#E2E8D5] dark:border-[#26321C] bg-[#EFF4E4] dark:bg-[#161D10] hover:bg-[#E4ECD4] dark:hover:bg-[#1E2816] text-[#18181B] dark:text-[#A3E635] flex flex-row items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="text-xs font-bold whitespace-nowrap">View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </section>

            {/* 3. Best Sellers Showcase + Special Offer Banner + Full Catalog */}
            {settings.showCatalog && (
              <section id="catalog" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5 pb-10">
                {/* Header Row */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white tracking-tight">
                      {productFilterTab === 'saved'
                        ? 'Saved Wishlist'
                        : selectedCategory === 'all'
                        ? settings.catalogHeading || 'Best Sellers'
                        : CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-0.5">
                      Top picks loved by our customers
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto">
                      {[
                        { id: 'latest', label: 'All' },
                        { id: 'featured', label: 'Featured' },
                        { id: 'deals', label: 'Deals' },
                        { id: 'saved', label: `Wishlist (${wishlist.length})` },
                      ].map((tab) => {
                        const active = productFilterTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setProductFilterTab(tab.id as typeof productFilterTab)}
                            style={
                              active
                                ? { backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }
                                : undefined
                            }
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                              active
                                ? ''
                                : 'bg-white dark:bg-[#141812] border border-[#E6E9E0] dark:border-[#232A1E] text-[#475569] dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setProductFilterTab('latest');
                        setSearchQuery('');
                      }}
                      style={{ color: 'var(--gc-accent)' }}
                      className="inline-flex items-center gap-1 text-xs font-bold hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>View All Products</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#141812] border border-[#E6E9E0] dark:border-[#232A1E] p-12 text-center">
                    <p className="font-display text-lg font-bold text-[#18181B] dark:text-white mb-2">
                      No matching products found
                    </p>
                    <p className="text-sm text-[#64748B] dark:text-zinc-400 mb-5">
                      Reset filters or clear your search query to view all available gadgets.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setProductFilterTab('latest');
                        setSearchQuery('');
                      }}
                      style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                      className="px-5 py-2.5 rounded-full text-xs font-semibold hover:opacity-90"
                    >
                      Show All Gadgets
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Row 1: 4 Featured Product Cards + Dark Olive Special Offer Card */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[repeat(4,minmax(0,1fr))_1.48fr] gap-4">
                      {featuredRowProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          isWishlisted={wishlist.includes(product.id)}
                          isCompared={compareIds.includes(product.id)}
                          cartLocked={isCartLocked}
                          onSelect={openProductPage}
                          onQuickAdd={(prod, finishName, finishHex) =>
                            handleAddToCart(prod, finishName, finishHex, 1)
                          }
                          onToggleWishlist={handleToggleWishlist}
                          onToggleCompare={handleToggleCompare}
                        />
                      ))}

                      {/* Right Special Offer Banner Card */}
                      <div className="sm:col-span-2 lg:col-span-4 xl:col-span-1 relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#6D8E26] via-[#3A5612] to-[#1D2D08] text-white p-6 flex flex-col justify-between min-h-[260px]">
                        <div className="relative z-10 max-w-[205px]">
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ scale: 1.04 }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                            className="inline-flex items-center gap-2 text-xs text-white/90 font-medium mb-2 origin-left cursor-default"
                          >
                            <span>Special Offer</span>
                            <span className="w-5 h-px bg-white/60" />
                          </motion.div>
                          <h3 className="font-display font-extrabold text-3xl sm:text-[32px] leading-[1.06] tracking-tight mb-2">
                            Up to <span className="text-[#C7F07A]">50% OFF</span>
                          </h3>
                          <p className="text-xs sm:text-sm font-medium text-white/90">
                            On Selected Gadgets
                          </p>
                        </div>

                        <div className="relative z-10 pt-5">
                          <motion.button
                            type="button"
                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            onClick={() => {
                              setSelectedCategory('all');
                              setProductFilterTab('deals');
                              navigateToView('home', 'catalog');
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1C2709] hover:bg-[#131B06] border border-white/15 text-white text-xs font-semibold transition-colors"
                          >
                            <span>Grab the Deal</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>

                        {/* Angled Pro Controller Hardware Visual */}
                        <div className="absolute -right-6 -bottom-4 w-[185px] sm:w-[210px] pointer-events-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)]">
                          <HardwareVisual
                            type="controller-pro"
                            colorHex="#F4F4F5"
                            accentHex="#436614"
                            darkSurface
                          />
                        </div>
                      </div>
                    </div>

                    {/* Remaining Catalog Products */}
                    {remainingProducts.length > 0 && (
                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {remainingProducts.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            isWishlisted={wishlist.includes(product.id)}
                            isCompared={compareIds.includes(product.id)}
                            cartLocked={isCartLocked}
                            onSelect={openProductPage}
                            onQuickAdd={(prod, finishName, finishHex) =>
                              handleAddToCart(prod, finishName, finishHex, 1)
                            }
                            onToggleWishlist={handleToggleWishlist}
                            onToggleCompare={handleToggleCompare}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </section>
            )}

            {/* 3.5 Interactive Video & Studio Image Slider */}
            <MediaShowcaseSlider
              products={products}
              onSelectProduct={(p) => openProductPage(p)}
              onOpenCompare={() => navigateToView('compare')}
            />

            {/* 3.8 Promotional Ad Banner */}
            <PromoAdBanner
              settings={settings}
              onShopDeals={() => {
                setSelectedCategory('all');
                setProductFilterTab('deals');
                navigateToView('home', 'catalog');
              }}
            />

            {/* 4. Tech Journal Section */}
            {settings.showJournal && (
              <TechBlogSection
                heading={settings.journalHeading || 'The Chapter Journal'}
                articles={articles}
                bookmarkedIds={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onOpenArticle={openArticlePage}
              />
            )}

            {/* 5. Bottom 4-Column Trust Strip + Calligraphic Signature */}
            {settings.showTrustStrip && trustItems.length > 0 && (
              <section className="bg-white dark:bg-[#10140D] border-t border-[#E6E9E0] dark:border-[#20271B]">
                <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-6">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E9E0] dark:divide-[#20271B]">
                    {trustItems.slice(0, 4).map((item) =>
                      item.icon === 'support' ? (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setIsChatOpen(true)}
                          className="flex items-center gap-3.5 py-2.5 sm:px-5 first:sm:pl-0 text-left group"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#EFF4E4] dark:bg-[#1D2515] flex items-center justify-center shrink-0">
                            <TrustIcon icon={item.icon} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#18181B] dark:text-white group-hover:text-[var(--gc-accent)]">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-zinc-400">
                              {item.subtitle}
                            </p>
                          </div>
                        </button>
                      ) : (
                        <div
                          key={item.id}
                          className="flex items-center gap-3.5 py-2.5 sm:px-5 first:sm:pl-0"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#EFF4E4] dark:bg-[#1D2515] flex items-center justify-center shrink-0">
                            <TrustIcon icon={item.icon} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#18181B] dark:text-white">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-zinc-400 tabular-nums">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  {/* Handwritten Signature SVG */}
                  <div className="hidden xl:flex items-center justify-end pl-4 shrink-0">
                    <svg
                      viewBox="0 0 180 46"
                      className="w-40 h-11 text-[#18181B] dark:text-zinc-200"
                      aria-hidden="true"
                    >
                      <text
                        x="6"
                        y="26"
                        fill="currentColor"
                        fontSize="20"
                        fontStyle="italic"
                        fontFamily="Georgia, 'Times New Roman', serif"
                        transform="rotate(-5 6 26)"
                      >
                        {fullStoreName}
                      </text>
                      <path
                        d="M158 14 C156 11, 152 12, 152 15 C152 18, 158 22, 158 22 C158 22, 164 18, 164 15 C164 12, 160 11, 158 14 Z"
                        fill="currentColor"
                      />
                      <path
                        d="M8 38 Q75 28 148 31"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </section>
            )}
          </motion.div>
        )}

        {activeView === 'product' && liveSelectedProduct && (
          <motion.div
            key={`product-${liveSelectedProduct.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProductDetailView
              product={liveSelectedProduct}
              reviews={reviews.filter((r) => r.productId === liveSelectedProduct.id)}
              initialFinishName={selectedProduct?.finishName}
              isWishlisted={wishlist.includes(liveSelectedProduct.id)}
              isCompared={compareIds.includes(liveSelectedProduct.id)}
              cartLocked={isCartLocked}
              defaultAuthorName={currentUser?.name}
              defaultAuthorEmail={currentUser?.email}
              onBack={() => navigateToView('home', 'catalog')}
              onToggleWishlist={handleToggleWishlist}
              onToggleCompare={handleToggleCompare}
              onOpenCompare={() => navigateToView('compare')}
              onAddToCart={handleAddToCart}
              onReviewSubmitted={handleReviewSubmitted}
              onHelpfulVote={handleHelpfulVote}
            />
          </motion.div>
        )}

        {activeView === 'compare' && (
          <motion.div
            key="compare"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <CompareView
              allProducts={products}
              compareIds={compareIds}
              cartLocked={isCartLocked}
              onBack={() => navigateToView('home', 'catalog')}
              onAddProduct={(id) => handleToggleCompare(id)}
              onSelectMany={(ids) => setCompareIds(ids.slice(0, 3))}
              onRemoveProduct={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
              onClearAll={() => setCompareIds([])}
              onSelectProduct={(p) => openProductPage(p)}
              onAddToCart={(p, finishName, finishHex) => handleAddToCart(p, finishName, finishHex, 1)}
            />
          </motion.div>
        )}

        {activeView === 'article' && selectedArticle && (
          <motion.div
            key={`article-${selectedArticle.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <ArticleReaderView
              article={selectedArticle}
              products={products}
              isBookmarked={bookmarks.includes(selectedArticle.id)}
              onBack={() => navigateToView('home', 'journal')}
              onToggleBookmark={handleToggleBookmark}
              onSelectProduct={(p) => openProductPage(p)}
              onQuickAddProduct={(p) =>
                handleAddToCart(p, p.finishes[0].name, p.finishes[0].hex, 1)
              }
            />
          </motion.div>
        )}

        {activeView === 'account' && (
          <motion.div
            key="account"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <AccountView
              currentUser={currentUser}
              onBack={() => navigateToView('home')}
              onAuthenticated={(token, user) => {
                setAuthToken(token);
                setCurrentUser(user);
              }}
              onLogout={() => {
                setAuthToken(null);
                setCurrentUser(null);
              }}
              onOpenAdminPanel={() => openAdminOnTab('design')}
            />
          </motion.div>
        )}

        {activeView === 'admin' && (
          <motion.div
            key="admin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <AdminPanelView
              authToken={authToken}
              currentUser={currentUser}
              products={products}
              articles={articles}
              settings={settings}
              initialTab={adminInitialTab}
              onBack={() => navigateToView('home')}
              onRequireLogin={() => navigateToView('account')}
              onProductsChange={setProducts}
              onArticlesChange={setArticles}
              onSettingsChange={handleAdminSettingsChange}
            />
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer
        id="footer"
        className="bg-white dark:bg-[#10140D] border-t border-[#E6E9E0] dark:border-[#20271B]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-[#64748B] dark:text-zinc-400">
          <div>
            <div className="mb-3">
              <GadgetChapterLogo
                label={fullStoreName || 'Gadget Chapter'}
                className="h-12 w-[136px]"
              />
            </div>
            <p className="leading-relaxed max-w-xs">{settings.footerSummary}</p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[#18181B] dark:text-white mb-2">Storefront</p>
            <button
              type="button"
              onClick={() => navigateToView('home', 'catalog')}
              className="block hover:text-[var(--gc-accent)]"
            >
              {settings.catalogHeading || 'Best Sellers'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('home', 'journal')}
              className="block hover:text-[var(--gc-accent)]"
            >
              {settings.navLabels?.journal || 'Blog'}
            </button>
            <button
              type="button"
              onClick={() => navigateToView('account')}
              className="block hover:text-[var(--gc-accent)]"
            >
              {settings.navLabels?.account || 'Account'}
            </button>
            <button
              type="button"
              onClick={() => openAdminOnTab('design')}
              className="block hover:text-[var(--gc-accent)]"
            >
              {settings.navLabels?.admin || 'Studio'}
            </button>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[#18181B] dark:text-white mb-2">Customer Support</p>
            <p>{settings.supportEmail}</p>
            <p>
              {settings.supportPhone} · {settings.storeLocation}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => setIsOrdersOpen(true)}
                className="hover:text-[var(--gc-accent)]"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="hover:text-[var(--gc-accent)]"
              >
                Ask Gadget Man
              </button>
              <a
                href={`https://wa.me/${(settings.whatsappNumber || '+8801711004420').replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#16A34A] dark:text-[#A3E635] hover:underline"
              >
                WhatsApp Business
              </a>
            </div>
            <p className="pt-2 text-[#94A3B8] dark:text-zinc-500">{settings.copyrightText}</p>
          </div>
        </div>
      </footer>

      {/* Floating Side-by-Side Spec Comparison Tray */}
      <AnimatePresence>
      {compareProducts.length > 0 && activeView !== 'compare' && activeView !== 'admin' && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-5 left-4 z-30 bg-white dark:bg-[#181B20] border border-[#DCE2D2] dark:border-[#2C323B] rounded-full shadow-xl px-4 py-2 flex items-center gap-3"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#18181B] dark:text-white">
            <Scale className="w-4 h-4" style={{ color: 'var(--gc-accent)' }} />
            <span className="tabular-nums">Compare ({compareProducts.length}/3)</span>
          </div>
          <button
            type="button"
            onClick={() => navigateToView('compare')}
            style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            Compare Specs
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Clear compare list"
            className="p-1 text-[#94A3B8] hover:text-[#DC2626]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Toast Confirmation */}
      <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.96 }}
          transition={{ duration: 0.18 }}
          style={{ borderRadius: 'var(--gc-radius)' }}
          className="fixed bottom-20 right-4 z-40 bg-[#18181B] dark:bg-zinc-900 border border-white/10 text-white px-4 py-2.5 shadow-lg flex items-center gap-3 text-xs font-medium"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            style={{ color: 'var(--gc-accent)' }}
            className="font-semibold hover:underline shrink-0"
          >
            View Cart
          </button>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Slide-Over Cart & Order Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        products={products}
        settings={settings}
        defaultName={currentUser?.name}
        defaultEmail={currentUser?.email}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <OrdersDrawer
        isOpen={isOrdersOpen}
        orders={orders}
        courierLocked={settings.courierLocked !== false}
        onClose={() => setIsOrdersOpen(false)}
      />

      {/* Instant-Answer Gadget Man Chatbot + WhatsApp Business Handoff */}
      <ChatbotWidget
        isOpen={isChatOpen}
        onToggle={setIsChatOpen}
        whatsappNumber={settings.whatsappNumber}
      />
    </div>
    </MotionConfig>
  );
}
