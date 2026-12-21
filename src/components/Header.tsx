import React, { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import {
  ChevronDown,
  Heart,
  Lock,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  Sun,
  Truck,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { CategoryId, WebsiteSettings } from '../types/store';

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'moderator' | 'admin';
}

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  compareCount: number;
  selectedCategory: CategoryId;
  searchQuery: string;
  currentUser: AuthSessionUser | null;
  activeView: 'home' | 'product' | 'article' | 'account' | 'admin' | 'compare';
  settings: WebsiteSettings;
  themeMode: 'light' | 'dark';
  onToggleTheme: () => void;
  onSearchChange: (val: string) => void;
  onSelectCategory: (cat: CategoryId) => void;
  onSearchSubmit: () => void;
  onNavigateView: (view: 'home' | 'account' | 'admin' | 'compare', scrollToId?: string) => void;
  onOpenDeals: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenWishlist: () => void;
  onOpenChat: () => void;
}

export const WEBSITE_LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_d41b043e9a5d7817_28fb397f.png';

export const GadgetChapterLogo: React.FC<{
  label?: string;
  className?: string;
}> = ({ label = 'Gadget Chapter', className = 'h-10 sm:h-11 w-[118px] sm:w-[130px]' }) => (
  <span className={`inline-flex items-center justify-start overflow-hidden shrink-0 ${className}`}>
    <img
      src={WEBSITE_LOGO_SRC}
      alt={label}
      className="w-full h-full object-contain scale-[1.24] origin-center mix-blend-multiply dark:invert dark:mix-blend-screen select-none"
    />
  </span>
);

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  wishlistCount,
  compareCount,
  selectedCategory,
  searchQuery,
  currentUser,
  activeView,
  settings,
  themeMode,
  onToggleTheme,
  onSearchChange,
  onSelectCategory,
  onSearchSubmit,
  onNavigateView,
  onOpenDeals,
  onOpenCart,
  onOpenOrders,
  onOpenWishlist,
  onOpenChat,
}) => {
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextScrolled = latest > 18;
    if (nextScrolled !== isScrolled) {
      setIsScrolled(nextScrolled);
    }
  });

  const isCartLocked = settings.cartLocked !== false;
  const fullStoreLabel = `${settings.storeName}${settings.storeAccentName ? ' ' + settings.storeAccentName : ''}`.trim() || 'Gadget Chapter';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const navItems: Array<{
    id: 'home' | 'shop' | 'article' | 'deals' | 'compare' | 'admin';
    label: string;
    isActive: boolean;
    onClick: () => void;
    badge?: number;
  }> = [
    {
      id: 'home',
      label: settings.navLabels?.home || 'Home',
      isActive: activeView === 'home',
      onClick: () => {
        setCatMenuOpen(false);
        onNavigateView('home');
      },
    },
    {
      id: 'shop',
      label: settings.navLabels?.shop || 'Shop',
      isActive: activeView === 'product',
      onClick: () => {
        setCatMenuOpen(false);
        onNavigateView('home', 'catalog');
      },
    },
    {
      id: 'article',
      label: settings.navLabels?.journal || 'Blog',
      isActive: activeView === 'article',
      onClick: () => {
        setCatMenuOpen(false);
        onNavigateView('home', 'journal');
      },
    },
    {
      id: 'deals',
      label: 'Deals',
      isActive: false,
      onClick: () => {
        setCatMenuOpen(false);
        onOpenDeals();
      },
    },
    {
      id: 'compare',
      label: 'Compare',
      isActive: activeView === 'compare',
      badge: compareCount,
      onClick: () => {
        setCatMenuOpen(false);
        onNavigateView('compare');
      },
    },
    {
      id: 'admin',
      label: settings.navLabels?.admin || 'Studio',
      isActive: activeView === 'admin',
      onClick: () => {
        setCatMenuOpen(false);
        onNavigateView('admin');
      },
    },
  ];

  return (
    <motion.header
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={`sticky top-0 z-40 transition-all duration-200 ${
        isScrolled
          ? 'bg-white/95 dark:bg-[#10140D]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.65)]'
          : 'bg-white dark:bg-[#10140D] shadow-[0_1px_10px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_18px_rgba(0,0,0,0.55)]'
      }`}
    >
      {/* Row 1: Deep Olive Utility Bar */}
      {settings.showUtilityBar && (
        <div className="bg-[#2C3A14] dark:bg-[#0B0E09] text-white/95 text-[11px] sm:text-xs border-b border-transparent dark:border-[#1B2216]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-4 min-w-0 truncate"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Truck className="w-3.5 h-3.5 text-[#A3E635] shrink-0" />
                <span>Free Delivery over ${settings.freeShippingThreshold}</span>
              </span>
              <span className="hidden md:inline text-white/25" aria-hidden="true">
                |
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-[#A3E635] shrink-0" />
                <span>30 Days Easy Return</span>
              </span>
              <span className="hidden lg:inline text-white/25" aria-hidden="true">
                |
              </span>
              <span className="hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap">
                <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15] shrink-0" />
                <span>Trusted by 10K+ Customers</span>
              </span>
            </motion.div>

            <div className="hidden sm:flex items-center gap-3.5 shrink-0 text-white/90">
              <button
                type="button"
                onClick={onOpenOrders}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Track Order
              </button>
              <span className="text-white/25" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={onOpenChat}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Help
              </button>
              <span className="text-white/25" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => onNavigateView('home', 'footer')}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Contact
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Row 2: Crisp Single-Row Navigation */}
      <div className="border-b border-[#ECEEE8] dark:border-[#20271B]">
        <div
          className={`max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 transition-[height] duration-200 ${
            isScrolled ? 'h-14' : 'h-16'
          }`}
        >
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-5 min-w-0">
            <motion.a
              href="#top"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => {
                e.preventDefault();
                setCatMenuOpen(false);
                onNavigateView('home');
              }}
              className="inline-flex items-center shrink-0"
            >
              <GadgetChapterLogo label={fullStoreLabel} />
            </motion.a>

            <div className="hidden xl:block h-7 w-px bg-[#E4E7DE] dark:bg-[#232A1E] shrink-0" />

            <nav
              className="hidden xl:flex items-center gap-1 text-[13px] font-medium"
              aria-label="Main navigation"
            >
              {navItems.slice(0, 2).map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={item.onClick}
                  style={item.isActive ? { color: 'var(--gc-accent-fg)' } : undefined}
                  className={`relative px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                    item.isActive
                      ? 'font-semibold'
                      : 'text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216]'
                  }`}
                >
                  {item.isActive && (
                    <motion.span
                      layoutId="header-active-nav"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      style={{ backgroundColor: 'var(--gc-accent)' }}
                      className="absolute inset-0 rounded-full -z-0"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.button>
              ))}

              <div className="relative">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setCatMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216] whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${catMenuOpen ? 'rotate-180' : ''}`}
                  />
                </motion.button>
              </div>

              {navItems.slice(2).map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={item.onClick}
                  style={item.isActive ? { color: 'var(--gc-accent-fg)' } : undefined}
                  className={`relative px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                    item.isActive
                      ? 'font-semibold'
                      : 'text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216]'
                  }`}
                >
                  {item.isActive && (
                    <motion.span
                      layoutId="header-active-nav"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      style={{ backgroundColor: 'var(--gc-accent)' }}
                      className="absolute inset-0 rounded-full -z-0"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                        item.isActive
                          ? 'bg-black/15 dark:bg-black/20'
                          : 'bg-[#EEF3E4] dark:bg-[#1D2515] text-[var(--gc-accent)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </motion.button>
              ))}
            </nav>
          </div>

          {/* Right: Pill Search, Smooth Theme Toggle, User, Wishlist & Cart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <form
              onSubmit={handleFormSubmit}
              className="hidden md:flex items-center w-[210px] lg:w-[250px] h-10 rounded-full bg-[#F4F5F2] dark:bg-[#171C13] border border-[#E6E8E2] dark:border-[#262E20] px-3.5 focus-within:border-[var(--gc-accent)] transition-colors"
            >
              <Search className="w-4 h-4 text-[#6B7280] dark:text-zinc-400 shrink-0 mr-2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search gadgets..."
                aria-label="Search gadgets"
                className="w-full min-w-0 bg-transparent text-xs text-[#18181B] dark:text-white placeholder:text-[#71717A] dark:placeholder:text-zinc-500 focus:outline-none"
              />
            </form>

            {/* Smooth Light / Dark Theme Toggle */}
            <motion.button
              type="button"
              onClick={onToggleTheme}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={themeMode === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="w-9 h-9 rounded-full border border-[#E6E8E2] dark:border-[#273020] bg-[#F6F7F4] dark:bg-[#171C13] text-[#18181B] dark:text-[#A3E635] hover:border-[var(--gc-accent)] flex items-center justify-center transition-colors shrink-0 overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {themeMode === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -65, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 65, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center"
                  >
                    <Sun className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 65, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -65, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center"
                  >
                    <Moon className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={onOpenWishlist}
              aria-label={`Saved wishlist (${wishlistCount})`}
              className="hidden sm:inline-flex relative p-2 rounded-full text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistCount > 0 && (
                <span
                  style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                  className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
                >
                  {wishlistCount}
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={() =>
                onNavigateView(
                  currentUser && (currentUser.role === 'admin' || currentUser.role === 'moderator')
                    ? 'admin'
                    : 'account'
                )
              }
              aria-label={currentUser ? `Account (${currentUser.name})` : 'Sign in or Account'}
              title={currentUser ? `${currentUser.name} (${currentUser.role})` : 'Gmail / Studio Account'}
              className="relative p-2 rounded-full text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216] transition-colors"
            >
              <User className="w-5 h-5" />
              {currentUser && (
                <span
                  style={{ backgroundColor: 'var(--gc-accent)' }}
                  className="absolute bottom-1 right-1 w-2 h-2 rounded-full ring-2 ring-white dark:ring-[#10140D]"
                />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={onOpenCart}
              title={isCartLocked ? 'Cart Locked — No Access' : `Open shopping cart (${cartCount} items)`}
              aria-label={
                isCartLocked
                  ? 'Shopping cart locked — no access'
                  : `Open shopping cart (${cartCount} items)`
              }
              className={`relative p-2 rounded-full transition-colors ${
                isCartLocked
                  ? 'text-[#64748B] dark:text-zinc-400 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216]'
                  : 'text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216]'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {isCartLocked ? (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-[#18181B] flex items-center justify-center shadow-xs"
                >
                  <Lock className="w-2.5 h-2.5" />
                </span>
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.65, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.65, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                    style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {cartCount}
                  </motion.span>
                </AnimatePresence>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle mobile navigation"
              className="xl:hidden p-2 rounded-full text-[#18181B] dark:text-zinc-200 hover:bg-[#F3F5EE] dark:hover:bg-[#1B2216]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>

        {/* Category Dropdown Menu (Desktop) */}
        <AnimatePresence>
          {catMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white dark:bg-[#141812] border-t border-[#ECEEE8] dark:border-[#232A1E] shadow-md"
            >
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => (
                  <motion.button
                    key={cat.id}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onNavigateView('home', 'catalog');
                      setCatMenuOpen(false);
                    }}
                    style={
                      selectedCategory === cat.id
                        ? { backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }
                        : undefined
                    }
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      selectedCategory === cat.id
                        ? ''
                        : 'bg-[#F4F5F2] dark:bg-[#171C13] text-[#334155] dark:text-zinc-200 hover:bg-[#E7EADE] dark:hover:bg-[#232A1E]'
                    }`}
                  >
                    {cat.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Search + Compact Nav Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="xl:hidden bg-white dark:bg-[#141812] border-t border-[#ECEEE8] dark:border-[#232A1E] px-4 py-4 space-y-3"
            >
              <form
                onSubmit={(e) => {
                  handleFormSubmit(e);
                  setMobileMenuOpen(false);
                }}
                className="md:hidden flex items-center h-10 rounded-full bg-[#F4F5F2] dark:bg-[#171C13] border border-[#E6E8E2] dark:border-[#262E20] px-3.5"
              >
                <Search className="w-4 h-4 text-[#6B7280] dark:text-zinc-400 mr-2 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search gadgets..."
                  className="w-full bg-transparent text-xs text-[#18181B] dark:text-white focus:outline-none"
                />
              </form>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView('home');
                    setMobileMenuOpen(false);
                  }}
                  style={
                    activeView === 'home'
                      ? { backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }
                      : undefined
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                    activeView === 'home'
                      ? ''
                      : 'bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200'
                  }`}
                >
                  {settings.navLabels?.home || 'Home'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView('home', 'catalog');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200"
                >
                  {settings.navLabels?.shop || 'Shop'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenDeals();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200"
                >
                  Deals
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView('home', 'journal');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200"
                >
                  {settings.navLabels?.journal || 'Blog'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView('compare');
                    setMobileMenuOpen(false);
                  }}
                  style={
                    activeView === 'compare'
                      ? { backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }
                      : undefined
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                    activeView === 'compare'
                      ? ''
                      : 'bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200'
                  }`}
                >
                  Compare {compareCount > 0 ? `(${compareCount})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView('account');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200"
                >
                  {settings.navLabels?.account || 'Account'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateView('admin');
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F5F2] dark:bg-[#171C13] text-[#18181B] dark:text-zinc-200"
                >
                  {settings.navLabels?.admin || 'Studio'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};
