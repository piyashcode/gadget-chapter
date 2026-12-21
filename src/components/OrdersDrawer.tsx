import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Lock, Package, Search, Truck, X } from 'lucide-react';
import { OrderRecord } from '../types/store';

interface OrdersDrawerProps {
  isOpen: boolean;
  orders: OrderRecord[];
  courierLocked?: boolean;
  onClose: () => void;
}

const DELIVERY_STEPS: OrderRecord['status'][] = [
  'Confirmed — Preparing Shipment',
  'Packed at Hub',
  'In Transit',
  'Delivered',
];

export const OrdersDrawer: React.FC<OrdersDrawerProps> = ({
  isOpen,
  orders,
  courierLocked = true,
  onClose,
}) => {
  const [trackInput, setTrackInput] = useState('');
  const [lookupOrders, setLookupOrders] = useState<OrderRecord[] | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = trackInput.trim();
    if (!q) {
      setLookupOrders(null);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setLookupOrders(Array.isArray(data.orders) ? data.orders : []);
      } else {
        setLookupOrders([]);
      }
    } catch {
      setLookupOrders([]);
    } finally {
      setSearching(false);
    }
  };

  const displayedOrders = lookupOrders !== null ? lookupOrders : orders;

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
          aria-label="Order History and Courier Tracking"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="bg-white dark:bg-[#141812] w-full max-w-[450px] h-[100dvh] flex flex-col shadow-2xl text-[#18181B] dark:text-white"
          >
            <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#232A1E] flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-white">
                  Orders & Courier Tracking
                </h2>
                <p className="text-[11px] text-[#64748B] dark:text-zinc-400 inline-flex items-center gap-1.5">
                  {courierLocked ? (
                    <>
                      <Lock className="w-3 h-3 text-amber-600 dark:text-amber-300" />
                      <span>Courier Access Locked · Managed Dispatch</span>
                    </>
                  ) : (
                    <span>Steadfast · Pathao · RedX · WooCommerce COD</span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order history"
                className="w-9 h-9 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#1D2318] flex items-center justify-center text-[#475569] dark:text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order ID / Tracking Lookup Bar */}
            <form
              onSubmit={handleTrackSearch}
              className="px-6 py-3 border-b border-[#E5E7EB] dark:border-[#232A1E] bg-[#F8FAFC] dark:bg-[#0E110C] flex items-center gap-2 shrink-0"
            >
              <div className="flex-1 relative">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => {
                    setTrackInput(e.target.value);
                    if (!e.target.value.trim()) setLookupOrders(null);
                  }}
                  placeholder="Track by Order #GC-1042, STF-..., or email"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-full h-9 pl-8 pr-3 bg-white dark:bg-[#141812] border border-[#CBD5E1] dark:border-[#262E20] text-xs text-[#18181B] dark:text-white focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                style={{
                  backgroundColor: 'var(--gc-accent)',
                  color: 'var(--gc-accent-fg)',
                  borderRadius: 'var(--gc-radius)',
                }}
                className="h-9 px-3.5 text-xs font-semibold shrink-0 hover:opacity-90"
              >
                {searching ? '...' : 'Track'}
              </button>
            </form>

            <div className="flex-1 overflow-y-auto overscroll-y-contain p-6">
              {displayedOrders.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#F4F4F6] dark:bg-[#1B2117] flex items-center justify-center text-[#52525B] dark:text-zinc-300 mb-4">
                    <Package className="w-6 h-6" />
                  </div>
                  <p className="font-display text-base font-semibold text-[#18181B] dark:text-white mb-1">
                    {lookupOrders !== null ? 'No matching orders found' : 'No orders yet'}
                  </p>
                  <p className="text-sm text-[#71717A] dark:text-zinc-400">
                    {lookupOrders !== null
                      ? 'Verify your Order ID, courier tracking code, or checkout email.'
                      : 'Completed checkouts and courier tracking codes will appear here.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedOrders.map((order) => {
                    const currentStepIdx = Math.max(0, DELIVERY_STEPS.indexOf(order.status));
                    return (
                      <div
                        key={order.id}
                        style={{ borderRadius: 'var(--gc-radius)' }}
                        className="border border-[#E4E4E7] dark:border-[#242B1E] bg-white dark:bg-[#171C14] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#18181B] dark:text-white">
                            Order #{order.id}
                          </span>
                          <span className="text-xs text-[#71717A] dark:text-zinc-400">{order.createdAt}</span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold" style={{ color: 'var(--gc-accent)' }}>
                            {order.status}
                          </span>
                          {order.paymentProvider && (
                            <span className="text-[11px] font-medium text-[#52525B] dark:text-zinc-300">
                              {order.paymentProvider} · {order.paymentStatus || 'Paid'}
                            </span>
                          )}
                        </div>
                        {(order.transactionRef || order.wcOrderKey || order.mobileWalletNumber) && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#64748B] dark:text-zinc-400 font-mono">
                            {order.transactionRef && <span>Ref: {order.transactionRef}</span>}
                            {order.mobileWalletNumber && <span>Wallet: {order.mobileWalletNumber}</span>}
                            {order.wcOrderKey && <span>{order.wcOrderKey}</span>}
                          </div>
                        )}

                        {/* Courier Dispatch Info */}
                        {order.courierPartner && (
                          <div className="rounded-lg bg-[#F6F8F3] dark:bg-[#10140D] border border-[#E5E9DD] dark:border-[#232A1E] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#18181B] dark:text-zinc-200">
                              {courierLocked ? (
                                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
                              ) : (
                                <Truck className="w-3.5 h-3.5" style={{ color: 'var(--gc-accent)' }} />
                              )}
                              <span>{order.courierPartner} Courier</span>
                            </span>
                            <span className="font-mono text-[#475569] dark:text-zinc-300">
                              {order.trackingCode}
                            </span>
                          </div>
                        )}

                        {/* 4-Step Delivery Timeline */}
                        <div className="grid grid-cols-4 gap-1.5 pt-1">
                          {['Confirmed', 'Packed', 'In Transit', 'Delivered'].map((label, stepIdx) => {
                            const done = stepIdx <= currentStepIdx;
                            return (
                              <div key={label} className="space-y-1">
                                <div
                                  className="h-1.5 rounded-full transition-colors"
                                  style={{
                                    backgroundColor: done ? 'var(--gc-accent)' : 'rgba(148,163,184,0.28)',
                                  }}
                                />
                                <p
                                  className={`text-[10px] font-medium flex items-center gap-0.5 ${
                                    done
                                      ? 'text-[#18181B] dark:text-zinc-100'
                                      : 'text-[#94A3B8] dark:text-zinc-500'
                                  }`}
                                >
                                  {done && <CheckCircle2 className="w-2.5 h-2.5 shrink-0" style={{ color: 'var(--gc-accent)' }} />}
                                  <span className="truncate">{label}</span>
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <div className="border-t border-[#F4F4F6] dark:border-[#242A1E] pt-2.5 space-y-1.5 text-xs text-[#52525B] dark:text-zinc-300">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between gap-2">
                              <span className="truncate">
                                {item.quantity}× {item.name} ({item.finishName})
                              </span>
                              <span className="tabular-nums shrink-0">
                                ${(item.unitPrice * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-[#F4F4F6] dark:border-[#242A1E] pt-2.5 flex items-center justify-between text-sm font-semibold text-[#18181B] dark:text-white">
                          <span>Total</span>
                          <span className="tabular-nums" style={{ color: 'var(--gc-accent)' }}>
                            ${order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
