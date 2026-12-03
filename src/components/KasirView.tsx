import {
  CheckCircle2,
  Flame,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CartItem,
  Category,
  Customer,
  PaymentMethod,
  Product,
  StoreSettings,
  Transaction,
} from '../types/pos';
import { formatRupiah } from '../utils/format';
import { ProductThumbnail } from './ProductThumbnail';

interface KasirViewProps {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  cart: CartItem[];
  settings: StoreSettings;
  onAddToCart: (product: Product, spiceLevel?: string, note?: string) => void;
  onUpdateCartQty: (cartKey: string, delta: number) => void;
  onUpdateCartMeta: (cartKey: string, spiceLevel?: string, note?: string) => void;
  onRemoveFromCart: (cartKey: string) => void;
  onClearCart: () => void;
  onCheckout: (params: {
    paymentMethod: PaymentMethod;
    cashReceived: number;
    discount: number;
    customerId?: string;
    customerName?: string;
    notes?: string;
  }) => Transaction | null;
  onOpenReceipt: (trx: Transaction) => void;
}

const SPICE_OPTIONS = ['Level 0', 'Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'QRIS', 'Transfer', 'Debit'];

export function KasirView({
  products,
  categories,
  customers,
  cart,
  settings,
  onAddToCart,
  onUpdateCartQty,
  onUpdateCartMeta,
  onRemoveFromCart,
  onClearCart,
  onCheckout,
  onOpenReceipt,
}: KasirViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  // Checkout state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [discountInput, setDiscountInput] = useState<string>('0');
  const [cashReceivedInput, setCashReceivedInput] = useState<string>('');
  const [orderNotes, setOrderNotes] = useState('');
  const [checkoutSuccessMsg, setCheckoutSuccessMsg] = useState<string | null>(null);

  const activeProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active) return false;
      const matchesCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, search, selectedCategory]);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.sellPrice * item.quantity, 0),
    [cart]
  );

  const discount = useMemo(() => {
    const num = Number(discountInput) || 0;
    return Math.max(0, Math.min(num, subtotal));
  }, [discountInput, subtotal]);

  const afterDiscount = subtotal - discount;
  const taxPercent = settings.defaultTaxPercent || 0;
  const taxAmount = Math.round((afterDiscount * taxPercent) / 100);
  const grandTotal = afterDiscount + taxAmount;

  const cashReceived = useMemo(() => {
    if (paymentMethod !== 'Cash') return grandTotal;
    const parsed = Number(cashReceivedInput);
    if (!cashReceivedInput || Number.isNaN(parsed)) return grandTotal;
    return parsed;
  }, [paymentMethod, cashReceivedInput, grandTotal]);

  const changeAmount = Math.max(0, cashReceived - grandTotal);
  const isCashInsufficient = paymentMethod === 'Cash' && cashReceived < grandTotal;

  const getProductCartQty = (productId: string) =>
    cart.filter((c) => c.productId === productId).reduce((sum, c) => sum + c.quantity, 0);

  const handleCompletePayment = () => {
    if (cart.length === 0 || isCashInsufficient) return;
    const cust = customers.find((c) => c.id === selectedCustomerId);
    const trx = onCheckout({
      paymentMethod,
      cashReceived,
      discount,
      customerId: cust?.id,
      customerName: cust?.name || 'Pelanggan Umum',
      notes: orderNotes,
    });

    if (trx) {
      setDiscountInput('0');
      setCashReceivedInput('');
      setOrderNotes('');
      setSelectedCustomerId('');
      setMobileCartOpen(false);
      setCheckoutSuccessMsg(`Transaksi ${trx.invoiceNo} berhasil disimpan!`);
      setTimeout(() => setCheckoutSuccessMsg(null), 4000);
      onOpenReceipt(trx);
    }
  };

  const renderCartPanelContent = (isModal: boolean) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Keranjang ({cartItemCount})
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline px-2 py-1"
            >
              Kosongkan
            </button>
          )}
          {isModal && (
            <button
              type="button"
              onClick={() => setMobileCartOpen(false)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Tutup keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Keranjang masih kosong
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ketuk menu ayam geprek atau minuman untuk menambahkan pesanan.
            </p>
          </div>
        ) : (
          cart.map((item) => {
            const productObj = products.find((p) => p.id === item.productId);
            const hasSpice = Boolean(productObj?.spiceLevels);
            return (
              <div
                key={item.cartKey}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#222222] border border-slate-200/80 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatRupiah(item.sellPrice)} / {item.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveFromCart(item.cartKey)}
                    className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    aria-label={`Hapus ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {hasSpice && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    <Flame className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    {SPICE_OPTIONS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdateCartMeta(item.cartKey, lvl, item.note)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                          item.spiceLevel === lvl
                            ? 'bg-rose-600 text-white'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <input
                    type="text"
                    value={item.note || ''}
                    onChange={(e) => onUpdateCartMeta(item.cartKey, item.spiceLevel, e.target.value)}
                    placeholder="Catatan (misal: sambal pisah)"
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C]"
                  />

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(item.cartKey, -1)}
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(item.cartKey, 1)}
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-[#EA580C] text-white hover:bg-[#C2410C]"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-end text-xs font-semibold text-[#EA580C] dark:text-orange-400 tabular-nums">
                  Subtotal: {formatRupiah(item.sellPrice * item.quantity)}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Checkout Footer */}
      {cart.length > 0 && (
        <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-[#1A1A1A]">
          {/* Customer & Discount */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Pelanggan
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full pl-8 pr-2 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="">Pelanggan Umum</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Diskon (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 tabular-nums focus:outline-none focus:border-[#EA580C]"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Metode Pembayaran
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    paymentMethod === method
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Cash input when Cash */}
          {paymentMethod === 'Cash' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Uang Diterima (Rp)
                </label>
                <span className="text-xs font-semibold text-orange-700 dark:text-orange-400 tabular-nums">
                  Kembali: {formatRupiah(changeAmount)}
                </span>
              </div>
              <input
                type="number"
                min={0}
                value={cashReceivedInput}
                onChange={(e) => setCashReceivedInput(e.target.value)}
                placeholder={String(grandTotal)}
                className="w-full px-3 py-2 text-sm font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-[#EA580C]"
              />
              <div className="flex gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCashReceivedInput(String(grandTotal))}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-orange-50 dark:bg-orange-950/60 text-[#EA580C] dark:text-orange-300 hover:bg-orange-100"
                >
                  Uang Pas
                </button>
                {[20000, 50000, 100000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCashReceivedInput(String(amt))}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 tabular-nums"
                  >
                    {formatRupiah(amt)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Totals */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-rose-600 dark:text-rose-400">
                <span>Diskon</span>
                <span>-{formatRupiah(discount)}</span>
              </div>
            )}
            {taxAmount > 0 && (
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Pajak ({taxPercent}%)</span>
                <span>{formatRupiah(taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline text-base font-bold text-slate-900 dark:text-slate-100 pt-1">
              <span>Total Tagihan</span>
              <span className="text-[#EA580C] dark:text-orange-400">{formatRupiah(grandTotal)}</span>
            </div>
          </div>

          {isCashInsufficient && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              Uang tunai kurang dari total tagihan.
            </p>
          )}

          <button
            type="button"
            disabled={isCashInsufficient}
            onClick={handleCompletePayment}
            className="w-full min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Selesaikan Pembayaran · {formatRupiah(grandTotal)}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-5 lg:items-start">
      {/* Left: Catalog Area */}
      <div className="flex-1 min-w-0 space-y-4 pb-28 lg:pb-6">
        {checkoutSuccessMsg && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-200 text-sm font-medium">
            <span>{checkoutSuccessMsg}</span>
            <button
              type="button"
              onClick={() => setCheckoutSuccessMsg(null)}
              className="text-xs underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, SKU, atau barcode..."
            className="w-full h-12 pl-12 pr-4 rounded-xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {['Semua', ...categories.map((c) => c.name)].map((catName) => {
            const active = selectedCategory === catName;
            return (
              <button
                key={catName}
                type="button"
                onClick={() => setSelectedCategory(catName)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'bg-white dark:bg-[#1A1A1A] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {catName}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {activeProducts.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-10 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Menu tidak ditemukan
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Coba kata kunci pencarian lain atau pilih kategori Semua.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {activeProducts.map((product) => {
              const inCartQty = getProductCartQty(product.id);
              const outOfStock = product.stock <= 0;

              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => onAddToCart(product)}
                  className={`group text-left rounded-2xl bg-white dark:bg-[#1A1A1A] border transition-all overflow-hidden flex flex-col ${
                    inCartQty > 0
                      ? 'border-[#EA580C] ring-1 ring-[#EA580C]/30'
                      : 'border-slate-200/90 dark:border-slate-800 hover:border-[#EA580C]/60'
                  } ${outOfStock ? 'opacity-55 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                >
                  <div className="relative w-full aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <ProductThumbnail
                      product={product}
                      className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    {inCartQty > 0 && (
                      <div className="absolute bottom-2 right-2 min-w-[28px] h-7 px-2 rounded-lg bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shadow-sm tabular-nums">
                        {inCartQty}x
                      </div>
                    )}
                    {outOfStock && (
                      <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                        <span className="text-xs font-semibold text-white bg-rose-600 px-2.5 py-1 rounded-md">
                          Stok Habis
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                        {product.category} · {product.stock} {product.unit}
                      </p>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                    </div>

                    <div className="pt-1">
                      <div className="text-base font-bold text-[#EA580C] dark:text-orange-400 tabular-nums">
                        {formatRupiah(product.sellPrice)}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        per {product.unit}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Right Cart Panel */}
      <aside className="hidden lg:flex w-[360px] xl:w-[390px] shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 overflow-hidden flex-col shadow-xs">
        {renderCartPanelContent(false)}
      </aside>

      {/* Mobile Floating Green Cart Bar (matches screenshot!) */}
      {cartItemCount > 0 && (
        <div className="lg:hidden fixed bottom-[72px] left-4 right-4 z-30">
          <div className="rounded-2xl bg-[#EA580C] text-white px-4 py-3 shadow-lg flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileCartOpen(true)}
              className="flex items-center gap-3 text-left flex-1 min-w-0"
            >
              <div className="relative w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-white text-[#EA580C] text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {cartItemCount}
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-orange-100 font-medium truncate">
                  {cartItemCount} Item di Keranjang
                </div>
                <div className="text-base font-bold tabular-nums">
                  {formatRupiah(grandTotal)}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileCartOpen(true)}
              className="min-h-[42px] px-5 rounded-xl bg-white text-[#EA580C] font-bold text-sm hover:bg-orange-50 transition-colors shrink-0"
            >
              Bayar
            </button>
          </div>
        </div>
      )}

      {/* Mobile Cart & Checkout Sheet */}
      {mobileCartOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end"
          onClick={() => setMobileCartOpen(false)}
        >
          <div
            className="w-full max-h-[88vh] rounded-t-3xl bg-white dark:bg-[#1A1A1A] border-t border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 mb-1 shrink-0" />
            {renderCartPanelContent(true)}
          </div>
        </div>
      )}
    </div>
  );
}
