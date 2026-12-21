import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  FileText,
  Layers,
  Lock,
  Package,
  Palette,
  Plus,
  RotateCcw,
  Save,
  ShoppingBag,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import { BLOG_TOPICS } from '../data/articles';
import { CATEGORIES } from '../data/products';
import {
  BlogTopic,
  CategoryId,
  HeroSlide,
  OrderRecord,
  Product,
  TechArticle,
  VisualModelType,
  WebsiteSettings,
} from '../types/store';
import { AuthSessionUser } from './Header';

interface GmailUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'moderator';
  createdAt: string;
}

export type AdminTabId = 'design' | 'hero' | 'inventory' | 'journal' | 'orders' | 'users';

interface AdminPanelViewProps {
  authToken: string | null;
  currentUser: AuthSessionUser | null;
  products: Product[];
  articles: TechArticle[];
  settings: WebsiteSettings;
  initialTab?: AdminTabId;
  onBack: () => void;
  onRequireLogin: () => void;
  onProductsChange: (products: Product[]) => void;
  onArticlesChange: (articles: TechArticle[]) => void;
  onSettingsChange: (settings: WebsiteSettings) => void;
}

const ACCENT_PRESETS = [
  { label: 'Olive Studio', hex: '#436614' },
  { label: 'Studio Teal', hex: '#0E92B0' },
  { label: 'Moose Cobalt', hex: '#2563EB' },
  { label: 'Obsidian', hex: '#18181B' },
  { label: 'Emerald', hex: '#059669' },
  { label: 'Amber', hex: '#D97706' },
];

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  authToken,
  currentUser,
  products,
  articles,
  settings,
  initialTab = 'design',
  onBack,
  onRequireLogin,
  onProductsChange,
  onArticlesChange,
  onSettingsChange,
}) => {
  const [tab, setTab] = useState<AdminTabId>(initialTab);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [users, setUsers] = useState<GmailUserRecord[]>([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [draftSettings, setDraftSettings] = useState<WebsiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Product editor state (add OR edit existing)
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pCategory, setPCategory] = useState<Exclude<CategoryId, 'all'>>('headsets');
  const [pPrice, setPPrice] = useState('');
  const [pOriginalPrice, setPOriginalPrice] = useState('');
  const [pStock, setPStock] = useState<'In Stock' | 'Limited Run'>('In Stock');
  const [pVisual, setPVisual] = useState<VisualModelType>('headset-over-ear');
  const [pSummary, setPSummary] = useState('');
  const [pDescription, setPDescription] = useState('');

  // Article editor state (add OR edit existing)
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artTopic, setArtTopic] = useState<Exclude<BlogTopic, 'All Stories'>>('Audio Lab');
  const [artAuthor, setArtAuthor] = useState('Editorial Moderator');
  const [artReadTime, setArtReadTime] = useState('5 min read');
  const [artDeck, setArtDeck] = useState('');
  const [artBody, setArtBody] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const isAuthorized = Boolean(
    authToken && currentUser && (currentUser.role === 'admin' || currentUser.role === 'moderator')
  );
  const isRootAdmin = currentUser?.role === 'admin';
  const isGatewayLocked = draftSettings.paymentGatewayLocked !== false;
  const isCourierLocked = draftSettings.courierLocked !== false;
  const isCartLocked = draftSettings.cartLocked !== false;

  useEffect(() => {
    if (!isAuthorized || !authToken) return;
    fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setOrders(data.orders || []);
          setUsers(data.users || []);
        }
      })
      .catch(() => {});
  }, [isAuthorized, authToken]);

  if (!isAuthorized) {
    return (
      <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-8">
          <h1 className="font-display text-2xl font-bold text-[#18181B] dark:text-white mb-2">
            Admin Studio Access Required
          </h1>
          <p className="text-sm text-[#64748B] dark:text-zinc-400 mb-6">
            Sign in with your Admin passcode (or claim first-run admin credentials) to edit the entire website theme, layout, products, orders, and Tech Journal.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] text-sm font-semibold text-[#334155] dark:text-zinc-200"
            >
              Back to Shop
            </button>
            <button
              type="button"
              onClick={onRequireLogin}
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="px-5 py-2.5 rounded-md text-sm font-semibold hover:opacity-90"
            >
              Sign In to Admin Studio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const persistSettings = async (next: WebsiteSettings, successNote = 'Website updated live.') => {
    setErrorMessage('');
    setStatusMessage('');
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not update website settings.');
        return;
      }
      onSettingsChange(data.settings);
      setDraftSettings(data.settings);
      setStatusMessage(successNote);
    } catch {
      setErrorMessage('Failed to reach server.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResetWebsite = async () => {
    setErrorMessage('');
    setStatusMessage('');
    const res = await fetch('/api/admin/settings/reset', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      onSettingsChange(data.settings);
      setDraftSettings(data.settings);
      setStatusMessage('Website theme and copy restored to defaults.');
    }
  };

  // Product CRUD
  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPBrand('');
    setPCategory('headsets');
    setPPrice('');
    setPOriginalPrice('');
    setPStock('In Stock');
    setPVisual('headset-over-ear');
    setPSummary('');
    setPDescription('');
  };

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setPName(prod.name);
    setPBrand(prod.brand);
    setPCategory(prod.category);
    setPPrice(String(prod.price));
    setPOriginalPrice(prod.originalPrice ? String(prod.originalPrice) : '');
    setPStock(prod.stockStatus);
    setPVisual(prod.visualType);
    setPSummary(prod.shortSummary);
    setPDescription(prod.description);
    setStatusMessage('');
    setErrorMessage('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    const numericPrice = parseFloat(pPrice);
    const numericOld = pOriginalPrice ? parseFloat(pOriginalPrice) : undefined;
    if (!pName.trim() || !pBrand.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setErrorMessage('Provide a valid product name, brand, and positive price.');
      return;
    }

    const payload = {
      name: pName,
      brand: pBrand,
      category: pCategory,
      price: numericPrice,
      originalPrice: numericOld && numericOld > numericPrice ? numericOld : undefined,
      stockStatus: pStock,
      visualType: pVisual,
      shortSummary: pSummary,
      description: pDescription || pSummary,
    };

    if (editingProductId) {
      const res = await fetch(`/api/admin/products/${editingProductId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not update product.');
        return;
      }
      onProductsChange(products.map((p) => (p.id === editingProductId ? data.product : p)));
      setStatusMessage(`Updated "${data.product.name}".`);
      resetProductForm();
    } else {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not create product.');
        return;
      }
      onProductsChange([data.product, ...products]);
      setStatusMessage(`Published "${data.product.name}".`);
      resetProductForm();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      onProductsChange(products.filter((p) => p.id !== id));
      if (editingProductId === id) resetProductForm();
      setStatusMessage('Product deleted.');
    }
  };

  // Article CRUD
  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArtTitle('');
    setArtTopic('Audio Lab');
    setArtAuthor('Editorial Moderator');
    setArtReadTime('5 min read');
    setArtDeck('');
    setArtBody('');
  };

  const startEditArticle = (art: TechArticle) => {
    setEditingArticleId(art.id);
    setArtTitle(art.title);
    setArtTopic(art.topic);
    setArtAuthor(art.author.name);
    setArtReadTime(art.readTime);
    setArtDeck(art.deck);
    setArtBody(art.sections.map((s) => s.paragraphs.join('\n')).join('\n\n'));
    setStatusMessage('');
    setErrorMessage('');
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const paragraphs = artBody
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: artTitle,
      topic: artTopic,
      readTime: artReadTime,
      deck: artDeck,
      author: { name: artAuthor, role: 'Gadget Chapter Editor' },
      sections:
        paragraphs.length > 0
          ? [{ heading: 'Editorial Review', paragraphs }]
          : [{ heading: 'Editorial Review', paragraphs: [artDeck] }],
    };

    if (editingArticleId) {
      const res = await fetch(`/api/admin/articles/${editingArticleId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not update article.');
        return;
      }
      onArticlesChange(articles.map((a) => (a.id === editingArticleId ? data.article : a)));
      setStatusMessage(`Updated "${data.article.title}".`);
      resetArticleForm();
    } else {
      const res = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not publish article.');
        return;
      }
      onArticlesChange([data.article, ...articles]);
      setStatusMessage(`Published "${data.article.title}".`);
      resetArticleForm();
    }
  };

  const handleDeleteArticle = async (id: string) => {
    const res = await fetch(`/api/admin/articles/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      onArticlesChange(articles.filter((a) => a.id !== id));
      if (editingArticleId === id) resetArticleForm();
      setStatusMessage('Article deleted.');
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderRecord['status'],
    courierPartner?: OrderRecord['courierPartner']
  ) => {
    setErrorMessage('');
    setStatusMessage('');
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status, courierPartner }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setErrorMessage(data?.error || 'Could not update order.');
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    setStatusMessage(`Updated Order #${orderId}.`);
  };

  const handleToggleUserRole = async (user: GmailUserRecord) => {
    const nextRole = user.role === 'customer' ? 'moderator' : 'customer';
    const res = await fetch(`/api/admin/users/${user.id}/role`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      const data = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === user.id ? data.user : u)));
    }
  };

  const updateSlide = (index: number, patch: Partial<HeroSlide>) => {
    const nextSlides = draftSettings.heroSlides.map((s, idx) =>
      idx === index ? { ...s, ...patch } : s
    );
    setDraftSettings({ ...draftSettings, heroSlides: nextSlides });
  };

  const addHeroSlide = () => {
    if (draftSettings.heroSlides.length >= 6) return;
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      kicker: 'New Studio Drop',
      title: products[0]?.name || 'Featured Flagship Device',
      subtitle: 'Curated precision hardware ready for immediate shipping.',
      priceLabel: products[0] ? `$${products[0].price.toFixed(2)}` : '$149.00',
      ctaLabel: 'Shop Now',
      productId: products[0]?.id || 'beats-solo-2',
      visualType: products[0]?.visualType || 'headset-over-ear',
      colorHex: '#1F1F23',
      accentHex: draftSettings.accentColor,
    };
    setDraftSettings({ ...draftSettings, heroSlides: [...draftSettings.heroSlides, newSlide] });
  };

  const removeHeroSlide = (index: number) => {
    if (draftSettings.heroSlides.length <= 1) return;
    setDraftSettings({
      ...draftSettings,
      heroSlides: draftSettings.heroSlides.filter((_, idx) => idx !== index),
    });
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <button
            type="button"
            onClick={onBack}
            style={{ color: 'var(--gc-accent)' }}
            className="inline-flex items-center gap-2 text-xs font-semibold hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Website</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white">
            Full Website Studio Editor
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetWebsite}
            className="px-3 py-2 rounded-md border border-[#CBD5E1] dark:border-[#333842] text-xs font-semibold text-[#475569] dark:text-zinc-300 inline-flex items-center gap-1.5 hover:bg-white dark:hover:bg-[#1E222A]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <span className="text-xs text-[#64748B] dark:text-zinc-400">
            {currentUser?.email}
          </span>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-lg p-4">
          <p className="text-xs text-[#64748B] dark:text-zinc-400 mb-1">Catalog Products</p>
          <p className="font-display text-2xl font-bold text-[#18181B] dark:text-white tabular-nums">{products.length}</p>
        </div>
        <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-lg p-4">
          <p className="text-xs text-[#64748B] dark:text-zinc-400 mb-1">Orders</p>
          <p className="font-display text-2xl font-bold text-[#18181B] dark:text-white tabular-nums">{orders.length}</p>
        </div>
        <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-lg p-4">
          <p className="text-xs text-[#64748B] dark:text-zinc-400 mb-1">Revenue</p>
          <p style={{ color: 'var(--gc-accent)' }} className="font-display text-2xl font-bold tabular-nums">
            ${totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-lg p-4">
          <p className="text-xs text-[#64748B] dark:text-zinc-400 mb-1">Journal Stories</p>
          <p className="font-display text-2xl font-bold text-[#18181B] dark:text-white tabular-nums">{articles.length}</p>
        </div>
      </div>

      {statusMessage && (
        <div className="mb-6 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="mb-6 rounded-md bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-2.5 text-xs font-medium text-red-700 dark:text-red-200">
          {errorMessage}
        </div>
      )}

      {/* 6 Studio Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E7EB] dark:border-[#2A2F37] mb-6 overflow-x-auto">
        {[
          { id: 'design', label: 'Theme & Layout', icon: Palette },
          { id: 'hero', label: 'Hero & Trust Strip', icon: Layers },
          { id: 'inventory', label: 'Products (All)', icon: ShoppingBag },
          { id: 'journal', label: 'Tech Journal', icon: FileText },
          { id: 'orders', label: 'Orders & Promo', icon: Package },
          { id: 'users', label: 'Users & Footer', icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTabId)}
              style={active ? { borderColor: 'var(--gc-accent)', color: 'var(--gc-accent)' } : undefined}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? ''
                  : 'border-transparent text-[#64748B] dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Theme, Brand, Navigation & Section Visibility */}
      {tab === 'design' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            persistSettings(draftSettings, 'Theme, layout, and navigation saved live.');
          }}
          className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-6 space-y-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Appearance */}
            <div className="space-y-5">
              <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white border-b border-[#F1F5F9] dark:border-[#2A2F37] pb-2">
                Global Visual Theme
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-2">
                  Surface Mode
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['light', 'dark'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        const updated = { ...draftSettings, themeMode: mode };
                        setDraftSettings(updated);
                        onSettingsChange(updated);
                      }}
                      className={`h-10 rounded-md border text-xs font-semibold capitalize transition-colors ${
                        draftSettings.themeMode === mode
                          ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-white dark:text-[#18181B]'
                          : 'border-[#CBD5E1] dark:border-[#333842] text-[#475569] dark:text-zinc-300'
                      }`}
                    >
                      {mode === 'light' ? 'Light Studio' : 'Dark Obsidian'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-2">
                  Primary Accent Color
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => {
                        const updated = { ...draftSettings, accentColor: preset.hex };
                        setDraftSettings(updated);
                        onSettingsChange(updated);
                      }}
                      title={preset.label}
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-2 ${
                        draftSettings.accentColor.toUpperCase() === preset.hex
                          ? 'border-[#18181B] dark:border-white font-semibold'
                          : 'border-[#E2E8F0] dark:border-[#333842]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="dark:text-zinc-200">{preset.label}</span>
                    </button>
                  ))}
                  <input
                    type="color"
                    aria-label="Custom accent color"
                    value={draftSettings.accentColor}
                    onChange={(e) => {
                      const updated = { ...draftSettings, accentColor: e.target.value };
                      setDraftSettings(updated);
                      onSettingsChange(updated);
                    }}
                    className="w-10 h-9 rounded cursor-pointer border border-[#CBD5E1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-2">
                  Card & Button Corner Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['sharp', 'balanced', 'rounded'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        const updated = { ...draftSettings, radiusStyle: r };
                        setDraftSettings(updated);
                        onSettingsChange(updated);
                      }}
                      className={`h-9 rounded-md border text-xs font-semibold capitalize ${
                        draftSettings.radiusStyle === r
                          ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-white dark:text-[#18181B]'
                          : 'border-[#CBD5E1] dark:border-[#333842] text-[#475569] dark:text-zinc-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-2">
                  Visible Storefront Sections
                </label>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {[
                    { key: 'showUtilityBar', label: 'Top Utility Strip' },
                    { key: 'showHero', label: 'Hero Carousel Banner' },
                    { key: 'showTrustStrip', label: '5-Column Trust Strip' },
                    { key: 'showCatalog', label: 'Product Catalog Grid' },
                    { key: 'showJournal', label: 'Tech Journal Section' },
                  ].map((item) => {
                    const checked = Boolean(draftSettings[item.key as keyof WebsiteSettings]);
                    return (
                      <label
                        key={item.key}
                        className="flex items-center gap-2.5 p-2.5 rounded-md border border-[#E2E8F0] dark:border-[#2A2F37] cursor-pointer dark:text-zinc-200"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setDraftSettings({
                              ...draftSettings,
                              [item.key]: e.target.checked,
                            })
                          }
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Brand, Headings, Nav Labels */}
            <div className="space-y-4">
              <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white border-b border-[#F1F5F9] dark:border-[#2A2F37] pb-2">
                Brand Identity & Navigation Labels
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                    Store Name
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.storeName}
                    onChange={(e) => setDraftSettings({ ...draftSettings, storeName: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                    Accent Word
                  </label>
                  <input
                    type="text"
                    value={draftSettings.storeAccentName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, storeAccentName: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                  Top Announcement Text
                </label>
                <input
                  type="text"
                  required
                  value={draftSettings.announcementText}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, announcementText: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                    Catalog Section Title
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.catalogHeading}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, catalogHeading: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                    Journal Section Title
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.journalHeading}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, journalHeading: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  Navigation Bar Link Labels
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(['home', 'shop', 'journal', 'account', 'admin'] as const).map((k) => (
                    <input
                      key={k}
                      type="text"
                      required
                      value={draftSettings.navLabels[k]}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          navLabels: { ...draftSettings.navLabels, [k]: e.target.value },
                        })
                      }
                      aria-label={`${k} nav label`}
                      className="h-9 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#2A2F37] flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="px-6 h-11 rounded-md text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Publishing...' : 'Publish Theme & Layout'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Hero Slides & Trust Strip */}
      {tab === 'hero' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            persistSettings(draftSettings, 'Hero slides and trust strip updated live.');
          }}
          className="space-y-6"
        >
          <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white">
                Hero Carousel Slides ({draftSettings.heroSlides.length})
              </h2>
              <button
                type="button"
                onClick={addHeroSlide}
                disabled={draftSettings.heroSlides.length >= 6}
                className="px-3.5 py-2 rounded-md border border-[#CBD5E1] dark:border-[#333842] text-xs font-semibold inline-flex items-center gap-1.5 dark:text-white"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slide</span>
              </button>
            </div>

            <div className="space-y-4">
              {draftSettings.heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="p-4 rounded-lg border border-[#E2E8F0] dark:border-[#2A2F37] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#64748B]">Slide #{idx + 1}</span>
                    {draftSettings.heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeHeroSlide(idx)}
                        className="text-xs text-[#DC2626] hover:underline"
                      >
                        Remove Slide
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={slide.kicker}
                      onChange={(e) => updateSlide(idx, { kicker: e.target.value })}
                      placeholder="Offer Kicker"
                      className="h-9 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
                    />
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => updateSlide(idx, { title: e.target.value })}
                      placeholder="Main Headline"
                      className="h-9 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs sm:col-span-2"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={slide.priceLabel}
                      onChange={(e) => updateSlide(idx, { priceLabel: e.target.value })}
                      placeholder="Price (e.g. $109.09)"
                      className="h-9 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
                    />
                    <input
                      type="text"
                      value={slide.ctaLabel}
                      onChange={(e) => updateSlide(idx, { ctaLabel: e.target.value })}
                      placeholder="Button Text"
                      className="h-9 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
                    />
                    <select
                      value={slide.productId}
                      onChange={(e) => {
                        const prod = products.find((p) => p.id === e.target.value);
                        updateSlide(idx, {
                          productId: e.target.value,
                          visualType: prod?.visualType || slide.visualType,
                        });
                      }}
                      className="h-9 px-2.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs sm:col-span-2"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          Link to: {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white">
              5-Column Trust Feature Strip
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {draftSettings.trustItems.map((item, idx) => (
                <div key={item.id} className="p-3 rounded-lg border border-[#E2E8F0] dark:border-[#2A2F37] space-y-2">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = draftSettings.trustItems.map((t, i) =>
                        i === idx ? { ...t, title: e.target.value } : t
                      );
                      setDraftSettings({ ...draftSettings, trustItems: next });
                    }}
                    className="w-full h-8 px-2.5 rounded border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={item.subtitle}
                    onChange={(e) => {
                      const next = draftSettings.trustItems.map((t, i) =>
                        i === idx ? { ...t, subtitle: e.target.value } : t
                      );
                      setDraftSettings({ ...draftSettings, trustItems: next });
                    }}
                    className="w-full h-8 px-2.5 rounded border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-[11px]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="px-6 h-11 rounded-md text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving...' : 'Save Hero & Trust Strip'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: Full Product Editor */}
      {tab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-5 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-5 space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs text-[#64748B] hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Product Name"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <input
              type="text"
              required
              value={pBrand}
              onChange={(e) => setPBrand(e.target.value)}
              placeholder="Brand"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value as Exclude<CategoryId, 'all'>)}
                className="h-10 px-2.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
              >
                {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={pVisual}
                onChange={(e) => setPVisual(e.target.value as VisualModelType)}
                className="h-10 px-2.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
              >
                <option value="headset-over-ear">Headset Model</option>
                <option value="headset-studio">Studio Headset</option>
                <option value="earbuds-pro">Pro Earbuds</option>
                <option value="controller-pro">Gaming Controller</option>
                <option value="camera-mirrorless">Mirrorless Camera</option>
                <option value="camera-compact">Rangefinder Camera</option>
                <option value="laptop-ultrabook">Ultrabook Laptop</option>
                <option value="laptop-pro">Pro Carbon Laptop</option>
                <option value="phone-flagship">Flagship Phone</option>
                <option value="phone-minimal">Minimal Phone</option>
                <option value="watch-ultra">Smartwatch</option>
                <option value="speaker-spatial">Spatial Speaker</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="number"
                step="0.01"
                required
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                placeholder="Price ($)"
                className="h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
              />
              <input
                type="number"
                step="0.01"
                value={pOriginalPrice}
                onChange={(e) => setPOriginalPrice(e.target.value)}
                placeholder="Old Price"
                className="h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
              />
              <select
                value={pStock}
                onChange={(e) => setPStock(e.target.value as 'In Stock' | 'Limited Run')}
                className="h-10 px-2 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
              >
                <option value="In Stock">In Stock</option>
                <option value="Limited Run">Limited Run</option>
              </select>
            </div>
            <input
              type="text"
              value={pSummary}
              onChange={(e) => setPSummary(e.target.value)}
              placeholder="Short card summary"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <textarea
              rows={3}
              value={pDescription}
              onChange={(e) => setPDescription(e.target.value)}
              placeholder="Full product description..."
              className="w-full p-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <button
              type="submit"
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="w-full h-10 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
            >
              <Save className="w-4 h-4" />
              <span>{editingProductId ? 'Save Product Changes' : 'Publish Product'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl divide-y divide-[#F1F5F9] dark:divide-[#2A2F37]">
            {products.map((product) => (
              <div key={product.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#18181B] dark:text-white">{product.name}</p>
                  <p className="text-xs text-[#64748B] dark:text-zinc-400 tabular-nums">
                    {product.brand} · {product.category} · ${product.price.toFixed(2)} · {product.stockStatus}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditProduct(product)}
                    className="px-3 py-1.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] text-xs font-semibold text-[#334155] dark:text-zinc-200 inline-flex items-center gap-1.5 hover:border-[#0E92B0]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product.id)}
                    aria-label={`Delete ${product.name}`}
                    className="p-2 text-[#94A3B8] hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Full Tech Journal Editor */}
      {tab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveArticle}
            className="lg:col-span-5 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-5 space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white">
                {editingArticleId ? 'Edit Journal Story' : 'Publish Tech Story'}
              </h2>
              {editingArticleId && (
                <button
                  type="button"
                  onClick={resetArticleForm}
                  className="text-xs text-[#64748B] hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <input
              type="text"
              required
              value={artTitle}
              onChange={(e) => setArtTitle(e.target.value)}
              placeholder="Article headline"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={artTopic}
                onChange={(e) => setArtTopic(e.target.value as Exclude<BlogTopic, 'All Stories'>)}
                className="h-10 px-2.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs"
              >
                {BLOG_TOPICS.filter((t) => t !== 'All Stories').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={artReadTime}
                onChange={(e) => setArtReadTime(e.target.value)}
                placeholder="5 min read"
                className="h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
              />
            </div>
            <input
              type="text"
              value={artAuthor}
              onChange={(e) => setArtAuthor(e.target.value)}
              placeholder="Author name"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <textarea
              rows={2}
              required
              value={artDeck}
              onChange={(e) => setArtDeck(e.target.value)}
              placeholder="Short summary deck..."
              className="w-full p-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <textarea
              rows={4}
              value={artBody}
              onChange={(e) => setArtBody(e.target.value)}
              placeholder="Full article paragraphs (separate paragraphs with blank line)..."
              className="w-full p-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <button
              type="submit"
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="w-full h-10 rounded-md text-xs font-semibold hover:opacity-90"
            >
              {editingArticleId ? 'Save Article Changes' : 'Publish to Journal'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl divide-y divide-[#F1F5F9] dark:divide-[#2A2F37]">
            {articles.map((art) => (
              <div key={art.id} className="p-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p style={{ color: 'var(--gc-accent)' }} className="text-xs font-semibold mb-1">
                    {art.topic}
                  </p>
                  <p className="text-sm font-bold text-[#18181B] dark:text-white">{art.title}</p>
                  <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-1">
                    {art.author.name} · {art.publishedAt}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditArticle(art)}
                    className="px-3 py-1.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] text-xs font-semibold dark:text-zinc-200 inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(art.id)}
                    aria-label={`Delete ${art.title}`}
                    className="p-2 text-[#94A3B8] hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Orders & Shipping / Promo Rules */}
      {tab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              persistSettings(draftSettings, 'Shipping & promo rules updated live.');
            }}
            className="lg:col-span-4 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-5 space-y-4 h-fit"
          >
            <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white">
              Shipping & Promo Rules
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                Free Shipping Threshold ($)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.freeShippingThreshold}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    freeShippingThreshold: Number(e.target.value) || 0,
                  })
                }
                className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                Standard Shipping Fee ($)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.shippingFee}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, shippingFee: Number(e.target.value) || 0 })
                }
                className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                  Promo Code
                </label>
                <input
                  type="text"
                  value={draftSettings.promoCode}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, promoCode: e.target.value.toUpperCase() })
                  }
                  className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={draftSettings.promoDiscountPercent}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      promoDiscountPercent: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1">
                <span>Default Courier Partner</span>
                {(isCourierLocked || !isRootAdmin) && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    <Lock className="w-3 h-3" />
                    <span>{isRootAdmin ? 'Locked' : 'Admin Only'}</span>
                  </span>
                )}
              </label>
              <select
                disabled={isCourierLocked || !isRootAdmin}
                aria-disabled={isCourierLocked || !isRootAdmin ? 'true' : undefined}
                value={draftSettings.defaultCourier || 'Steadfast'}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    defaultCourier: e.target.value as 'Steadfast' | 'Pathao' | 'RedX',
                  })
                }
                className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs font-medium disabled:opacity-55 disabled:cursor-not-allowed"
              >
                <option value="Steadfast">Steadfast Courier</option>
                <option value="Pathao">Pathao Courier</option>
                <option value="RedX">RedX Express</option>
              </select>
            </div>

            {/* Payment Gateway & Courier Access Locks */}
            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#2A2F37] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#18181B] dark:text-white">
                  Access Locks
                </span>
                <span className="text-[10px] font-semibold text-[#64748B] dark:text-zinc-400">
                  {isRootAdmin ? 'Root Admin Control' : 'Admin Only — No Access'}
                </span>
              </div>

              <button
                type="button"
                disabled={!isRootAdmin || savingSettings}
                aria-disabled={!isRootAdmin ? 'true' : undefined}
                onClick={() => {
                  const nextLocked = !isGatewayLocked;
                  const updated = { ...draftSettings, paymentGatewayLocked: nextLocked };
                  setDraftSettings(updated);
                  persistSettings(
                    updated,
                    nextLocked
                      ? 'Payment gateways locked — customer gateway access disabled.'
                      : 'Payment gateways unlocked for customer checkout.'
                  );
                }}
                className={`w-full px-3 py-2.5 rounded-md border text-left flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
                  isGatewayLocked
                    ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200'
                    : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111317] text-[#18181B] dark:text-zinc-200'
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <span className="inline-flex items-center gap-2">
                  {isGatewayLocked ? <Lock className="w-3.5 h-3.5 shrink-0" /> : <Unlock className="w-3.5 h-3.5 shrink-0" />}
                  <span>Payment Gateways</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide shrink-0">
                  {isGatewayLocked ? 'Locked · No Access' : 'Unlocked'}
                </span>
              </button>

              <button
                type="button"
                disabled={!isRootAdmin || savingSettings}
                aria-disabled={!isRootAdmin ? 'true' : undefined}
                onClick={() => {
                  const nextLocked = !isCourierLocked;
                  const updated = { ...draftSettings, courierLocked: nextLocked };
                  setDraftSettings(updated);
                  persistSettings(
                    updated,
                    nextLocked
                      ? 'Courier selection locked — dispatch access restricted.'
                      : 'Courier selection unlocked for Admin & checkout.'
                  );
                }}
                className={`w-full px-3 py-2.5 rounded-md border text-left flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
                  isCourierLocked
                    ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200'
                    : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111317] text-[#18181B] dark:text-zinc-200'
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <span className="inline-flex items-center gap-2">
                  {isCourierLocked ? <Lock className="w-3.5 h-3.5 shrink-0" /> : <Unlock className="w-3.5 h-3.5 shrink-0" />}
                  <span>Courier Partners</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide shrink-0">
                  {isCourierLocked ? 'Locked · No Access' : 'Unlocked'}
                </span>
              </button>

              <button
                type="button"
                disabled={!isRootAdmin || savingSettings}
                aria-disabled={!isRootAdmin ? 'true' : undefined}
                onClick={() => {
                  const nextLocked = !isCartLocked;
                  const updated = { ...draftSettings, cartLocked: nextLocked };
                  setDraftSettings(updated);
                  persistSettings(
                    updated,
                    nextLocked
                      ? 'Shopping cart locked — customer cart & checkout access disabled.'
                      : 'Shopping cart unlocked for customers.'
                  );
                }}
                className={`w-full px-3 py-2.5 rounded-md border text-left flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
                  isCartLocked
                    ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200'
                    : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111317] text-[#18181B] dark:text-zinc-200'
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <span className="inline-flex items-center gap-2">
                  {isCartLocked ? <Lock className="w-3.5 h-3.5 shrink-0" /> : <Unlock className="w-3.5 h-3.5 shrink-0" />}
                  <span>Shopping Cart</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide shrink-0">
                  {isCartLocked ? 'Locked · No Access' : 'Unlocked'}
                </span>
              </button>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="w-full h-10 rounded-md text-xs font-semibold hover:opacity-90"
            >
              Save Shipping & Promo
            </button>
          </form>

          <div className="lg:col-span-8 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl divide-y divide-[#F1F5F9] dark:divide-[#2A2F37]">
            {orders.length === 0 ? (
              <p className="p-8 text-sm text-[#64748B] dark:text-zinc-400 text-center">
                No customer orders placed yet.
              </p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-xs font-bold text-[#18181B] dark:text-white">
                        #{order.id} · {order.customerName} ({order.email})
                      </p>
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#232A1E] text-[#334155] dark:text-zinc-200">
                        {order.paymentMethod}
                      </span>
                      {order.wooOrderSynced && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          WooCommerce Synced
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-zinc-400 tabular-nums">
                      {order.items.length} items · Total ${order.total.toFixed(2)}
                      {order.trackingCode ? ` · Tracking: ${order.trackingCode}` : ''} · {order.createdAt}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      {(isCourierLocked || !isRootAdmin) && (
                        <Lock
                          className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0"
                          aria-label="Courier selection locked"
                        />
                      )}
                      <select
                        aria-label={`Courier for ${order.id}`}
                        disabled={isCourierLocked || !isRootAdmin}
                        aria-disabled={isCourierLocked || !isRootAdmin ? 'true' : undefined}
                        value={order.courierPartner || 'Steadfast'}
                        onChange={(e) =>
                          handleUpdateOrderStatus(
                            order.id,
                            order.status,
                            e.target.value as OrderRecord['courierPartner']
                          )
                        }
                        className="h-9 px-2.5 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs font-medium disabled:opacity-55 disabled:cursor-not-allowed"
                      >
                        <option value="Steadfast">Steadfast</option>
                        <option value="Pathao">Pathao</option>
                        <option value="RedX">RedX</option>
                      </select>
                    </div>
                    <select
                      aria-label={`Status for ${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(
                          order.id,
                          e.target.value as OrderRecord['status'],
                          order.courierPartner
                        )
                      }
                      className="h-9 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-xs font-medium"
                    >
                      <option value="Confirmed — Preparing Shipment">Confirmed — Preparing Shipment</option>
                      <option value="Packed at Hub">Packed at Hub</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6: Gmail Users & Footer Details */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              persistSettings(draftSettings, 'Footer and contact details updated live.');
            }}
            className="lg:col-span-5 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl p-5 space-y-3.5 h-fit"
          >
            <h2 className="font-display text-base font-bold text-[#18181B] dark:text-white">
              Contact, Integrations &amp; Footer Copy
            </h2>
            <input
              type="email"
              required
              value={draftSettings.supportEmail}
              onChange={(e) => setDraftSettings({ ...draftSettings, supportEmail: e.target.value })}
              placeholder="Support Email"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <input
              type="text"
              required
              value={draftSettings.supportPhone}
              onChange={(e) => setDraftSettings({ ...draftSettings, supportPhone: e.target.value })}
              placeholder="Support Phone"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <input
              type="text"
              value={draftSettings.whatsappNumber || ''}
              onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
              placeholder="WhatsApp Business Number (e.g. +8801711004420)"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <div>
              <label className="flex items-center justify-between text-[11px] font-semibold text-[#64748B] dark:text-zinc-400 mb-1">
                <span>WooCommerce Store URL</span>
                {(!isRootAdmin || isGatewayLocked) && (
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                    <Lock className="w-3 h-3" />
                    <span>{!isRootAdmin ? 'Admin Only' : 'Gateway Locked'}</span>
                  </span>
                )}
              </label>
              <input
                type="url"
                disabled={!isRootAdmin || isGatewayLocked}
                aria-disabled={!isRootAdmin || isGatewayLocked ? 'true' : undefined}
                value={draftSettings.wooCommerceSiteUrl || ''}
                onChange={(e) => setDraftSettings({ ...draftSettings, wooCommerceSiteUrl: e.target.value })}
                placeholder="WooCommerce Store URL"
                className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm disabled:opacity-55 disabled:cursor-not-allowed"
              />
            </div>
            <input
              type="text"
              required
              value={draftSettings.storeLocation}
              onChange={(e) => setDraftSettings({ ...draftSettings, storeLocation: e.target.value })}
              placeholder="Location"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <textarea
              rows={2}
              required
              value={draftSettings.footerSummary}
              onChange={(e) => setDraftSettings({ ...draftSettings, footerSummary: e.target.value })}
              placeholder="Footer summary"
              className="w-full p-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <input
              type="text"
              required
              value={draftSettings.copyrightText}
              onChange={(e) => setDraftSettings({ ...draftSettings, copyrightText: e.target.value })}
              placeholder="Copyright text"
              className="w-full h-10 px-3 rounded-md border border-[#CBD5E1] dark:border-[#333842] dark:bg-[#111317] dark:text-white text-sm"
            />
            <button
              type="submit"
              style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
              className="w-full h-10 rounded-md text-xs font-semibold hover:opacity-90"
            >
              Save Footer &amp; Integrations
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] rounded-xl divide-y divide-[#F1F5F9] dark:divide-[#2A2F37]">
            {users.length === 0 ? (
              <p className="p-8 text-sm text-[#64748B] dark:text-zinc-400 text-center">
                No Gmail accounts signed up yet.
              </p>
            ) : (
              users.map((u) => (
                <div key={u.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#18181B] dark:text-white">{u.name}</p>
                    <p className="text-xs text-[#64748B] dark:text-zinc-400">{u.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleUserRole(u)}
                    style={
                      u.role === 'moderator'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                          }
                        : undefined
                    }
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                      u.role === 'moderator'
                        ? ''
                        : 'bg-white dark:bg-[#111317] text-[#334155] dark:text-zinc-200 border-[#CBD5E1] dark:border-[#333842]'
                    }`}
                  >
                    Role: {u.role}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
