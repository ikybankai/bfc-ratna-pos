import { Box, DollarSign, FileText, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PaymentMethod, Product, Transaction } from '../types/pos';
import { formatDateTime, formatRupiah, isSameDay, isSameMonth, isWithinDays } from '../utils/format';

interface DashboardViewProps {
  transactions: Transaction[];
  products: Product[];
  onGoToTransactions: () => void;
  onOpenReceipt: (trx: Transaction) => void;
}

type DateRange = 'today' | '7days' | 'month';

const RANGE_LABELS: Record<DateRange, string> = {
  today: 'Hari Ini',
  '7days': '7 Hari',
  month: 'Bulan Ini',
};

export function DashboardView({
  transactions,
  products,
  onGoToTransactions,
  onOpenReceipt,
}: DashboardViewProps) {
  const [range, setRange] = useState<DateRange>('today');

  const completedInRange = useMemo(() => {
    const now = new Date();
    return transactions.filter((t) => {
      if (t.status !== 'COMPLETED') return false;
      if (range === 'today') return isSameDay(t.createdAt, now);
      if (range === '7days') return isWithinDays(t.createdAt, 7, now);
      return isSameMonth(t.createdAt, now);
    });
  }, [transactions, range]);

  const totalSales = useMemo(
    () => completedInRange.reduce((sum, t) => sum + t.total, 0),
    [completedInRange]
  );

  const txCount = completedInRange.length;

  const estimatedProfit = useMemo(
    () => completedInRange.reduce((sum, t) => sum + t.estimatedProfit, 0),
    [completedInRange]
  );

  const activeProductsCount = useMemo(
    () => products.filter((p) => p.active).length,
    [products]
  );

  const paymentBreakdown = useMemo(() => {
    const methods: PaymentMethod[] = ['Cash', 'QRIS', 'Transfer', 'Debit'];
    const totals: Record<PaymentMethod, number> = {
      Cash: 0,
      QRIS: 0,
      Transfer: 0,
      Debit: 0,
    };
    completedInRange.forEach((t) => {
      totals[t.paymentMethod] = (totals[t.paymentMethod] || 0) + t.total;
    });

    return methods
      .map((m) => ({
        method: m,
        amount: totals[m],
        pct: totalSales > 0 ? Math.floor((totals[m] / totalSales) * 100) : 0,
      }))
      .filter((entry) => entry.amount > 0);
  }, [completedInRange, totalSales]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; sold: number; revenue: number }>();
    completedInRange.forEach((t) => {
      t.items.forEach((item) => {
        const cur = map.get(item.productId) || { name: item.name, sold: 0, revenue: 0 };
        cur.sold += item.quantity;
        cur.revenue += item.subtotal;
        map.set(item.productId, cur);
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);
  }, [completedInRange]);

  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <div className="space-y-5 pb-20 lg:pb-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Dashboard Penjualan
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Ringkasan data usaha warung geprek Anda secara real-time
        </p>
      </div>

      {/* Range Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['today', '7days', 'month'] as DateRange[]).map((key) => {
          const active = range === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'bg-white dark:bg-[#1A1A1A] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {RANGE_LABELS[key]}
            </button>
          );
        })}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Penjualan
            </span>
            <div className="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-950/60 text-[#EA580C] dark:text-orange-400 flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatRupiah(totalSales)}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Jumlah Transaksi
            </span>
            <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {txCount}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Estimasi Keuntungan
            </span>
            <div className="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-950/60 text-[#EA580C] dark:text-orange-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatRupiah(estimatedProfit)}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Produk Aktif
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Box className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {activeProductsCount}
          </div>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Aktivitas Penjualan */}
        <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Aktivitas Penjualan ({RANGE_LABELS[range]})
          </h2>

          {paymentBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Belum ada transaksi selesai pada rentang waktu ini.
            </p>
          ) : (
            <div className="space-y-4">
              {paymentBreakdown.map((item) => (
                <div key={item.method} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {item.method}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatRupiah(item.amount)} ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                      style={{ width: `${Math.max(4, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Produk Terlaris */}
        <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Produk Terlaris
          </h2>

          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Belum ada produk terjual pada rentang waktu ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {topProducts.map((prod, idx) => (
                <div
                  key={prod.name}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {prod.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#EA580C] dark:text-orange-400 whitespace-nowrap tabular-nums">
                    Terjual: {prod.sold}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Transaksi Terbaru */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Transaksi Terbaru
          </h2>
          <button
            type="button"
            onClick={onGoToTransactions}
            className="text-sm font-semibold text-[#EA580C] dark:text-orange-400 hover:underline whitespace-nowrap"
          >
            Lihat Semua
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
            Belum ada riwayat transaksi.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map((trx) => (
              <button
                key={trx.id}
                type="button"
                onClick={() => onOpenReceipt(trx)}
                className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono truncate">
                    {trx.invoiceNo}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {formatDateTime(trx.createdAt)} · {trx.paymentMethod} · {trx.customerName}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-[#EA580C] dark:text-orange-400 tabular-nums">
                    {formatRupiah(trx.total)}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {trx.status}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
