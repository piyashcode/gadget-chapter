import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem, OrderRecord, Product, WebsiteSettings } from '../types/store';
import { HardwareVisual } from './HardwareVisuals';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  settings: WebsiteSettings;
  defaultName?: string;
  defaultEmail?: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, finishName: string, delta: number) => void;
  onRemoveItem: (productId: string, finishName: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  products,
  settings,
  defaultName = '',
  defaultEmail = '',
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const freeShippingThreshold = settings.freeShippingThreshold;
  const shippingFee = settings.shippingFee;
  const activePromoCode = settings.promoCode.trim().toUpperCase();
  const promoRate = settings.promoDiscountPercent / 100;

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);
  const [gatewayRedirectUrl, setGatewayRedirectUrl] = useState<string | null>(null);
  const [sslcommerzLive, setSslcommerzLive] = useState(false);
  const [stripeEnabled, setStripeEnabled] = useState(false);

  const isGatewayLocked = settings.paymentGatewayLocked !== false;
  const isCourierLocked = settings.courierLocked !== false;
  const isCartLocked = settings.cartLocked !== false;

  const [customerName, setCustomerName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'sslcommerz' | 'bkash' | 'nagad' | 'cod' | 'card' | 'wallet' | 'stripe'
  >(isGatewayLocked ? 'cod' : 'sslcommerz');
  const [sslcommerzChannel, setSslcommerzChannel] = useState<string>('All Cards & Net Banking');
  const [mobileWalletNumber, setMobileWalletNumber] = useState('');
  const [courierPartner, setCourierPartner] = useState<'Steadfast' | 'Pathao' | 'RedX'>(
    settings.defaultCourier || 'Steadfast'
  );
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isGatewayLocked && paymentMethod !== 'cod') {
      setPaymentMethod('cod');
    }
  }, [isGatewayLocked, paymentMethod]);

  useEffect(() => {
    if (isCourierLocked) {
      setCourierPartner(settings.defaultCourier || 'Steadfast');
    }
  }, [isCourierLocked, settings.defaultCourier]);

  useEffect(() => {
    if (isCartLocked && step === 'checkout') {
      setStep('cart');
    }
  }, [isCartLocked, step]);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.stripeEnabled === 'boolean') {
          setStripeEnabled(data.stripeEnabled);
        }
        if (typeof data?.sslcommerzLive === 'boolean') {
          setSslcommerzLive(data.sslcommerzLive);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (defaultName && !customerName) setCustomerName(defaultName);
    if (defaultEmail && !email) setEmail(defaultEmail);
  }, [defaultName, defaultEmail, customerName, email]);

  useEffect(() => {
    if (!isOpen) {
      if (step === 'confirmed') {
        setStep('cart');
        setGatewayRedirectUrl(null);
      }
      setFormError('');
    }
  }, [isOpen, step]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const detailedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const discount = promoApplied ? subtotal * promoRate : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping = detailedItems.length === 0 ? 0 : discountedSubtotal >= freeShippingThreshold ? 0 : shippingFee;
  const total = discountedSubtotal + shipping;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - discountedSubtotal);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (activePromoCode && promoInput.trim().toUpperCase() === activePromoCode) {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError(`Invalid code. Try ${activePromoCode} for ${settings.promoDiscountPercent}% off.`);
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCartLocked) {
      setFormError('Shopping cart & checkout are locked — no customer access.');
      return;
    }
    if (!customerName.trim() || !email.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Please complete all delivery and contact fields.');
      return;
    }

    if (isGatewayLocked && paymentMethod !== 'cod') {
      setFormError('Payment gateways are currently locked by store admin.');
      return;
    }

    if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && mobileWalletNumber.replace(/\s+/g, '').length < 10) {
      setFormError(
        `Please enter your 11-digit ${paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} mobile banking number.`
      );
      return;
    }

    setSubmitting(true);
    setFormError('');

    const providerLabel =
      paymentMethod === 'sslcommerz'
        ? 'SSLCOMMERZ Gateway'
        : paymentMethod === 'bkash'
        ? 'bKash Mobile Banking'
        : paymentMethod === 'nagad'
        ? 'Nagad Mobile Banking'
        : paymentMethod === 'cod'
        ? 'WooCommerce Cash on Delivery'
        : paymentMethod === 'stripe'
        ? 'Stripe Checkout'
        : 'Visa / Mastercard';

    const orderPayload = {
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      paymentProvider: providerLabel,
      mobileWalletNumber:
        paymentMethod === 'bkash' || paymentMethod === 'nagad'
          ? mobileWalletNumber.replace(/\s+/g, '')
          : undefined,
      sslcommerzChannel: paymentMethod === 'sslcommerz' ? sslcommerzChannel : undefined,
      courierPartner,
      promoCodeUsed: promoApplied ? activePromoCode : '',
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        brand: entry.product.brand,
        finishName: entry.finishName,
        unitPrice: entry.product.price,
        quantity: entry.quantity,
        visualType: entry.product.visualType,
        finishHex: entry.finishHex,
      })),
    };

    try {
      const res = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setFormError(data?.error || 'Could not authorize payment. Please verify your details.');
        setSubmitting(false);
        return;
      }

      if ((data?.mode === 'stripe_redirect' || data?.mode === 'gateway_redirect') && data?.checkoutUrl) {
        setGatewayRedirectUrl(data.checkoutUrl);
      } else {
        setGatewayRedirectUrl(null);
      }

      onPlaceOrder(data.order);
      setLatestOrder(data.order);
      setStep('confirmed');
      setSubmitting(false);
      return;
    } catch {
      setFormError('Unable to reach payment gateway right now. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="bg-white dark:bg-[#181B20] w-full max-w-[460px] h-[100dvh] flex flex-col shadow-2xl text-[#18181B] dark:text-white"
          >
        <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#2A2F37] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="p-1 text-[#475569] dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-white">
              {step === 'cart' && 'My Cart'}
              {step === 'checkout' && 'Payment Gateway Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#22262E] flex items-center justify-center text-[#475569] dark:text-zinc-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'cart' && (
          <>
            {detailedItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
                    isCartLocked
                      ? 'bg-amber-50 dark:bg-amber-950/35 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                      : 'bg-[#F1F5F9] dark:bg-[#22262E]'
                  }`}
                  style={isCartLocked ? undefined : { color: 'var(--gc-accent)' }}
                >
                  {isCartLocked ? <Lock className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
                </div>
                <p className="font-display text-base font-semibold text-[#18181B] dark:text-white mb-1">
                  {isCartLocked ? 'Shopping Cart Locked' : 'Your cart is empty'}
                </p>
                <p className="text-sm text-[#64748B] dark:text-zinc-400 mb-6">
                  {isCartLocked
                    ? 'Cart and checkout access are currently locked by the store admin.'
                    : `Free shipping unlocks on orders over $${freeShippingThreshold}.`}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    backgroundColor: 'var(--gc-accent)',
                    color: 'var(--gc-accent-fg)',
                    borderRadius: 'var(--gc-radius)',
                  }}
                  className="px-5 py-2.5 hover:opacity-90 text-sm font-semibold"
                >
                  {isCartLocked ? 'Back to Storefront' : 'Browse Gadgets'}
                </button>
              </div>
            ) : (
              <>
                {isCartLocked && (
                  <div className="px-6 py-3 bg-amber-50/85 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 shrink-0">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Cart Locked — No Access</p>
                      <p className="text-[11px] opacity-90">
                        Cart modifications and checkout are currently locked by store admin.
                      </p>
                    </div>
                  </div>
                )}
                <div className="px-6 py-3 bg-[#F8FAFC] dark:bg-[#111318] border-b border-[#E5E7EB] dark:border-[#2A2F37] shrink-0">
                  <p className="text-xs text-[#475569] dark:text-zinc-300 mb-2 tabular-nums">
                    {remainingForFreeShipping === 0
                      ? 'You unlocked free standard shipping!'
                      : `Add $${remainingForFreeShipping.toFixed(2)} more for free shipping.`}
                  </p>
                  <div className="h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#242830] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        backgroundColor: 'var(--gc-accent)',
                        width: `${
                          freeShippingThreshold > 0
                            ? Math.min(100, (discountedSubtotal / freeShippingThreshold) * 100)
                            : 100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-y-contain px-6 py-4 divide-y divide-[#F1F5F9] dark:divide-[#242830]">
                  {detailedItems.map(({ product, finishName, finishHex, quantity }) => (
                    <div key={`${product.id}-${finishName}`} className="py-4 flex gap-4">
                      <div
                        style={{ borderRadius: 'var(--gc-radius)' }}
                        className="w-20 h-20 bg-[#F8FAFC] dark:bg-[#111318] border border-[#E2E8F0] dark:border-[#2A2F37] p-2 shrink-0 flex items-center justify-center"
                      >
                        <HardwareVisual type={product.visualType} colorHex={finishHex} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#18181B] dark:text-white truncate">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-0.5">{finishName}</p>
                          </div>
                          <button
                            type="button"
                            disabled={isCartLocked}
                            onClick={() => !isCartLocked && onRemoveItem(product.id, finishName)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-[#94A3B8] hover:text-[#DC2626] disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div
                            style={{ borderRadius: 'var(--gc-radius)' }}
                            className={`inline-flex items-center border border-[#CBD5E1] dark:border-[#333842] h-8 px-1 ${
                              isCartLocked ? 'opacity-50 pointer-events-none' : ''
                            }`}
                          >
                            <button
                              type="button"
                              disabled={isCartLocked}
                              onClick={() => onUpdateQuantity(product.id, finishName, -1)}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 flex items-center justify-center text-[#475569] dark:text-zinc-300"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              disabled={isCartLocked}
                              onClick={() => onUpdateQuantity(product.id, finishName, 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 flex items-center justify-center text-[#475569] dark:text-zinc-300"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span
                            className="text-sm font-bold tabular-nums"
                            style={{ color: 'var(--gc-accent)' }}
                          >
                            ${(product.price * quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 border-t border-[#E5E7EB] dark:border-[#2A2F37] bg-[#F8FAFC] dark:bg-[#111318] space-y-4 shrink-0">
                  <form
                    onSubmit={(e) => {
                      if (isCartLocked) {
                        e.preventDefault();
                        return;
                      }
                      handleApplyPromo(e);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      disabled={isCartLocked}
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={`Promo code (${activePromoCode})`}
                      style={{ borderRadius: 'var(--gc-radius)' }}
                      className="flex-1 h-10 px-3 bg-white dark:bg-[#181B20] border border-[#CBD5E1] dark:border-[#333842] text-xs text-[#18181B] dark:text-white focus:outline-none focus:border-[var(--gc-accent)] disabled:opacity-55 disabled:cursor-not-allowed"
                    />
                    <button
                      type="submit"
                      disabled={isCartLocked}
                      style={{ borderRadius: 'var(--gc-radius)' }}
                      className="px-4 h-10 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#181B20] text-xs font-semibold text-[#18181B] dark:text-white hover:border-[var(--gc-accent)] disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                      Apply
                    </button>
                  </form>
                  {promoError && <p className="text-xs text-[#DC2626] dark:text-red-400">{promoError}</p>}
                  {promoApplied && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      {activePromoCode} applied ({settings.promoDiscountPercent}% off)
                    </p>
                  )}

                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#475569] dark:text-zinc-400">
                      <span>Subtotal</span>
                      <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                        <span>Discount ({settings.promoDiscountPercent}%)</span>
                        <span className="tabular-nums">-${discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#475569] dark:text-zinc-400">
                      <span>Shipping</span>
                      <span className="tabular-nums">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between font-display font-bold text-base text-[#18181B] dark:text-white pt-2 border-t border-[#E2E8F0] dark:border-[#2A2F37]">
                      <span>Total</span>
                      <span className="tabular-nums" style={{ color: 'var(--gc-accent)' }}>
                        ${total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isCartLocked}
                    aria-disabled={isCartLocked ? 'true' : undefined}
                    onClick={() => {
                      if (!isCartLocked) setStep('checkout');
                    }}
                    style={
                      isCartLocked
                        ? { borderRadius: 'var(--gc-radius)' }
                        : {
                            backgroundColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                    }
                    className={`w-full h-11 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity ${
                      isCartLocked
                        ? 'border border-[#CBD5E1] dark:border-[#333842] bg-[#E2E8F0] dark:bg-[#1B2017] text-[#64748B] dark:text-zinc-400 cursor-not-allowed'
                        : 'hover:opacity-90'
                    }`}
                  >
                    {isCartLocked ? (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Cart Locked — No Access</span>
                      </>
                    ) : (
                      <span>Proceed to Checkout</span>
                    )}
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form
            onSubmit={handleConfirmOrder}
            className="flex-1 flex flex-col justify-between overflow-y-auto overscroll-y-contain"
          >
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-full h-10 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@gmail.com"
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="w-full h-10 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-8910"
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="w-full h-10 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                    Shipping Address
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="420 Market Street, Suite 5B"
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="w-full h-10 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="94105"
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="w-full h-10 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                  />
                </div>
              </div>

              {/* Delivery Courier Management Picker */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#334155] dark:text-zinc-300">
                    Delivery Courier Integration
                  </label>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                      isCourierLocked
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-[#64748B] dark:text-zinc-400'
                    }`}
                  >
                    {isCourierLocked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{isCourierLocked ? 'Locked · No Access' : 'Auto-assigned tracking code'}</span>
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Steadfast', 'Pathao', 'RedX'] as const).map((courier) => {
                    const active = courierPartner === courier;
                    return (
                      <button
                        key={courier}
                        type="button"
                        disabled={isCourierLocked}
                        aria-disabled={isCourierLocked ? 'true' : undefined}
                        onClick={() => {
                          if (!isCourierLocked) setCourierPartner(courier);
                        }}
                        style={
                          active && !isCourierLocked
                            ? {
                                borderColor: 'var(--gc-accent)',
                                backgroundColor: 'var(--gc-accent)',
                                color: 'var(--gc-accent-fg)',
                                borderRadius: 'var(--gc-radius)',
                              }
                            : { borderRadius: 'var(--gc-radius)' }
                        }
                        className={`h-9 px-2 border text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                          isCourierLocked
                            ? active
                              ? 'border-[#CBD5E1] dark:border-[#333842] bg-[#F1F5F9] dark:bg-[#1B2017] text-[#334155] dark:text-zinc-200 cursor-not-allowed'
                              : 'border-[#E2E8F0] dark:border-[#262B34] bg-[#F8FAFC] dark:bg-[#111318] text-[#94A3B8] dark:text-zinc-500 opacity-55 cursor-not-allowed'
                            : active
                            ? ''
                            : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#475569] dark:text-zinc-300'
                        }`}
                      >
                        {isCourierLocked && <Lock className="w-3 h-3 shrink-0" />}
                        <span className="truncate">{courier}</span>
                      </button>
                    );
                  })}
                </div>
                {isCourierLocked && (
                  <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-zinc-400">
                    Courier selection is locked — access is restricted by store admin (assigned: {settings.defaultCourier || 'Steadfast'}).
                  </p>
                )}
              </div>

              {/* Payment Gateway Method Picker */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#334155] dark:text-zinc-300">
                    Payment Gateway Method
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                      isGatewayLocked
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-[#64748B] dark:text-zinc-400'
                    }`}
                  >
                    <Lock
                      className="w-3 h-3 shrink-0"
                      style={isGatewayLocked ? undefined : { color: 'var(--gc-accent)' }}
                    />
                    <span>{isGatewayLocked ? 'Gateways Locked · No Access' : 'Server-Verified Total'}</span>
                  </span>
                </div>

                {isGatewayLocked && (
                  <div className="mb-2.5 p-2.5 rounded-lg border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/25 flex items-start gap-2 text-[11px] text-amber-900 dark:text-amber-200">
                    <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Online payment gateways (SSLCOMMERZ, bKash, Nagad, Cards) are locked with no customer access. Only WooCommerce Cash on Delivery is available.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isGatewayLocked}
                    aria-disabled={isGatewayLocked ? 'true' : undefined}
                    onClick={() => {
                      if (!isGatewayLocked) setPaymentMethod('sslcommerz');
                    }}
                    style={
                      !isGatewayLocked && paymentMethod === 'sslcommerz'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                        : { borderRadius: 'var(--gc-radius)' }
                    }
                    className={`py-2.5 px-3 border text-left transition-colors ${
                      isGatewayLocked
                        ? 'border-[#E2E8F0] dark:border-[#262B34] bg-[#F8FAFC] dark:bg-[#111318] text-[#94A3B8] dark:text-zinc-500 opacity-55 cursor-not-allowed'
                        : paymentMethod === 'sslcommerz'
                        ? ''
                        : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-zinc-200 hover:border-[var(--gc-accent)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {isGatewayLocked ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>SSLCOMMERZ</span>
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        !isGatewayLocked && paymentMethod === 'sslcommerz'
                          ? 'opacity-85'
                          : 'text-[#64748B] dark:text-zinc-400'
                      }`}
                    >
                      {isGatewayLocked ? 'Locked · No Access' : 'Cards, DBBL & Banks'}
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={isGatewayLocked}
                    aria-disabled={isGatewayLocked ? 'true' : undefined}
                    onClick={() => {
                      if (!isGatewayLocked) setPaymentMethod('bkash');
                    }}
                    style={
                      !isGatewayLocked && paymentMethod === 'bkash'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                        : { borderRadius: 'var(--gc-radius)' }
                    }
                    className={`py-2.5 px-3 border text-left transition-colors ${
                      isGatewayLocked
                        ? 'border-[#E2E8F0] dark:border-[#262B34] bg-[#F8FAFC] dark:bg-[#111318] text-[#94A3B8] dark:text-zinc-500 opacity-55 cursor-not-allowed'
                        : paymentMethod === 'bkash'
                        ? ''
                        : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-zinc-200 hover:border-[var(--gc-accent)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {isGatewayLocked ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>bKash</span>
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        !isGatewayLocked && paymentMethod === 'bkash'
                          ? 'opacity-85'
                          : 'text-[#64748B] dark:text-zinc-400'
                      }`}
                    >
                      {isGatewayLocked ? 'Locked · No Access' : 'Mobile Banking'}
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={isGatewayLocked}
                    aria-disabled={isGatewayLocked ? 'true' : undefined}
                    onClick={() => {
                      if (!isGatewayLocked) setPaymentMethod('nagad');
                    }}
                    style={
                      !isGatewayLocked && paymentMethod === 'nagad'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                        : { borderRadius: 'var(--gc-radius)' }
                    }
                    className={`py-2.5 px-3 border text-left transition-colors ${
                      isGatewayLocked
                        ? 'border-[#E2E8F0] dark:border-[#262B34] bg-[#F8FAFC] dark:bg-[#111318] text-[#94A3B8] dark:text-zinc-500 opacity-55 cursor-not-allowed'
                        : paymentMethod === 'nagad'
                        ? ''
                        : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-zinc-200 hover:border-[var(--gc-accent)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {isGatewayLocked ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>Nagad</span>
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        !isGatewayLocked && paymentMethod === 'nagad'
                          ? 'opacity-85'
                          : 'text-[#64748B] dark:text-zinc-400'
                      }`}
                    >
                      {isGatewayLocked ? 'Locked · No Access' : 'Mobile Banking'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    style={
                      paymentMethod === 'cod'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                        : { borderRadius: 'var(--gc-radius)' }
                    }
                    className={`py-2.5 px-3 border text-left transition-colors ${
                      paymentMethod === 'cod'
                        ? ''
                        : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-zinc-200 hover:border-[var(--gc-accent)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <Truck className="w-3.5 h-3.5 shrink-0" />
                      <span>WooCommerce COD</span>
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        paymentMethod === 'cod' ? 'opacity-85' : 'text-[#64748B] dark:text-zinc-400'
                      }`}
                    >
                      Cash on Delivery
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={isGatewayLocked}
                    aria-disabled={isGatewayLocked ? 'true' : undefined}
                    onClick={() => {
                      if (!isGatewayLocked) setPaymentMethod('card');
                    }}
                    style={
                      !isGatewayLocked && paymentMethod === 'card'
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                            borderRadius: 'var(--gc-radius)',
                          }
                        : { borderRadius: 'var(--gc-radius)' }
                    }
                    className={`h-10 px-3 border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                      stripeEnabled && !isGatewayLocked ? '' : 'col-span-2'
                    } ${
                      isGatewayLocked
                        ? 'border-[#E2E8F0] dark:border-[#262B34] bg-[#F8FAFC] dark:bg-[#111318] text-[#94A3B8] dark:text-zinc-500 opacity-55 cursor-not-allowed'
                        : paymentMethod === 'card'
                        ? ''
                        : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#475569] dark:text-zinc-300'
                    }`}
                  >
                    {isGatewayLocked ? <Lock className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                    <span>{isGatewayLocked ? 'International Card (Locked)' : 'International Card'}</span>
                  </button>

                  {stripeEnabled && !isGatewayLocked && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('stripe')}
                      style={
                        paymentMethod === 'stripe'
                          ? {
                              backgroundColor: 'var(--gc-accent)',
                              borderColor: 'var(--gc-accent)',
                              color: 'var(--gc-accent-fg)',
                              borderRadius: 'var(--gc-radius)',
                            }
                          : { borderRadius: 'var(--gc-radius)' }
                      }
                      className={`h-10 px-3 border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                        paymentMethod === 'stripe'
                          ? ''
                          : 'border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#475569] dark:text-zinc-300'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Stripe Checkout</span>
                    </button>
                  )}
                </div>

                {/* Animated Gateway Details Panel */}
                <AnimatePresence mode="wait">
                  {paymentMethod === 'sslcommerz' && (
                    <motion.div
                      key="sslcommerz-panel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="mt-3 p-3.5 rounded-xl border border-[#DCE2D2] dark:border-[#262E20] bg-[#F7F9F4] dark:bg-[#111318] space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#18181B] dark:text-white">
                          SSLCOMMERZ Channel
                        </span>
                        <span className="text-[#64748B] dark:text-zinc-400">
                          {sslcommerzLive ? 'Live Gateway Ready' : 'Verified Gateway Flow'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['All Cards & Net Banking', 'Visa / Mastercard', 'DBBL Nexus'] as const).map(
                          (channel) => (
                            <button
                              key={channel}
                              type="button"
                              onClick={() => setSslcommerzChannel(channel)}
                              className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold transition-colors ${
                                sslcommerzChannel === channel
                                  ? 'border-[var(--gc-accent)] bg-[#EEF3E4] dark:bg-[#1D2515] text-[#18181B] dark:text-white'
                                  : 'border-[#E2E8F0] dark:border-[#2A2F37] bg-white dark:bg-[#161B13] text-[#64748B] dark:text-zinc-400'
                              }`}
                            >
                              {channel}
                            </button>
                          )
                        )}
                      </div>
                    </motion.div>
                  )}

                  {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
                    <motion.div
                      key={`wallet-panel-${paymentMethod}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="mt-3 p-3.5 rounded-xl border border-[#DCE2D2] dark:border-[#262E20] bg-[#F7F9F4] dark:bg-[#111318] space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#18181B] dark:text-white">
                          {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Merchant Checkout
                        </span>
                        <span className="text-[#64748B] dark:text-zinc-400">Instant TrxID receipt</span>
                      </div>
                      <input
                        type="tel"
                        required
                        value={mobileWalletNumber}
                        onChange={(e) => setMobileWalletNumber(e.target.value)}
                        placeholder={`Enter 11-digit ${
                          paymentMethod === 'bkash' ? 'bKash' : 'Nagad'
                        } number (e.g. 017XXXXXXXX)`}
                        className="w-full h-9 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#181B20] text-xs text-[#18181B] dark:text-white focus:outline-none focus:border-[var(--gc-accent)]"
                      />
                    </motion.div>
                  )}

                  {paymentMethod === 'cod' && (
                    <motion.div
                      key="cod-panel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="mt-3 p-3.5 rounded-xl border border-[#DCE2D2] dark:border-[#262E20] bg-[#F7F9F4] dark:bg-[#111318] space-y-1.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between font-semibold text-[#18181B] dark:text-white">
                        <span>WooCommerce Cash on Delivery</span>
                        <span className="tabular-nums">${total.toFixed(2)} due on arrival</span>
                      </div>
                      <p className="text-[#64748B] dark:text-zinc-400">
                        Generates WooCommerce-compatible COD order key synced with {courierPartner} courier tracking.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {formError && <p className="text-xs text-[#DC2626] dark:text-red-400">{formError}</p>}
            </div>

            <div className="p-6 border-t border-[#E5E7EB] dark:border-[#2A2F37] bg-[#F8FAFC] dark:bg-[#111318] space-y-3 shrink-0">
              <div className="flex justify-between text-sm font-semibold text-[#18181B] dark:text-white">
                <span>Order Total ({detailedItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="tabular-nums" style={{ color: 'var(--gc-accent)' }}>
                  ${total.toFixed(2)}
                </span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  backgroundColor: 'var(--gc-accent)',
                  color: 'var(--gc-accent-fg)',
                  borderRadius: 'var(--gc-radius)',
                }}
                className="w-full h-11 hover:opacity-90 disabled:opacity-60 text-sm font-semibold transition-opacity"
              >
                {submitting
                  ? 'Authorizing Payment...'
                  : paymentMethod === 'sslcommerz'
                  ? `Pay via SSLCOMMERZ — $${total.toFixed(2)}`
                  : paymentMethod === 'bkash'
                  ? `Pay with bKash — $${total.toFixed(2)}`
                  : paymentMethod === 'nagad'
                  ? `Pay with Nagad — $${total.toFixed(2)}`
                  : paymentMethod === 'stripe'
                  ? `Continue to Stripe — $${total.toFixed(2)}`
                  : paymentMethod === 'cod'
                  ? `Confirm WooCommerce COD — $${total.toFixed(2)}`
                  : `Pay & Confirm — $${total.toFixed(2)}`}
              </button>
            </div>
          </form>
        )}

        {step === 'confirmed' && latestOrder && (
          <div className="flex-1 overflow-y-auto overscroll-y-contain p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div
                style={{ borderRadius: 'var(--gc-radius)' }}
                className="bg-[#EEF4E5] dark:bg-[#172011] border border-[#C7D8AA] dark:border-[#2A391E] p-6 text-center"
              >
                <CheckCircle2 className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--gc-accent)' }} />
                <p
                  className="font-mono text-xs uppercase tracking-wider mb-1"
                  style={{ color: 'var(--gc-accent)' }}
                >
                  Order #{latestOrder.id}
                </p>
                <h3 className="font-display text-xl font-bold text-[#18181B] dark:text-white mb-1">
                  {latestOrder.status}
                </h3>
                <p className="text-xs text-[#475569] dark:text-zinc-400">
                  Receipt recorded for {latestOrder.email}
                </p>
              </div>

              {gatewayRedirectUrl && (
                <div className="p-4 rounded-xl border border-[#C7D8AA] dark:border-[#2A391E] bg-[#F7F9F4] dark:bg-[#111318] space-y-2.5 text-center">
                  <p className="text-xs text-[#334155] dark:text-zinc-300 font-medium">
                    Complete your hosted {latestOrder.paymentProvider || 'Gateway'} payment via the secure link below:
                  </p>
                  <a
                    href={gatewayRedirectUrl}
                    target="_top"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold hover:opacity-90"
                  >
                    <span>
                      {latestOrder.paymentMethod === 'sslcommerz'
                        ? 'Open SSLCOMMERZ Gateway'
                        : 'Open Stripe Checkout'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="border-t border-[#E5E7EB] dark:border-[#2A2F37] pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-zinc-400">Payment Gateway</span>
                  <span className="font-medium text-[#18181B] dark:text-white">
                    {latestOrder.paymentProvider || latestOrder.paymentMethod.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-zinc-400">Payment Status</span>
                  <span className="font-semibold" style={{ color: 'var(--gc-accent)' }}>
                    {latestOrder.paymentStatus || 'Paid'}
                  </span>
                </div>
                {latestOrder.mobileWalletNumber && (
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-zinc-400">Wallet Account</span>
                    <span className="font-mono text-xs text-[#18181B] dark:text-zinc-200">
                      {latestOrder.mobileWalletNumber}
                    </span>
                  </div>
                )}
                {latestOrder.sslcommerzChannel && (
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-zinc-400">Gateway Channel</span>
                    <span className="text-xs font-medium text-[#18181B] dark:text-zinc-200">
                      {latestOrder.sslcommerzChannel}
                    </span>
                  </div>
                )}
                {latestOrder.wcOrderKey && (
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-zinc-400">WooCommerce Key</span>
                    <span className="font-mono text-xs text-[#18181B] dark:text-zinc-200">
                      {latestOrder.wcOrderKey}
                    </span>
                  </div>
                )}
                {latestOrder.transactionRef && (
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-zinc-400">Transaction Ref</span>
                    <span className="font-mono text-xs text-[#18181B] dark:text-zinc-200">
                      {latestOrder.transactionRef}
                    </span>
                  </div>
                )}
                {latestOrder.courierPartner && (
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-zinc-400">Courier Dispatch</span>
                    <span className="font-mono text-xs font-semibold text-[#18181B] dark:text-zinc-100">
                      {latestOrder.courierPartner} · {latestOrder.trackingCode}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-zinc-400">Recipient</span>
                  <span className="font-medium text-[#18181B] dark:text-white">
                    {latestOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-zinc-400">Address</span>
                  <span className="font-medium text-[#18181B] dark:text-white text-right">
                    {latestOrder.address}, {latestOrder.postalCode}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#F1F5F9] dark:border-[#242830] font-bold text-[#18181B] dark:text-white">
                  <span>Total</span>
                  <span className="tabular-nums" style={{ color: 'var(--gc-accent)' }}>
                    ${latestOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: 'var(--gc-accent)',
                color: 'var(--gc-accent-fg)',
                borderRadius: 'var(--gc-radius)',
              }}
              className="mt-6 w-full h-11 hover:opacity-90 text-sm font-semibold"
            >
              Continue Shopping
            </button>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
