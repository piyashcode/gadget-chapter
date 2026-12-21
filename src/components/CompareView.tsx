import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  Plus,
  Scale,
  ShoppingCart,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Product } from '../types/store';
import { HardwareVisual } from './HardwareVisuals';

interface CompareViewProps {
  allProducts: Product[];
  compareIds: string[];
  cartLocked?: boolean;
  onBack: () => void;
  onAddProduct: (productId: string) => void;
  onSelectMany: (productIds: string[]) => void;
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, finishName: string, finishHex: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  allProducts,
  compareIds,
  cartLocked = false,
  onBack,
  onAddProduct,
  onSelectMany,
  onRemoveProduct,
  onClearAll,
  onSelectProduct,
  onAddToCart,
}) => {
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [slotPickerOpen, setSlotPickerOpen] = useState(false);

  const selectedProducts = useMemo(
    () =>
      compareIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 3),
    [compareIds, allProducts]
  );

  const availableToAdd = useMemo(
    () => allProducts.filter((p) => !selectedProducts.some((s) => s.id === p.id)),
    [allProducts, selectedProducts]
  );

  // Unified union of technical spec labels across selected products
  const allSpecLabels = useMemo(() => {
    const labels: string[] = [];
    selectedProducts.forEach((prod) => {
      prod.specs.forEach((s) => {
        if (!labels.includes(s.label)) labels.push(s.label);
      });
    });
    return labels;
  }, [selectedProducts]);

  const displayedSpecLabels = useMemo(() => {
    if (!onlyDifferences || selectedProducts.length < 2) return allSpecLabels;
    return allSpecLabels.filter((label) => {
      const vals = selectedProducts.map(
        (p) => p.specs.find((s) => s.label === label)?.value || '—'
      );
      return new Set(vals).size > 1;
    });
  }, [allSpecLabels, onlyDifferences, selectedProducts]);

  const applyQuickPreset = (category: Product['category']) => {
    const matches = allProducts.filter((p) => p.category === category).slice(0, 3);
    if (matches.length === 0) return;
    onSelectMany(matches.map((p) => p.id));
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedProducts.length >= 2 && (
            <button
              type="button"
              onClick={() => setOnlyDifferences((d) => !d)}
              style={
                onlyDifferences
                  ? {
                      backgroundColor: 'var(--gc-accent)',
                      borderColor: 'var(--gc-accent)',
                      color: 'var(--gc-accent-fg)',
                    }
                  : undefined
              }
              className={`px-3.5 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                onlyDifferences
                  ? ''
                  : 'bg-white dark:bg-[#181B20] border-[#E4E7DE] dark:border-[#2A2F37] text-[#334155] dark:text-zinc-200'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Differences Only</span>
            </button>
          )}

          {selectedProducts.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-3.5 py-2 rounded-full border border-[#E4E7DE] dark:border-[#2A2F37] bg-white dark:bg-[#181B20] text-xs font-semibold text-[#64748B] dark:text-zinc-400 hover:text-[#DC2626] inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear List</span>
            </button>
          )}
        </div>
      </div>

      {/* Title & Quick Presets */}
      <div className="rounded-3xl bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--gc-accent)' }}>
            <Scale className="w-4 h-4" />
            <span>Hardware Spec Lab</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white tracking-tight">
            Side-by-Side Spec Comparison
          </h1>
          <p className="text-sm text-[#64748B] dark:text-zinc-400 mt-1">
            Compare up to 3 devices across silicon, acoustics, battery endurance, and pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#64748B] dark:text-zinc-400 mr-1">
            Quick Compare:
          </span>
          {[
            { cat: 'headsets' as const, label: 'Audio Gear' },
            { cat: 'laptops' as const, label: 'Laptops' },
            { cat: 'phones' as const, label: 'Mobiles' },
            { cat: 'cameras' as const, label: 'Cameras' },
          ].map((preset) => (
            <button
              key={preset.cat}
              type="button"
              onClick={() => applyQuickPreset(preset.cat)}
              className="px-3 py-1.5 rounded-full bg-[#F4F5F2] dark:bg-[#22262E] hover:bg-[#E7EADE] dark:hover:bg-[#2C313B] text-xs font-semibold text-[#18181B] dark:text-zinc-200 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Matrix */}
      {selectedProducts.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] p-10 text-center space-y-5">
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center bg-[#EEF3E4] dark:bg-[#1D2515]"
            style={{ color: 'var(--gc-accent)' }}
          >
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-white">
              Select devices to compare specs
            </h2>
            <p className="text-sm text-[#64748B] dark:text-zinc-400 mt-1 max-w-md mx-auto">
              Pick up to 3 products from the quick presets above or choose devices directly below.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-2xl mx-auto">
            {allProducts.slice(0, 6).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onAddProduct(p.id)}
                className="px-3.5 py-2 rounded-full border border-[#E2E6DC] dark:border-[#2C313B] bg-[#F7F8F5] dark:bg-[#111318] hover:border-[var(--gc-accent)] text-xs font-semibold text-[#18181B] dark:text-white inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" style={{ color: 'var(--gc-accent)' }} />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#ECEEE7] dark:border-[#242830]">
                  <th className="w-[190px] p-5 align-top bg-[#FAFBF8] dark:bg-[#14171C]">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-zinc-400">
                      Comparing {selectedProducts.length} / 3
                    </p>
                    {selectedProducts.length < 3 && (
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => setSlotPickerOpen((o) => !o)}
                          style={{ borderColor: 'var(--gc-accent)', color: 'var(--gc-accent)' }}
                          className="w-full py-2 px-3 rounded-xl border border-dashed text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F3F5EE] dark:hover:bg-[#1D2515] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Device</span>
                        </button>
                        {slotPickerOpen && (
                          <select
                            aria-label="Add product to compare"
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) {
                                onAddProduct(e.target.value);
                                setSlotPickerOpen(false);
                              }
                            }}
                            className="mt-2 w-full h-9 px-2 rounded-lg border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-xs text-[#18181B] dark:text-white"
                          >
                            <option value="" disabled>
                              Select gadget...
                            </option>
                            {availableToAdd.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (${p.price.toFixed(0)})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}
                  </th>

                  {selectedProducts.map((product) => {
                    const finish = product.finishes[0];
                    return (
                      <th key={product.id} className="p-5 align-top min-w-[210px] border-l border-[#ECEEE7] dark:border-[#242830]">
                        <div className="relative rounded-2xl bg-[#F6F7F4] dark:bg-[#111318] aspect-[4/3] p-4 mb-3 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => onRemoveProduct(product.id)}
                            aria-label={`Remove ${product.name} from compare`}
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white dark:bg-[#1E222A] border border-[#E2E6DC] dark:border-[#323844] flex items-center justify-center text-[#64748B] hover:text-[#DC2626]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="w-full h-full flex items-center justify-center"
                          >
                            <HardwareVisual
                              type={product.visualType}
                              colorHex={finish.hex}
                              accentHex={finish.accentHex}
                              className="w-full h-full max-h-[130px]"
                            />
                          </button>
                        </div>

                        <p className="text-[11px] font-semibold text-[#64748B] dark:text-zinc-400">
                          {product.brand}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left font-display text-sm font-bold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] line-clamp-2 mt-0.5 mb-2"
                        >
                          {product.name}
                        </button>

                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className="font-display text-base font-bold tabular-nums"
                            style={{ color: 'var(--gc-accent)' }}
                          >
                            ${product.price.toFixed(2)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-[#64748B] dark:text-zinc-400 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {product.rating.toFixed(1)}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={cartLocked}
                          aria-disabled={cartLocked ? 'true' : undefined}
                          onClick={() => {
                            if (!cartLocked) onAddToCart(product, finish.name, finish.hex);
                          }}
                          style={
                            cartLocked
                              ? undefined
                              : { backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }
                          }
                          className={`w-full h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                            cartLocked
                              ? 'border border-[#CBD5E1] dark:border-[#333842] bg-[#F1F5F9] dark:bg-[#1B2017] text-[#64748B] dark:text-zinc-400 cursor-not-allowed'
                              : 'hover:opacity-90'
                          }`}
                        >
                          {cartLocked ? (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>Cart Locked</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#ECEEE7] dark:divide-[#242830] text-xs sm:text-sm">
                <tr>
                  <td className="p-4 font-semibold text-[#64748B] dark:text-zinc-400 bg-[#FAFBF8] dark:bg-[#14171C]">
                    Category
                  </td>
                  {selectedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-4 font-medium capitalize text-[#18181B] dark:text-white border-l border-[#ECEEE7] dark:border-[#242830]"
                    >
                      {p.category}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-semibold text-[#64748B] dark:text-zinc-400 bg-[#FAFBF8] dark:bg-[#14171C]">
                    Availability
                  </td>
                  {selectedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-4 font-semibold border-l border-[#ECEEE7] dark:border-[#242830]"
                      style={{ color: 'var(--gc-accent)' }}
                    >
                      {p.stockStatus}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-4 font-semibold text-[#64748B] dark:text-zinc-400 bg-[#FAFBF8] dark:bg-[#14171C] align-top">
                    Key Highlights
                  </td>
                  {selectedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-4 border-l border-[#ECEEE7] dark:border-[#242830] align-top space-y-1.5"
                    >
                      {p.highlights.map((h) => (
                        <div key={h.label} className="text-xs text-[#334155] dark:text-zinc-300">
                          <span className="font-semibold text-[#18181B] dark:text-white">{h.label}</span>{' '}
                          <span className="text-[#64748B] dark:text-zinc-400">{h.sublabel}</span>
                        </div>
                      ))}
                    </td>
                  ))}
                </tr>

                {displayedSpecLabels.map((label) => {
                  const rowValues = selectedProducts.map(
                    (p) => p.specs.find((s) => s.label === label)?.value || '—'
                  );
                  const differs = new Set(rowValues).size > 1;
                  return (
                    <tr
                      key={label}
                      className={differs && selectedProducts.length > 1 ? 'bg-[#FBFDF8] dark:bg-[#171C14]' : undefined}
                    >
                      <td className="p-4 font-semibold text-[#64748B] dark:text-zinc-400 bg-[#FAFBF8] dark:bg-[#14171C]">
                        {label}
                      </td>
                      {rowValues.map((val, i) => (
                        <td
                          key={`${selectedProducts[i].id}-${label}`}
                          className="p-4 font-medium text-[#18181B] dark:text-zinc-100 border-l border-[#ECEEE7] dark:border-[#242830] tabular-nums"
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
