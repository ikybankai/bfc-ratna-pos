import { CheckCircle2, Printer, Search, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PaymentMethod, Transaction } from '../types/pos';
import { formatDateTime, formatRupiah } from '../utils/format';

interface TransaksiViewProps {
  transactions: Transaction[];
  onOpenReceipt: (trx: Transaction) => void;
  onCancelTransaction: (id: string) => void;
}

const FILTER_METHODS: Array<'Semua' | PaymentMethod> = [
  'Semua',
  'Cash',
  'QRIS',
  'Transfer',
  'Debit',
];

export function TransaksiView({
  transactions,
  onOpenReceipt,
  onCancelTransaction,
}: TransaksiViewProps) {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<'Semua' | PaymentMethod>('Semua');
  const [confirmVoidTrx, setConfirmVoidTrx] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((trx) => {
      const matchMethod = methodFilter === 'Semua' || trx.paymentMethod === methodFilter;
      const matchSearch =
        !q ||
        trx.invoiceNo.toLowerCase().includes(q) ||
        trx.cashierName.toLowerCase().includes(q) ||
        trx.customerName.toLowerCase().includes(q);
      return matchMethod && matchSearch;
    });
  }, [transactions, search, methodFilter]);

  return (
    <div className="space-y-4 pb-20 lg:pb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Riwayat Transaksi
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Lihat detail struk, cetak ulang, atau batalkan transaksi
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari no invoice, kasir, atau pelanggan..."
          className="w-full h-12 pl-12 pr-4 rounded-xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C]"
        />
      </div>

      {/* Payment filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTER_METHODS.map((method) => {
          const active = methodFilter === method;
          return (
            <button
              key={method}
              type="button"
              onClick={() => setMethodFilter(method)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'bg-white dark:bg-[#1A1A1A] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {method}
            </button>
          );
        })}
      </div>

      {/* Transaction list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Tidak ada transaksi ditemukan
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Transaksi baru dari menu Kasir akan langsung muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((trx) => {
            const isCancelled = trx.status === 'CANCELLED';
            return (
              <div
                key={trx.id}
                className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                      {trx.invoiceNo}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold tracking-wide ${
                        isCancelled
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {trx.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTime(trx.createdAt)} · Kasir: {trx.cashierName}
                    {trx.customerName && trx.customerName !== 'Pelanggan Umum'
                      ? ` · ${trx.customerName}`
                      : ''}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {trx.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="text-right">
                    <div
                      className={`text-base font-bold tabular-nums ${
                        isCancelled
                          ? 'text-slate-400 line-through'
                          : 'text-[#EA580C] dark:text-orange-400'
                      }`}
                    >
                      {formatRupiah(trx.total)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {trx.paymentMethod}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(trx)}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
                      aria-label={`Cetak struk ${trx.invoiceNo}`}
                      title="Lihat & Cetak Struk"
                    >
                      <Printer className="w-4 h-4" />
                    </button>

                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => setConfirmVoidTrx(trx)}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 transition-colors"
                        aria-label={`Batalkan ${trx.invoiceNo}`}
                        title="Batalkan Transaksi"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal for Voiding Transaction */}
      {confirmVoidTrx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setConfirmVoidTrx(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Batalkan Transaksi?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Invoice <span className="font-mono font-semibold">{confirmVoidTrx.invoiceNo}</span>{' '}
                senilai {formatRupiah(confirmVoidTrx.total)} akan dibatalkan dan stok produk akan
                dikembalikan.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmVoidTrx(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelTransaction(confirmVoidTrx.id);
                  setConfirmVoidTrx(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
