import { Printer, X } from 'lucide-react';
import { StoreSettings, Transaction } from '../types/pos';
import { formatDateTime, formatRupiah } from '../utils/format';

interface ReceiptModalProps {
  transaction: Transaction | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function ReceiptModal({ transaction, settings, onClose }: ReceiptModalProps) {
  if (!transaction) return null;

  const isWide = settings.paperWidth === '80mm';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Preview Struk ({settings.paperWidth})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {transaction.invoiceNo}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Tutup preview struk"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 bg-slate-100 dark:bg-[#111111] flex justify-center">
          <div
            id="thermal-receipt-print"
            className={`bg-white text-slate-900 font-mono text-xs leading-relaxed p-5 rounded-lg shadow-sm border border-slate-200 ${
              isWide ? 'w-[340px]' : 'w-[268px]'
            }`}
          >
            <div className="text-center pb-3 border-b border-dashed border-slate-400">
              <div className="text-sm font-bold tracking-wide">{settings.storeName}</div>
              <div className="text-[11px] text-slate-700 mt-0.5">{settings.storeAddress}</div>
              <div className="text-[11px] text-slate-700">Telp/WA: {settings.storePhone}</div>
            </div>

            <div className="py-2.5 border-b border-dashed border-slate-400 space-y-0.5 text-[11px]">
              <div className="flex justify-between">
                <span>No</span>
                <span className="font-semibold">{transaction.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span>Tgl</span>
                <span>{formatDateTime(transaction.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir</span>
                <span>{transaction.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan</span>
                <span>{transaction.customerName}</span>
              </div>
              {transaction.status === 'CANCELLED' && (
                <div className="text-center font-bold text-rose-600 pt-1">
                  *** TRANSAKSI DIBATALKAN ***
                </div>
              )}
            </div>

            <div className="py-2.5 border-b border-dashed border-slate-400 space-y-2">
              {transaction.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`}>
                  <div className="font-semibold text-slate-900">
                    {item.name}
                    {item.spiceLevel ? ` (${item.spiceLevel})` : ''}
                  </div>
                  {item.note && (
                    <div className="text-[10px] text-slate-600 italic">Catatan: {item.note}</div>
                  )}
                  <div className="flex justify-between text-[11px] tabular-nums">
                    <span>
                      {item.quantity} x {formatRupiah(item.sellPrice)}
                    </span>
                    <span className="font-medium">{formatRupiah(item.subtotal)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="py-2.5 border-b border-dashed border-slate-400 space-y-1 text-[11px] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatRupiah(transaction.subtotal)}</span>
              </div>
              {transaction.discount > 0 && (
                <div className="flex justify-between">
                  <span>Diskon</span>
                  <span>-{formatRupiah(transaction.discount)}</span>
                </div>
              )}
              {transaction.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span>Pajak ({transaction.taxPercent}%)</span>
                  <span>{formatRupiah(transaction.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs font-bold pt-1 border-t border-dotted border-slate-300">
                <span>TOTAL</span>
                <span>{formatRupiah(transaction.total)}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Bayar ({transaction.paymentMethod})</span>
                <span>{formatRupiah(transaction.cashReceived)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kembali</span>
                <span>{formatRupiah(transaction.changeAmount)}</span>
              </div>
            </div>

            <div className="pt-3 text-center text-[11px] text-slate-700 whitespace-pre-line">
              {settings.receiptFooter}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A1A1A]">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
        </div>
      </div>
    </div>
  );
}
