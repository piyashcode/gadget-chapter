export type CategoryId =
  | 'all'
  | 'headsets'
  | 'phones'
  | 'laptops'
  | 'wearables'
  | 'accessories'
  | 'gaming'
  | 'cameras'
  | 'smarthome';

export type CollectionFilter = 'new' | 'featured' | 'must-see' | 'top-selected';

export type VisualModelType =
  | 'headset-over-ear'
  | 'headset-studio'
  | 'camera-mirrorless'
  | 'camera-compact'
  | 'laptop-ultrabook'
  | 'laptop-pro'
  | 'phone-flagship'
  | 'phone-minimal'
  | 'watch-ultra'
  | 'speaker-spatial'
  | 'earbuds-pro'
  | 'controller-pro';

export interface ProductFinish {
  name: string;
  hex: string;
  accentHex: string;
}

export interface KeyHighlight {
  icon: 'battery' | 'fast-charge' | 'call' | 'sensor' | 'chip' | 'display' | 'water' | 'spatial';
  label: string;
  sublabel: string;
}

export interface TechSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  collections: CollectionFilter[];
  price: number;
  originalPrice?: number;
  stockStatus: 'In Stock' | 'Limited Run';
  shortSummary: string;
  description: string;
  visualType: VisualModelType;
  finishes: ProductFinish[];
  highlights: KeyHighlight[];
  specs: TechSpec[];
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  productId: string;
  finishName: string;
  finishHex: string;
  quantity: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  verifiedPurchase: boolean;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: 'sslcommerz' | 'bkash' | 'nagad' | 'cod' | 'card' | 'wallet' | 'stripe';
  paymentProvider?: string;
  paymentStatus?: 'Paid' | 'Pending Payment' | 'Pay on Delivery';
  transactionRef?: string;
  mobileWalletNumber?: string;
  sslcommerzChannel?: string;
  courierPartner?: 'Steadfast' | 'Pathao' | 'RedX';
  trackingCode?: string;
  wooOrderSynced?: boolean;
  wcOrderKey?: string;
  promoCodeUsed?: string;
  items: Array<{
    productId: string;
    name: string;
    brand: string;
    finishName: string;
    unitPrice: number;
    quantity: number;
    visualType: VisualModelType;
    finishHex: string;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: 'Confirmed — Preparing Shipment' | 'Packed at Hub' | 'In Transit' | 'Delivered';
}

export type BlogTopic = 'All Stories' | 'Audio Lab' | 'Optics & Imaging' | 'Chipsets & Laptops' | 'Buying Guides';

export interface ArticleBenchmark {
  label: string;
  deviceA: string;
  scoreA: number;
  deviceB: string;
  scoreB: number;
  unit: string;
}

export interface TechArticle {
  id: string;
  slug: string;
  topic: Exclude<BlogTopic, 'All Stories'>;
  publishedAt: string;
  readTime: string;
  author: {
    name: string;
    role: string;
  };
  title: string;
  deck: string;
  coverVariant: 'acoustics' | 'optics' | 'silicon' | 'desk-ecosystem';
  keyTakeaways: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
  benchmark?: ArticleBenchmark;
  mentionedProductIds: string[];
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  ctaLabel: string;
  productId: string;
  visualType: VisualModelType;
  colorHex: string;
  accentHex: string;
}

export interface TrustItem {
  id: string;
  icon: 'truck' | 'returns' | 'shield' | 'gift' | 'support';
  title: string;
  subtitle: string;
}

export interface WebsiteSettings {
  themeMode: 'light' | 'dark';
  accentColor: string;
  radiusStyle: 'sharp' | 'balanced' | 'rounded';
  storeName: string;
  storeAccentName: string;
  announcementText: string;
  showUtilityBar: boolean;
  showHero: boolean;
  showTrustStrip: boolean;
  showCatalog: boolean;
  showJournal: boolean;
  catalogHeading: string;
  journalHeading: string;
  navLabels: {
    home: string;
    shop: string;
    journal: string;
    account: string;
    admin: string;
  };
  heroSlides: HeroSlide[];
  trustItems: TrustItem[];
  heroKicker: string;
  heroTitle: string;
  heroPriceLabel: string;
  freeShippingThreshold: number;
  shippingFee: number;
  promoCode: string;
  promoDiscountPercent: number;
  supportEmail: string;
  supportPhone: string;
  whatsappNumber?: string;
  wooCommerceSiteUrl?: string;
  defaultCourier?: 'Steadfast' | 'Pathao' | 'RedX';
  paymentGatewayLocked?: boolean;
  courierLocked?: boolean;
  cartLocked?: boolean;
  storeLocation: string;
  footerSummary: string;
  copyrightText: string;
}

