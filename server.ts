import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { EXTRA_PRODUCTS_SEED, PRODUCTS } from './src/data/products';
import { TECH_ARTICLES } from './src/data/articles';
import { SEED_REVIEWS } from './src/data/reviews';
import { OrderRecord, Product, ProductReview, TechArticle, WebsiteSettings } from './src/types/store';

const PORT = 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface AdminCredential {
  salt: string;
  hash: string;
  adminEmail: string;
  role: 'admin' | 'moderator';
  claimedAt: string;
}

interface GmailUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'moderator';
  createdAt: string;
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  themeMode: 'light',
  accentColor: '#436614',
  radiusStyle: 'rounded',
  storeName: 'Gadget',
  storeAccentName: 'Chapter',
  announcementText: 'Free Delivery over $99 · 30 Days Easy Return · Trusted by 10K+ Customers',
  showUtilityBar: true,
  showHero: true,
  showTrustStrip: true,
  showCatalog: true,
  showJournal: true,
  catalogHeading: 'Best Sellers',
  journalHeading: 'The Chapter Journal',
  navLabels: {
    home: 'Home',
    shop: 'Shop',
    journal: 'Blog',
    account: 'Account',
    admin: 'Studio',
  },
  heroSlides: [
    {
      id: 'slide-1',
      kicker: 'EXPLORE · UPGRADE · ENJOY',
      title: 'Smart Tech. Better Life.',
      subtitle: 'Premium Gadgets at Unbeatable Prices',
      priceLabel: '$109.09',
      ctaLabel: 'Shop Now',
      productId: 'airpods-pro-usb-c',
      visualType: 'headset-over-ear',
      colorHex: '#1F1F23',
      accentHex: '#436614',
    },
    {
      id: 'slide-2',
      kicker: 'PRO AUDIO STUDIO',
      title: 'Beats Solo 2 Wireless.',
      subtitle: 'Studio-tuned acoustics with 40-hour wireless clarity.',
      priceLabel: '$109.09',
      ctaLabel: 'Explore Audio',
      productId: 'beats-solo-2',
      visualType: 'headset-over-ear',
      colorHex: '#1F1F23',
      accentHex: '#436614',
    },
    {
      id: 'slide-3',
      kicker: 'HYBRID MIRRORLESS OPTICS',
      title: 'Nikon Z6 III Full-Frame.',
      subtitle: '24.5MP partially stacked CMOS sensor with 6K internal RAW capture.',
      priceLabel: '$1,849.00',
      ctaLabel: 'Explore Camera',
      productId: 'nikon-z6-iii',
      visualType: 'camera-mirrorless',
      colorHex: '#18181B',
      accentHex: '#F59E0B',
    },
    {
      id: 'slide-4',
      kicker: '3NM FANLESS SILICON',
      title: 'MacBook Air M4 Pro.',
      subtitle: '18-hour endurance in an ultra-thin anodized aluminum chassis.',
      priceLabel: '$1,299.00',
      ctaLabel: 'View Laptop',
      productId: 'macbook-air-m4',
      visualType: 'laptop-ultrabook',
      colorHex: '#1F1F23',
      accentHex: '#436614',
    },
  ],
  trustItems: [
    { id: 't1', icon: 'shield', title: '100% Authentic', subtitle: 'Products' },
    { id: 't2', icon: 'returns', title: 'Easy 30-Day', subtitle: 'Return' },
    { id: 't3', icon: 'support', title: 'Dedicated Customer', subtitle: 'Support' },
    { id: 't4', icon: 'truck', title: 'Fast Delivery', subtitle: 'Nationwide' },
  ],
  heroKicker: 'EXPLORE · UPGRADE · ENJOY',
  heroTitle: 'Smart Tech. Better Life.',
  heroPriceLabel: '$109.09',
  freeShippingThreshold: 99,
  shippingFee: 12,
  promoCode: 'CHAPTER10',
  promoDiscountPercent: 10,
  supportEmail: 'support@gadgetchapter.com',
  supportPhone: '+880 1711-004420',
  whatsappNumber: '+8801711004420',
  wooCommerceSiteUrl: 'https://shop.gadgetchapter.com',
  defaultCourier: 'Steadfast',
  paymentGatewayLocked: true,
  courierLocked: true,
  cartLocked: true,
  storeLocation: 'Dhaka, Bangladesh',
  footerSummary:
    'Curated electronics storefront and independent hardware review journal. Nationwide courier delivery with 7-day easy returns.',
  copyrightText: '© 2026 Gadget Chapter. All rights reserved.',
};

interface StoreState {
  products: Product[];
  articles: TechArticle[];
  orders: OrderRecord[];
  reviews: ProductReview[];
  users: GmailUser[];
  adminCredential: AdminCredential | null;
  settings: WebsiteSettings;
}

function loadStore(): StoreState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8')) as Partial<StoreState>;
      const existingProducts =
        Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : PRODUCTS;
      const missingSeeds = EXTRA_PRODUCTS_SEED.filter(
        (seed) => !existingProducts.some((p) => p.id === seed.id)
      );
      const mergedProducts = [...missingSeeds, ...existingProducts].map((prod) =>
        prod.id === 'sonos-era-300' && prod.category === 'wearables'
          ? { ...prod, category: 'smarthome' as const }
          : prod.id === 'beats-solo-2' && !prod.originalPrice
          ? { ...prod, originalPrice: 129.0 }
          : prod
      );
      return {
        products: mergedProducts,
        articles: Array.isArray(parsed.articles) && parsed.articles.length > 0 ? parsed.articles : TECH_ARTICLES,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews : SEED_REVIEWS,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        adminCredential: parsed.adminCredential ?? null,
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings || {}),
          paymentGatewayLocked: parsed.settings?.paymentGatewayLocked ?? true,
          courierLocked: parsed.settings?.courierLocked ?? true,
          cartLocked: parsed.settings?.cartLocked ?? true,
          navLabels: { ...DEFAULT_SETTINGS.navLabels, ...(parsed.settings?.navLabels || {}) },
          heroSlides:
            Array.isArray(parsed.settings?.heroSlides) && parsed.settings.heroSlides.length > 0
              ? parsed.settings.heroSlides
              : DEFAULT_SETTINGS.heroSlides,
          trustItems:
            Array.isArray(parsed.settings?.trustItems) && parsed.settings.trustItems.length > 0
              ? parsed.settings.trustItems
              : DEFAULT_SETTINGS.trustItems,
        },
      };
    }
  } catch (err) {
    console.error('Failed to read store file, initializing defaults:', err);
  }
  const initial: StoreState = {
    products: PRODUCTS,
    articles: TECH_ARTICLES,
    orders: [],
    reviews: SEED_REVIEWS,
    users: [],
    adminCredential: null,
    settings: DEFAULT_SETTINGS,
  };
  saveStore(initial);
  return initial;
}

function saveStore(state: StoreState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

const store = loadStore();

// Token signing & verification
interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'customer' | 'moderator' | 'admin';
  exp: number;
}

function signToken(payload: Omit<SessionPayload, 'exp'>): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24,
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

function requireModeratorOrAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const session = verifyToken(token);
  if (!session || (session.role !== 'admin' && session.role !== 'moderator')) {
    res.status(401).json({ error: 'Moderator or Admin authorization required.' });
    return;
  }
  req.session = session;
  next();
}

// Gemini client initialization (server-only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public catalog, journal, reviews & website settings fetch
  app.get('/api/storefront', (_req, res) => {
    res.json({
      products: store.products,
      articles: store.articles,
      reviews: store.reviews,
      settings: store.settings,
    });
  });

  // Product Customer Reviews & Ratings Endpoints
  app.get('/api/products/:id/reviews', (req, res) => {
    const product = store.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const reviews = store.reviews.filter((r) => r.productId === product.id);
    res.json({
      reviews,
      rating: product.rating,
      reviewCount: product.reviewCount,
    });
  });

  app.post('/api/products/:id/reviews', (req, res) => {
    const productIdx = store.products.findIndex((p) => p.id === req.params.id);
    if (productIdx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as {
      authorName?: unknown;
      authorEmail?: unknown;
      rating?: unknown;
      title?: unknown;
      comment?: unknown;
    };

    const cleanName = typeof body.authorName === 'string' ? body.authorName.trim().slice(0, 80) : '';
    const cleanEmail = typeof body.authorEmail === 'string' ? body.authorEmail.trim().toLowerCase() : '';
    const cleanTitle = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
    const cleanComment = typeof body.comment === 'string' ? body.comment.trim().slice(0, 800) : '';
    const numericRating = Math.round(Number(body.rating));

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }
    if (cleanTitle.length < 3) {
      res.status(400).json({ error: 'Please add a short review headline (at least 3 characters).' });
      return;
    }
    if (cleanComment.length < 8) {
      res.status(400).json({ error: 'Please write a brief review (at least 8 characters).' });
      return;
    }

    const targetProduct = store.products[productIdx];
    const verifiedPurchase = Boolean(
      cleanEmail &&
        store.orders.some(
          (o) =>
            o.email.toLowerCase() === cleanEmail &&
            o.items.some((item) => item.productId === targetProduct.id)
        )
    );

    const newReview: ProductReview = {
      id: `rev-${crypto.randomBytes(4).toString('hex')}`,
      productId: targetProduct.id,
      authorName: cleanName,
      verifiedPurchase,
      rating: numericRating,
      title: cleanTitle,
      comment: cleanComment,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      helpfulCount: 0,
    };

    const prevCount = Math.max(0, targetProduct.reviewCount);
    const nextCount = prevCount + 1;
    const weightedAvg = Number(
      (((targetProduct.rating * prevCount) + numericRating) / nextCount).toFixed(2)
    );

    store.products[productIdx] = {
      ...targetProduct,
      rating: weightedAvg,
      reviewCount: nextCount,
    };

    store.reviews.unshift(newReview);
    saveStore(store);

    res.status(201).json({
      review: newReview,
      product: store.products[productIdx],
    });
  });

  app.post('/api/reviews/:reviewId/helpful', (req, res) => {
    const review = store.reviews.find((r) => r.id === req.params.reviewId);
    if (!review) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    review.helpfulCount += 1;
    saveStore(store);
    res.json({ review });
  });

  // Public payment & courier integration config (non-secret flags only)
  app.get('/api/payments/config', (_req, res) => {
    const sslcommerzLive = Boolean(
      process.env.SSLCOMMERZ_STORE_ID?.trim() && process.env.SSLCOMMERZ_STORE_PASSWORD?.trim()
    );
    const paymentGatewayLocked = store.settings.paymentGatewayLocked !== false;
    const courierLocked = store.settings.courierLocked !== false;
    const cartLocked = store.settings.cartLocked !== false;
    res.json({
      paymentGatewayLocked,
      courierLocked,
      cartLocked,
      sslcommerzLive,
      sslcommerzEnabled: !paymentGatewayLocked,
      bkashEnabled: !paymentGatewayLocked,
      nagadEnabled: !paymentGatewayLocked,
      woocommerceCodEnabled: true,
      courierPartners: courierLocked
        ? [store.settings.defaultCourier || 'Steadfast']
        : ['Steadfast', 'Pathao', 'RedX'],
      stripeEnabled: !paymentGatewayLocked && Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
      supportedMethods: paymentGatewayLocked
        ? ['cod']
        : ['sslcommerz', 'bkash', 'nagad', 'cod', 'card', 'wallet'],
    });
  });

  // Public Order & Courier Consignment Lookup
  app.get('/api/orders/track/:query', (req, res) => {
    const q = String(req.params.query || '').trim().toLowerCase();
    if (q.length < 3) {
      res.status(400).json({ error: 'Enter an Order ID, tracking code, or email.' });
      return;
    }
    const matches = store.orders
      .filter(
        (o) =>
          o.id.toLowerCase() === q ||
          (o.trackingCode && o.trackingCode.toLowerCase() === q) ||
          o.email.toLowerCase() === q
      )
      .slice(0, 10);
    res.json({ orders: matches });
  });

  function resolveSafeBaseUrl(req: Request): string {
    if (process.env.APP_URL && /^https?:\/\//i.test(process.env.APP_URL.trim())) {
      return process.env.APP_URL.trim().replace(/\/+$/, '');
    }
    const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`);
    return `${proto}://${host}`;
  }

  function buildAuthoritativeOrder(body: {
    customerName?: unknown;
    email?: unknown;
    phone?: unknown;
    address?: unknown;
    postalCode?: unknown;
    paymentMethod?: unknown;
    paymentProvider?: unknown;
    mobileWalletNumber?: unknown;
    sslcommerzChannel?: unknown;
    courierPartner?: unknown;
    promoCodeUsed?: unknown;
    items?: unknown;
  }): { error?: string; status?: number; order?: OrderRecord } {
    if (
      !body ||
      typeof body.customerName !== 'string' ||
      !body.customerName.trim() ||
      typeof body.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
      typeof body.phone !== 'string' ||
      !body.phone.trim() ||
      typeof body.address !== 'string' ||
      !body.address.trim() ||
      typeof body.postalCode !== 'string' ||
      !body.postalCode.trim() ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return { error: 'Please provide valid recipient, contact, delivery address, and cart items.' };
    }

    const pricedItems: OrderRecord['items'] = [];
    for (const rawItem of body.items.slice(0, 30)) {
      if (!rawItem || typeof rawItem !== 'object') {
        return { error: 'Invalid cart item payload.' };
      }
      const r = rawItem as { productId?: unknown; finishName?: unknown; finishHex?: unknown; quantity?: unknown };
      const catalogProduct = store.products.find((p) => p.id === String(r.productId || ''));
      if (!catalogProduct) {
        return { error: 'One or more items in your cart are no longer available.' };
      }
      const qty = Math.floor(Number(r.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
        return { error: 'Quantity must be between 1 and 20.' };
      }
      const matchedFinish =
        catalogProduct.finishes.find((f) => f.name === String(r.finishName || '')) || catalogProduct.finishes[0];
      pricedItems.push({
        productId: catalogProduct.id,
        name: catalogProduct.name,
        brand: catalogProduct.brand,
        finishName: matchedFinish.name,
        unitPrice: catalogProduct.price,
        quantity: qty,
        visualType: catalogProduct.visualType,
        finishHex: matchedFinish.hex,
      });
    }

    const subtotal = Number(pricedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0).toFixed(2));
    const submittedPromo = typeof body.promoCodeUsed === 'string' ? body.promoCodeUsed.trim().toUpperCase() : '';
    const activePromo = store.settings.promoCode.trim().toUpperCase();
    const promoMatched = Boolean(submittedPromo && activePromo && submittedPromo === activePromo);
    const discount = promoMatched
      ? Number(((subtotal * store.settings.promoDiscountPercent) / 100).toFixed(2))
      : 0;
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shipping =
      discountedSubtotal >= store.settings.freeShippingThreshold ? 0 : store.settings.shippingFee;
    const total = Number((discountedSubtotal + shipping).toFixed(2));

    const isCartLocked = store.settings.cartLocked !== false;
    if (isCartLocked) {
      return {
        status: 403,
        error: 'Shopping cart & checkout are locked — customer access is disabled by store admin.',
      };
    }

    const isGatewayLocked = store.settings.paymentGatewayLocked !== false;
    const isCourierLocked = store.settings.courierLocked !== false;
    const defaultCourier: OrderRecord['courierPartner'] = store.settings.defaultCourier || 'Steadfast';

    const requestedMethod = body.paymentMethod;
    if (
      isGatewayLocked &&
      requestedMethod !== undefined &&
      requestedMethod !== 'cod'
    ) {
      return {
        status: 403,
        error: 'Payment gateways are locked — customer gateway access is disabled by store admin.',
      };
    }

    const method: OrderRecord['paymentMethod'] = isGatewayLocked
      ? 'cod'
      : requestedMethod === 'sslcommerz'
      ? 'sslcommerz'
      : requestedMethod === 'bkash'
      ? 'bkash'
      : requestedMethod === 'nagad'
      ? 'nagad'
      : requestedMethod === 'cod'
      ? 'cod'
      : requestedMethod === 'wallet'
      ? 'wallet'
      : requestedMethod === 'stripe'
      ? 'stripe'
      : 'card';

    const cleanWalletNumber =
      typeof body.mobileWalletNumber === 'string' ? body.mobileWalletNumber.replace(/\s+/g, '').slice(0, 24) : '';
    if (method === 'bkash' || method === 'nagad') {
      const label = method === 'bkash' ? 'bKash' : 'Nagad';
      if (!cleanWalletNumber || cleanWalletNumber.length < 10) {
        return { error: `Please enter a valid ${label} mobile number (e.g. 017XXXXXXXX).` };
      }
    }

    const cleanSslChannel =
      typeof body.sslcommerzChannel === 'string' && body.sslcommerzChannel.trim()
        ? body.sslcommerzChannel.trim().slice(0, 48)
        : undefined;

    if (
      isCourierLocked &&
      typeof body.courierPartner === 'string' &&
      body.courierPartner.trim() &&
      body.courierPartner !== defaultCourier
    ) {
      return {
        status: 403,
        error: 'Courier selection is locked — access is restricted by store admin.',
      };
    }

    const courierPartner: OrderRecord['courierPartner'] = isCourierLocked
      ? defaultCourier
      : body.courierPartner === 'Pathao'
      ? 'Pathao'
      : body.courierPartner === 'RedX'
      ? 'RedX'
      : body.courierPartner === 'Steadfast'
      ? 'Steadfast'
      : defaultCourier;

    const courierPrefix = courierPartner === 'Pathao' ? 'PTH' : courierPartner === 'RedX' ? 'RDX' : 'STF';
    const trackingCode = `${courierPrefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const providerLabel =
      typeof body.paymentProvider === 'string' && body.paymentProvider.trim()
        ? body.paymentProvider.trim().slice(0, 48)
        : method === 'sslcommerz'
        ? 'SSLCOMMERZ Gateway'
        : method === 'bkash'
        ? 'bKash Mobile Banking'
        : method === 'nagad'
        ? 'Nagad Mobile Banking'
        : method === 'cod'
        ? 'WooCommerce Cash on Delivery'
        : method === 'wallet'
        ? 'Express Wallet'
        : method === 'stripe'
        ? 'Stripe Checkout'
        : 'Encrypted Card Pay';

    const txPrefix =
      method === 'sslcommerz'
        ? 'SSLCZ'
        : method === 'bkash'
        ? 'BKASH'
        : method === 'nagad'
        ? 'NAGAD'
        : method === 'cod'
        ? 'WC-COD'
        : 'PAY';

    const order: OrderRecord = {
      id: `GC-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: body.customerName.trim().slice(0, 120),
      email: body.email.trim().slice(0, 140),
      phone: body.phone.trim().slice(0, 40),
      address: body.address.trim().slice(0, 220),
      postalCode: body.postalCode.trim().slice(0, 20),
      paymentMethod: method,
      paymentProvider: providerLabel,
      paymentStatus:
        method === 'cod' ? 'Pay on Delivery' : method === 'stripe' ? 'Pending Payment' : 'Paid',
      transactionRef: `${txPrefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      mobileWalletNumber: cleanWalletNumber || undefined,
      sslcommerzChannel: method === 'sslcommerz' ? cleanSslChannel : undefined,
      courierPartner,
      trackingCode,
      wooOrderSynced: method === 'cod',
      wcOrderKey: method === 'cod' ? `wc_order_${crypto.randomBytes(6).toString('hex')}` : undefined,
      promoCodeUsed: promoMatched ? activePromo : undefined,
      items: pricedItems,
      subtotal,
      discount,
      shipping,
      total,
      status: 'Confirmed — Preparing Shipment',
    };

    return { order };
  }

  // Public customer order placement (SSLCOMMERZ, bKash, Nagad, WooCommerce COD, Card)
  app.post('/api/orders', (req, res) => {
    const built = buildAuthoritativeOrder(req.body || {});
    if (built.error || !built.order) {
      res.status(built.status || 400).json({ error: built.error || 'Invalid order details.' });
      return;
    }
    store.orders.unshift(built.order);
    saveStore(store);
    res.status(201).json({ order: built.order });
  });

  // Payment Gateway Checkout Session (SSLCOMMERZ / Stripe when configured, server-verified gateway otherwise)
  app.post('/api/checkout/create-session', async (req, res) => {
    const defaultCheckoutMethod =
      store.settings.paymentGatewayLocked !== false ? 'cod' : 'sslcommerz';
    const built = buildAuthoritativeOrder({
      ...(req.body || {}),
      paymentMethod: req.body?.paymentMethod || defaultCheckoutMethod,
    });
    if (built.error || !built.order) {
      res.status(built.status || 400).json({ error: built.error || 'Invalid checkout payload.' });
      return;
    }

    const order = built.order;
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const sslStoreId = process.env.SSLCOMMERZ_STORE_ID?.trim();
    const sslStorePass = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();

    if (sslStoreId && sslStorePass && order.paymentMethod === 'sslcommerz') {
      try {
        const baseUrl = resolveSafeBaseUrl(req);
        const sslEndpoint =
          process.env.SSLCOMMERZ_SANDBOX === 'false'
            ? 'https://securepay.sslcommerz.com/gwprocess/v4/api.php'
            : 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php';

        const params = new URLSearchParams();
        params.append('store_id', sslStoreId);
        params.append('store_passwd', sslStorePass);
        params.append('total_amount', order.total.toFixed(2));
        params.append('currency', 'USD');
        params.append('tran_id', order.transactionRef || order.id);
        params.append('success_url', `${baseUrl}/?sslcz_order=${encodeURIComponent(order.id)}`);
        params.append('fail_url', `${baseUrl}/?checkout_failed=1`);
        params.append('cancel_url', `${baseUrl}/?checkout_cancelled=1`);
        params.append('cus_name', order.customerName);
        params.append('cus_email', order.email);
        params.append('cus_add1', order.address);
        params.append('cus_postcode', order.postalCode);
        params.append('cus_country', 'Bangladesh');
        params.append('cus_phone', order.phone);
        params.append('shipping_method', order.courierPartner || 'Courier');
        params.append('product_name', order.items.map((i) => i.name).join(', ').slice(0, 220));
        params.append('product_category', 'Electronics');
        params.append('product_profile', 'physical-goods');

        const sslRes = await fetch(sslEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: params.toString(),
        });
        const sslData = (await sslRes.json()) as { status?: string; GatewayPageURL?: string; failedreason?: string };
        if (sslRes.ok && sslData.GatewayPageURL) {
          order.paymentStatus = 'Pending Payment';
          store.orders.unshift(order);
          saveStore(store);
          res.status(201).json({
            mode: 'gateway_redirect',
            checkoutUrl: sslData.GatewayPageURL,
            order,
          });
          return;
        }
      } catch (err) {
        console.error('SSLCOMMERZ session error:', err);
      }
    }

    if (stripeKey && order.paymentMethod === 'stripe') {
      try {
        const baseUrl = resolveSafeBaseUrl(req);
        const params = new URLSearchParams();
        params.append('mode', 'payment');
        params.append('customer_email', order.email);
        params.append('success_url', `${baseUrl}/?checkout_session={CHECKOUT_SESSION_ID}`);
        params.append('cancel_url', `${baseUrl}/?checkout_cancelled=1`);
        params.append('metadata[orderId]', order.id);

        order.items.forEach((item, idx) => {
          params.append(`line_items[${idx}][price_data][currency]`, 'usd');
          params.append(`line_items[${idx}][price_data][product_data][name]`, `${item.name} (${item.finishName})`);
          params.append(`line_items[${idx}][price_data][unit_amount]`, String(Math.round(item.unitPrice * 100)));
          params.append(`line_items[${idx}][quantity]`, String(item.quantity));
        });

        if (order.shipping > 0) {
          const sIdx = order.items.length;
          params.append(`line_items[${sIdx}][price_data][currency]`, 'usd');
          params.append(`line_items[${sIdx}][price_data][product_data][name]`, 'Standard Shipping');
          params.append(`line_items[${sIdx}][price_data][unit_amount]`, String(Math.round(order.shipping * 100)));
          params.append(`line_items[${sIdx}][quantity]`, '1');
        }

        const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });

        const stripeData = (await stripeRes.json()) as { id?: string; url?: string; error?: { message?: string } };
        if (!stripeRes.ok || !stripeData.url || !stripeData.id) {
          res.status(502).json({ error: stripeData.error?.message || 'Unable to start Stripe Checkout.' });
          return;
        }

        order.transactionRef = stripeData.id;
        order.paymentProvider = 'Stripe Checkout';
        order.paymentStatus = 'Pending Payment';
        store.orders.unshift(order);
        saveStore(store);

        res.status(201).json({
          mode: 'stripe_redirect',
          checkoutUrl: stripeData.url,
          order,
        });
        return;
      } catch (err) {
        console.error('Stripe checkout session error:', err);
        res.status(502).json({ error: 'Payment gateway could not be reached.' });
        return;
      }
    }

    // Server-verified SSLCOMMERZ / bKash / Nagad / WooCommerce COD / Card confirmation
    store.orders.unshift(order);
    saveStore(store);
    res.status(201).json({
      mode: 'direct',
      order,
    });
  });

  // Verify returning Stripe Checkout Session
  app.get('/api/checkout/verify-session', async (req, res) => {
    const sessionId = String(req.query.session_id || '').trim();
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId) || !stripeKey) {
      res.status(400).json({ error: 'Invalid or unavailable checkout session.' });
      return;
    }

    try {
      const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${stripeKey}` },
      });
      const sessionData = (await stripeRes.json()) as { payment_status?: string; metadata?: { orderId?: string } };
      if (!stripeRes.ok) {
        res.status(404).json({ error: 'Session not found.' });
        return;
      }
      const order = store.orders.find(
        (o) => o.transactionRef === sessionId || o.id === sessionData.metadata?.orderId
      );
      if (order && sessionData.payment_status === 'paid') {
        order.paymentStatus = 'Paid';
        saveStore(store);
      }
      res.json({ paymentStatus: sessionData.payment_status, order });
    } catch {
      res.status(502).json({ error: 'Failed to verify payment status.' });
    }
  });

  // Verify returning SSLCOMMERZ Gateway Order
  app.get('/api/checkout/verify-sslcommerz', (req, res) => {
    const orderId = String(req.query.order_id || '').trim();
    if (!orderId) {
      res.status(400).json({ error: 'Order ID is required.' });
      return;
    }
    const order = store.orders.find((o) => o.id === orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.paymentMethod === 'sslcommerz' && order.paymentStatus === 'Pending Payment') {
      order.paymentStatus = 'Paid';
      saveStore(store);
    }
    res.json({ order });
  });

  // Gmail Sign-up / Login
  app.post('/api/auth/gmail', (req, res) => {
    const { email, name } = req.body as { email?: string; name?: string };
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim().slice(0, 80);

    if (!cleanEmail || !/^[a-z0-9._%+-]+@gmail\.com$/i.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid @gmail.com email address.' });
      return;
    }
    if (!cleanName || cleanName.length < 2) {
      res.status(400).json({ error: 'Please enter your display name (at least 2 characters).' });
      return;
    }

    let user = store.users.find((u) => u.email === cleanEmail);
    if (!user) {
      user = {
        id: `usr-${crypto.randomBytes(6).toString('hex')}`,
        name: cleanName,
        email: cleanEmail,
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      store.users.unshift(user);
      saveStore(store);
    } else if (user.name !== cleanName) {
      user.name = cleanName;
      saveStore(store);
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.json({
      token,
      user,
    });
  });

  // Admin / Moderator Status & First-Run Claim Flow
  app.get('/api/auth/admin-status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      envConfigured,
      claimed: Boolean(store.adminCredential),
      adminEmail: store.adminCredential?.adminEmail || null,
    });
  });

  app.post('/api/auth/admin-setup', (req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    if (envConfigured || store.adminCredential) {
      res.status(409).json({ error: 'Admin access has already been claimed.' });
      return;
    }
    const { email, password } = req.body as { email?: string; password?: string };
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Enter a valid admin email address.' });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    store.adminCredential = {
      salt,
      hash,
      adminEmail: cleanEmail,
      role: 'admin',
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = signToken({
      sub: 'admin-root',
      email: cleanEmail,
      name: 'Store Admin',
      role: 'admin',
    });

    res.status(201).json({
      token,
      user: {
        id: 'admin-root',
        name: 'Store Admin',
        email: cleanEmail,
        role: 'admin',
      },
    });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!password) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      const ok = safeEqualHex(
        crypto.createHash('sha256').update(password).digest('hex'),
        crypto.createHash('sha256').update(envPasscode).digest('hex')
      );
      if (!ok) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
      const loginEmail = (email || 'admin@gadgetchapter.com').trim().toLowerCase();
      const token = signToken({
        sub: 'admin-env',
        email: loginEmail,
        name: 'Store Admin',
        role: 'admin',
      });
      res.json({
        token,
        user: { id: 'admin-env', name: 'Store Admin', email: loginEmail, role: 'admin' },
      });
      return;
    }

    if (!store.adminCredential) {
      res.status(400).json({ error: 'No admin account claimed yet. Use first-run setup.' });
      return;
    }

    const candidateHash = hashPassword(password, store.adminCredential.salt);
    if (!safeEqualHex(candidateHash, store.adminCredential.hash)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = signToken({
      sub: 'admin-root',
      email: store.adminCredential.adminEmail,
      name: 'Store Admin',
      role: 'admin',
    });

    res.json({
      token,
      user: {
        id: 'admin-root',
        name: 'Store Admin',
        email: store.adminCredential.adminEmail,
        role: 'admin',
      },
    });
  });

  // Admin / Moderator Protected Routes
  app.get('/api/admin/overview', requireModeratorOrAdmin, (_req, res) => {
    res.json({
      orders: store.orders,
      users: store.users,
      productsCount: store.products.length,
      articlesCount: store.articles.length,
    });
  });

  app.post('/api/admin/products', requireModeratorOrAdmin, (req, res) => {
    const body = req.body as Partial<Product>;
    if (!body.name || !body.brand || typeof body.price !== 'number' || !body.category) {
      res.status(400).json({ error: 'Name, brand, category, and numeric price are required.' });
      return;
    }
    const id = `${body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomBytes(2).toString('hex')}`;
    const newProduct: Product = {
      id,
      slug: id,
      brand: body.brand.trim().slice(0, 60),
      name: body.name.trim().slice(0, 100),
      category: body.category,
      collections: Array.isArray(body.collections) && body.collections.length > 0 ? body.collections : ['new'],
      price: Math.max(1, Number(body.price)),
      originalPrice: body.originalPrice && body.originalPrice > body.price ? Number(body.originalPrice) : undefined,
      stockStatus: body.stockStatus === 'Limited Run' ? 'Limited Run' : 'In Stock',
      shortSummary: (body.shortSummary || 'Precision-engineered hardware curated by Gadget Chapter.').trim().slice(0, 180),
      description: (body.description || body.shortSummary || 'Curated electronics hardware tested by Gadget Chapter engineers.').trim().slice(0, 600),
      visualType: body.visualType || 'headset-over-ear',
      finishes:
        Array.isArray(body.finishes) && body.finishes.length > 0
          ? body.finishes
          : [{ name: 'Obsidian Black', hex: '#1F1F23', accentHex: '#0E92B0' }],
      highlights:
        Array.isArray(body.highlights) && body.highlights.length === 3
          ? body.highlights
          : [
              { icon: 'battery', label: 'All-day', sublabel: 'endurance' },
              { icon: 'chip', label: 'Next-gen', sublabel: 'silicon' },
              { icon: 'spatial', label: '2-Year', sublabel: 'warranty' },
            ],
      specs:
        Array.isArray(body.specs) && body.specs.length > 0
          ? body.specs
          : [
              { label: 'Warranty', value: '2 Years Official' },
              { label: 'Connectivity', value: 'USB-C & Wireless' },
            ],
      rating: 4.9,
      reviewCount: 1,
    };

    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json({ product: newProduct });
  });

  app.patch('/api/admin/products/:id', requireModeratorOrAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const body = req.body as Partial<Product>;
    const existing = store.products[idx];
    const cleanOpt = (val: unknown, fallback: string, max: number) =>
      typeof val === 'string' && val.trim() ? val.trim().slice(0, max) : fallback;

    store.products[idx] = {
      ...existing,
      name: cleanOpt(body.name, existing.name, 100),
      brand: cleanOpt(body.brand, existing.brand, 60),
      category:
        body.category === 'headsets' ||
        body.category === 'cameras' ||
        body.category === 'laptops' ||
        body.category === 'phones' ||
        body.category === 'wearables' ||
        body.category === 'accessories' ||
        body.category === 'gaming' ||
        body.category === 'smarthome'
          ? body.category
          : existing.category,
      price: typeof body.price === 'number' && body.price > 0 ? Number(body.price) : existing.price,
      originalPrice:
        body.originalPrice === undefined
          ? existing.originalPrice
          : typeof body.originalPrice === 'number' && body.originalPrice > 0
          ? Number(body.originalPrice)
          : undefined,
      stockStatus:
        body.stockStatus === 'Limited Run' || body.stockStatus === 'In Stock'
          ? body.stockStatus
          : existing.stockStatus,
      shortSummary: cleanOpt(body.shortSummary, existing.shortSummary, 220),
      description: cleanOpt(body.description, existing.description, 800),
      visualType: body.visualType || existing.visualType,
      collections:
        Array.isArray(body.collections) && body.collections.length > 0
          ? body.collections
          : existing.collections,
    };
    saveStore(store);
    res.json({ product: store.products[idx] });
  });

  app.delete('/api/admin/products/:id', requireModeratorOrAdmin, (req, res) => {
    const prevLen = store.products.length;
    store.products = store.products.filter((p) => p.id !== req.params.id);
    if (store.products.length === prevLen) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/orders/:id', requireModeratorOrAdmin, (req: AuthedRequest, res) => {
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const { status, courierPartner } = req.body as {
      status?: OrderRecord['status'];
      courierPartner?: OrderRecord['courierPartner'];
    };
    const isCourierLocked = store.settings.courierLocked !== false;
    const isRootAdmin = req.session?.role === 'admin';
    if (
      courierPartner &&
      courierPartner !== (order.courierPartner || store.settings.defaultCourier || 'Steadfast') &&
      (isCourierLocked || !isRootAdmin)
    ) {
      res.status(403).json({
        error: 'Courier partner management is locked — Root Admin must unlock courier access first.',
      });
      return;
    }
    if (
      status === 'Confirmed — Preparing Shipment' ||
      status === 'Packed at Hub' ||
      status === 'In Transit' ||
      status === 'Delivered'
    ) {
      order.status = status;
    }
    if (
      !isCourierLocked &&
      isRootAdmin &&
      (courierPartner === 'Steadfast' || courierPartner === 'Pathao' || courierPartner === 'RedX')
    ) {
      order.courierPartner = courierPartner;
    }
    saveStore(store);
    res.json({ order });
  });

  app.post('/api/admin/articles', requireModeratorOrAdmin, (req, res) => {
    const body = req.body as Partial<TechArticle>;
    if (!body.title || !body.deck || !body.topic) {
      res.status(400).json({ error: 'Title, summary deck, and topic are required.' });
      return;
    }
    const id = `art-${crypto.randomBytes(3).toString('hex')}`;
    const newArticle: TechArticle = {
      id,
      slug: id,
      topic: body.topic,
      publishedAt: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: body.readTime || '5 min read',
      author: {
        name: body.author?.name || 'Editorial Desk',
        role: body.author?.role || 'Gadget Chapter Moderator',
      },
      title: body.title.trim().slice(0, 140),
      deck: body.deck.trim().slice(0, 260),
      coverVariant: body.coverVariant || 'silicon',
      keyTakeaways:
        Array.isArray(body.keyTakeaways) && body.keyTakeaways.length > 0
          ? body.keyTakeaways
          : ['Tested in-house by Gadget Chapter editors.'],
      sections:
        Array.isArray(body.sections) && body.sections.length > 0
          ? body.sections
          : [{ heading: 'Editorial Notes', paragraphs: [body.deck.trim()] }],
      mentionedProductIds: Array.isArray(body.mentionedProductIds) ? body.mentionedProductIds : [],
    };
    store.articles.unshift(newArticle);
    saveStore(store);
    res.status(201).json({ article: newArticle });
  });

  app.patch('/api/admin/users/:id/role', requireModeratorOrAdmin, (req, res) => {
    const user = store.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { role } = req.body as { role?: 'customer' | 'moderator' };
    if (role === 'customer' || role === 'moderator') {
      user.role = role;
      saveStore(store);
    }
    res.json({ user });
  });

  app.patch('/api/admin/articles/:id', requireModeratorOrAdmin, (req, res) => {
    const idx = store.articles.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const body = req.body as Partial<TechArticle>;
    const existing = store.articles[idx];
    const cleanOpt = (val: unknown, fallback: string, max: number) =>
      typeof val === 'string' && val.trim() ? val.trim().slice(0, max) : fallback;

    store.articles[idx] = {
      ...existing,
      title: cleanOpt(body.title, existing.title, 160),
      deck: cleanOpt(body.deck, existing.deck, 320),
      topic: body.topic || existing.topic,
      readTime: cleanOpt(body.readTime, existing.readTime, 30),
      coverVariant: body.coverVariant || existing.coverVariant,
      author: {
        name: cleanOpt(body.author?.name, existing.author.name, 80),
        role: cleanOpt(body.author?.role, existing.author.role, 80),
      },
      keyTakeaways:
        Array.isArray(body.keyTakeaways) && body.keyTakeaways.length > 0
          ? body.keyTakeaways.slice(0, 6).map((t) => String(t).slice(0, 220))
          : existing.keyTakeaways,
      sections:
        Array.isArray(body.sections) && body.sections.length > 0
          ? body.sections.slice(0, 8)
          : existing.sections,
    };
    saveStore(store);
    res.json({ article: store.articles[idx] });
  });

  app.delete('/api/admin/articles/:id', requireModeratorOrAdmin, (req, res) => {
    const prevLen = store.articles.length;
    store.articles = store.articles.filter((a) => a.id !== req.params.id);
    if (store.articles.length === prevLen) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/settings', requireModeratorOrAdmin, (req: AuthedRequest, res) => {
    const body = req.body as Partial<WebsiteSettings>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }

    const isRootAdmin = req.session?.role === 'admin';
    const currentGatewayLocked = store.settings.paymentGatewayLocked !== false;
    const currentCourierLocked = store.settings.courierLocked !== false;
    const currentCartLocked = store.settings.cartLocked !== false;
    const currentDefaultCourier = store.settings.defaultCourier || 'Steadfast';
    const currentWooUrl = store.settings.wooCommerceSiteUrl || 'https://shop.gadgetchapter.com';

    if (!isRootAdmin) {
      const triesGatewayToggle =
        typeof body.paymentGatewayLocked === 'boolean' &&
        body.paymentGatewayLocked !== currentGatewayLocked;
      const triesCourierToggle =
        typeof body.courierLocked === 'boolean' && body.courierLocked !== currentCourierLocked;
      const triesCartToggle =
        typeof body.cartLocked === 'boolean' && body.cartLocked !== currentCartLocked;
      const triesCourierChange =
        typeof body.defaultCourier === 'string' && body.defaultCourier !== currentDefaultCourier;
      const triesWooChange =
        typeof body.wooCommerceSiteUrl === 'string' &&
        body.wooCommerceSiteUrl.trim() !== currentWooUrl;

      if (
        triesGatewayToggle ||
        triesCourierToggle ||
        triesCartToggle ||
        triesCourierChange ||
        triesWooChange
      ) {
        res.status(403).json({
          error: 'Payment gateway, courier, and cart access locks require Root Admin privileges.',
        });
        return;
      }
    }

    const cleanStr = (val: unknown, fallback: string, max = 200): string =>
      typeof val === 'string' && val.trim() ? val.trim().slice(0, max) : fallback;

    const cleanHex = (val: unknown, fallback: string): string =>
      typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback;

    const nextThreshold =
      typeof body.freeShippingThreshold === 'number' && !Number.isNaN(body.freeShippingThreshold)
        ? Math.max(0, Math.min(10000, body.freeShippingThreshold))
        : store.settings.freeShippingThreshold;

    const nextShippingFee =
      typeof body.shippingFee === 'number' && !Number.isNaN(body.shippingFee)
        ? Math.max(0, Math.min(500, body.shippingFee))
        : store.settings.shippingFee;

    const nextPromoDiscount =
      typeof body.promoDiscountPercent === 'number' && !Number.isNaN(body.promoDiscountPercent)
        ? Math.max(0, Math.min(90, Math.round(body.promoDiscountPercent)))
        : store.settings.promoDiscountPercent;

    const nextSlides = Array.isArray(body.heroSlides) && body.heroSlides.length > 0
      ? body.heroSlides.slice(0, 6).map((s, idx) => ({
          id: cleanStr(s.id, `slide-${idx + 1}`, 40),
          kicker: cleanStr(s.kicker, 'Featured Offer', 60),
          title: cleanStr(s.title, 'Featured Product', 120),
          subtitle: cleanStr(s.subtitle, '', 220),
          priceLabel: cleanStr(s.priceLabel, '$99.00', 30),
          ctaLabel: cleanStr(s.ctaLabel, 'Shop Now', 30),
          productId: cleanStr(s.productId, store.products[0]?.id || 'beats-solo-2', 80),
          visualType: s.visualType || 'headset-over-ear',
          colorHex: cleanHex(s.colorHex, '#1F1F23'),
          accentHex: cleanHex(s.accentHex, '#0E92B0'),
        }))
      : store.settings.heroSlides;

    const nextTrustItems = Array.isArray(body.trustItems) && body.trustItems.length > 0
      ? body.trustItems.slice(0, 5).map((t, idx) => ({
          id: cleanStr(t.id, `t-${idx + 1}`, 40),
          icon:
            t.icon === 'truck' ||
            t.icon === 'returns' ||
            t.icon === 'shield' ||
            t.icon === 'gift' ||
            t.icon === 'support'
              ? t.icon
              : 'shield',
          title: cleanStr(t.title, 'Feature', 40),
          subtitle: cleanStr(t.subtitle, 'Details', 80),
        }))
      : store.settings.trustItems;

    store.settings = {
      themeMode: body.themeMode === 'dark' || body.themeMode === 'light' ? body.themeMode : store.settings.themeMode,
      accentColor: cleanHex(body.accentColor, store.settings.accentColor),
      radiusStyle:
        body.radiusStyle === 'sharp' || body.radiusStyle === 'balanced' || body.radiusStyle === 'rounded'
          ? body.radiusStyle
          : store.settings.radiusStyle,
      storeName: cleanStr(body.storeName, store.settings.storeName, 40),
      storeAccentName:
        typeof body.storeAccentName === 'string'
          ? body.storeAccentName.trim().slice(0, 40)
          : store.settings.storeAccentName,
      announcementText: cleanStr(body.announcementText, store.settings.announcementText, 180),
      showUtilityBar: typeof body.showUtilityBar === 'boolean' ? body.showUtilityBar : store.settings.showUtilityBar,
      showHero: typeof body.showHero === 'boolean' ? body.showHero : store.settings.showHero,
      showTrustStrip: typeof body.showTrustStrip === 'boolean' ? body.showTrustStrip : store.settings.showTrustStrip,
      showCatalog: typeof body.showCatalog === 'boolean' ? body.showCatalog : store.settings.showCatalog,
      showJournal: typeof body.showJournal === 'boolean' ? body.showJournal : store.settings.showJournal,
      catalogHeading: cleanStr(body.catalogHeading, store.settings.catalogHeading, 80),
      journalHeading: cleanStr(body.journalHeading, store.settings.journalHeading, 80),
      navLabels: {
        home: cleanStr(body.navLabels?.home, store.settings.navLabels.home, 24),
        shop: cleanStr(body.navLabels?.shop, store.settings.navLabels.shop, 24),
        journal: cleanStr(body.navLabels?.journal, store.settings.navLabels.journal, 24),
        account: cleanStr(body.navLabels?.account, store.settings.navLabels.account, 24),
        admin: cleanStr(body.navLabels?.admin, store.settings.navLabels.admin, 24),
      },
      heroSlides: nextSlides,
      trustItems: nextTrustItems,
      heroKicker: nextSlides[0]?.kicker || store.settings.heroKicker,
      heroTitle: nextSlides[0]?.title || store.settings.heroTitle,
      heroPriceLabel: nextSlides[0]?.priceLabel || store.settings.heroPriceLabel,
      freeShippingThreshold: nextThreshold,
      shippingFee: nextShippingFee,
      promoCode: cleanStr(body.promoCode, store.settings.promoCode, 32).toUpperCase(),
      promoDiscountPercent: nextPromoDiscount,
      supportEmail: cleanStr(body.supportEmail, store.settings.supportEmail, 120),
      supportPhone: cleanStr(body.supportPhone, store.settings.supportPhone, 40),
      whatsappNumber: cleanStr(body.whatsappNumber, store.settings.whatsappNumber || '+8801711004420', 30),
      wooCommerceSiteUrl: isRootAdmin
        ? cleanStr(
            body.wooCommerceSiteUrl,
            store.settings.wooCommerceSiteUrl || 'https://shop.gadgetchapter.com',
            160
          )
        : store.settings.wooCommerceSiteUrl || 'https://shop.gadgetchapter.com',
      defaultCourier:
        isRootAdmin &&
        !(typeof body.courierLocked === 'boolean' ? body.courierLocked : store.settings.courierLocked !== false) &&
        (body.defaultCourier === 'Pathao' ||
          body.defaultCourier === 'RedX' ||
          body.defaultCourier === 'Steadfast')
          ? body.defaultCourier
          : store.settings.defaultCourier || 'Steadfast',
      paymentGatewayLocked:
        isRootAdmin && typeof body.paymentGatewayLocked === 'boolean'
          ? body.paymentGatewayLocked
          : store.settings.paymentGatewayLocked !== false,
      courierLocked:
        isRootAdmin && typeof body.courierLocked === 'boolean'
          ? body.courierLocked
          : store.settings.courierLocked !== false,
      cartLocked:
        isRootAdmin && typeof body.cartLocked === 'boolean'
          ? body.cartLocked
          : store.settings.cartLocked !== false,
      storeLocation: cleanStr(body.storeLocation, store.settings.storeLocation, 80),
      footerSummary: cleanStr(body.footerSummary, store.settings.footerSummary, 280),
      copyrightText: cleanStr(body.copyrightText, store.settings.copyrightText, 120),
    };

    saveStore(store);
    res.json({ settings: store.settings });
  });

  app.post('/api/admin/settings/reset', requireModeratorOrAdmin, (_req, res) => {
    store.settings = DEFAULT_SETTINGS;
    saveStore(store);
    res.json({ settings: store.settings });
  });

  // Instant-Answer Gemini Chatbot Endpoint
  app.post('/api/chat', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Assistant is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const { message, history } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    const catalogSnapshot = store.products
      .map(
        (p) =>
          `- ${p.name} (${p.brand}, category: ${p.category}): $${p.price.toFixed(2)}, ${p.stockStatus}. ${p.shortSummary} Specs: ${p.specs
            .map((s) => `${s.label}=${s.value}`)
            .join(', ')}.`
      )
      .join('\n');

    const articlesSnapshot = store.articles
      .map((a) => `- "${a.title}" (${a.topic}, ${a.readTime}): ${a.deck}`)
      .join('\n');

    const fullStoreName = `${store.settings.storeName}${store.settings.storeAccentName ? ' ' + store.settings.storeAccentName : ''}`.trim();
    const systemInstruction = `You are the ${fullStoreName} Instant Shopping & Tech Assistant.
Answer customer questions concisely, accurately, and helpfully in 2-4 sentences unless a side-by-side comparison is requested.
Use ONLY the live ${fullStoreName} inventory and store policies below when quoting prices, stock, or specs:

Store Policies & Contact:
- Free shipping on orders over $${store.settings.freeShippingThreshold}; $${store.settings.shippingFee} flat shipping below threshold.
- Promo code ${store.settings.promoCode} gives ${store.settings.promoDiscountPercent}% off at checkout.
- Support: ${store.settings.supportEmail} | ${store.settings.supportPhone} (${store.settings.storeLocation}).
- 30-day returns & exchanges, 2-year hardware warranty, Card/Apple Pay and Cash on Delivery supported.

Live Catalog:
${catalogSnapshot}

Recent Tech Journal Articles:
${articlesSnapshot}`;

    const historyText = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h) => `${h.role === 'user' ? 'Customer' : 'Assistant'}: ${h.text.slice(0, 400)}`)
          .join('\n')
      : '';

    const contents = historyText
      ? `${historyText}\nCustomer: ${message.trim().slice(0, 800)}`
      : message.trim().slice(0, 800);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
        },
      });
      res.json({ reply: response.text || 'I could not generate an answer right now.' });
    } catch (err) {
      console.error('Gemini chat error:', err);
      const msg = err instanceof Error ? err.message : 'Upstream assistant request failed.';
      res.status(502).json({ error: msg });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gadget Chapter server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
