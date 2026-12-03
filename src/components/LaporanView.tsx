import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Printer,
  Share2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { StoreSettings, Transaction } from '../types/pos';
import { formatDateTime, formatRupiah, isSameDay, isSameMonth, isWithinDays } from '../utils/format';
import {
  buildPlainTextReport,
  buildReportSummary,
  generateSalesReportPdf,
} from '../utils/pdfReport';

interface LaporanViewProps {
  transactions: Transaction[];
  settings: StoreSettings;
}

type ReportPeriod = 'daily' | '7days' | 'monthly' | 'all';

const PERIOD_TABS: Array<{ id: ReportPeriod; label: string; title: string }> = [
  { id: 'daily', label: 'Harian', title: 'Penjualan Harian' },
  { id: '7days', label: '7 Hari', title: 'Penjualan 7 Hari' },
  { id: 'monthly', label: 'Bulanan', title: 'Penjualan Bulanan' },
  { id: 'all', label: 'Semua', title: 'Semua Penjualan' },
];

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatIndonesianDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mmm = MONTHS_ID[date.getMonth()];
  const yyyy = date.getFullYear();
  return `${dd} ${mmm} ${yyyy}`;
}

export function LaporanView({ transactions, settings }: LaporanViewProps) {
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [previewOpen, setPreviewOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const dateRangeLabel = useMemo(() => {
    const now = new Date();
    if (period === 'daily') {
      const sameToday = isSameDay(anchorDate.toISOString(), now);
      return `${formatIndonesianDate(anchorDate)}${sameToday ? ' (Hari Ini)' : ''}`;
    }
    if (period === '7days') {
      const start = new Date(anchorDate);
      start.setDate(start.getDate() - 6);
      return `${formatIndonesianDate(start)} – ${formatIndonesianDate(anchorDate)}`;
    }
    if (period === 'monthly') {
      return `${MONTHS_ID[anchorDate.getMonth()]} ${anchorDate.getFullYear()}`;
    }
    return 'Seluruh Riwayat Transaksi';
  }, [period, anchorDate]);

  const filteredCompleted = useMemo(() => {
    return transactions.filter((t) => {
      if (t.status !== 'COMPLETED') return false;
      if (period === 'daily') return isSameDay(t.createdAt, anchorDate);
      if (period === '7days') return isWithinDays(t.createdAt, 7, anchorDate);
      if (period === 'monthly') return isSameMonth(t.createdAt, anchorDate);
      return true;
    });
  }, [transactions, period, anchorDate]);

  const activeTabInfo = PERIOD_TABS.find((t) => t.id === period) || PERIOD_TABS[0];

  const summary = useMemo(
    () => buildReportSummary(activeTabInfo.title, dateRangeLabel, filteredCompleted),
    [activeTabInfo.title, dateRangeLabel, filteredCompleted]
  );

  const shiftDate = (direction: -1 | 1) => {
    if (period === 'all') return;
    setAnchorDate((prev) => {
      const next = new Date(prev);
      if (period === 'daily') next.setDate(next.getDate() + direction);
      else if (period === '7days') next.setDate(next.getDate() + direction * 7);
      else if (period === 'monthly') next.setMonth(next.getMonth() + direction);
      return next;
    });
  };

  const getPdfFilename = () => {
    const stamp = anchorDate.toISOString().slice(0, 10).replace(/-/g, '');
    return `Laporan_${settings.storeName.replace(/\s+/g, '_')}_${period}_${stamp}.pdf`;
  };

  const handleSavePdf = () => {
    const doc = generateSalesReportPdf(settings, summary);
    doc.save(getPdfFilename());
    showToast('Laporan PDF berhasil disimpan.');
  };

  const handleSharePdf = async () => {
    const doc = generateSalesReportPdf(settings, summary);
    const filename = getPdfFilename();
    const blob = doc.output('blob');
    const file = new File([blob], filename, { type: 'application/pdf' });

    if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: `${activeTabInfo.title} — ${settings.storeName}`,
          text: `Laporan ${activeTabInfo.title} (${dateRangeLabel})`,
          files: [file],
        });
        return;
      } catch {
        // User cancelled or share unsupported, fall through to download
      }
    }

    doc.save(filename);
    showToast('File PDF telah diunduh untuk dibagikan.');
  };

  const handleCopyText = async () => {
    const text = buildPlainTextReport(settings, summary);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Ringkasan laporan berhasil disalin ke clipboard.');
    } catch {
      showToast('Gagal menyalin teks otomatis.');
    }
  };

  const handleShareText = async () => {
    const text = buildPlainTextReport(settings, summary);
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${activeTabInfo.title} — ${settings.storeName}`,
          text,
        });
        return;
      } catch {
        // Cancelled or blocked
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Ringkasan teks disalin ke clipboard.');
    } catch {
      showToast('Tidak dapat membagikan teks pada browser ini.');
    }
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Laporan Penjualan
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Pantau performa bisnis &amp; ekspor laporan harian/bulanan ke PDF
        </p>
      </div>

      {/* Feedback Toast */}
      {feedbackMsg && (
        <div className="px-4 py-3 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-sm font-medium text-orange-800 dark:text-orange-200">
          {feedbackMsg}
        </div>
      )}

      {/* 4 Period Tabs (Harian, 7 Hari, Bulanan, Semua) */}
      <div className="grid grid-cols-4 gap-2 sm:flex sm:items-center">
        {PERIOD_TABS.map((tab) => {
          const active = period === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setPeriod(tab.id);
                setAnchorDate(new Date());
              }}
              className={`min-h-[42px] px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'bg-white dark:bg-[#1A1A1A] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Date Navigator Bar */}
      <div className="rounded-2xl bg-slate-100/90 dark:bg-[#1A1A1A] border border-slate-200/70 dark:border-slate-800 px-2 py-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={period === 'all'}
          onClick={() => shiftDate(-1)}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
          aria-label="Periode sebelumnya"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setAnchorDate(new Date())}
          className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100 px-3 py-1.5 rounded-xl hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors"
          title="Ketuk untuk kembali ke hari ini"
        >
          <Calendar className="w-4 h-4 text-[#EA580C]" />
          <span className="tabular-nums">{dateRangeLabel}</span>
        </button>

        <button
          type="button"
          disabled={period === 'all'}
          onClick={() => shiftDate(1)}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
          aria-label="Periode berikutnya"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Card 1: Ringkasan Eksekutif */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3.5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Ringkasan Eksekutif
        </h2>

        <div className="space-y-2.5 text-sm tabular-nums">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">Jumlah Transaksi:</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {summary.txCount} transaksi
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">Total Omzet (Penjualan):</span>
            <span className="font-bold text-[#EA580C] dark:text-orange-400">
              {formatRupiah(summary.totalOmzet)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">Total Modal (HPP):</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {formatRupiah(summary.totalHpp)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">Total Diskon Toko:</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {formatRupiah(summary.totalDiscount)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">Total Pajak Terkumpul:</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {formatRupiah(summary.totalTax)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-slate-400">Margin Keuntungan:</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {summary.marginPercent.toFixed(1)}%
            </span>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              Estimasi Keuntungan Bersih:
            </span>
            <span className="text-base font-bold text-[#EA580C] dark:text-orange-400">
              {formatRupiah(summary.netProfit)}
            </span>
          </div>
        </div>
      </section>

      {/* Card 2: Penerimaan per Metode Bayar */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Penerimaan per Metode Bayar
        </h2>

        {summary.paymentBreakdown.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Belum ada penerimaan pada periode ini.
          </p>
        ) : (
          <div className="space-y-2.5 text-sm tabular-nums">
            {summary.paymentBreakdown.map((item) => (
              <div key={item.method} className="flex items-center justify-between gap-3">
                <span className="text-slate-700 dark:text-slate-300">
                  {item.method} ({item.count}x)
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {formatRupiah(item.total)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Card 3: Produk Terlaris */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Produk Terlaris
        </h2>

        {summary.topProducts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Belum ada produk terjual pada periode ini.
          </p>
        ) : (
          <div className="space-y-2.5 text-sm tabular-nums">
            {summary.topProducts.map((prod, idx) => (
              <div key={prod.name} className="flex items-center justify-between gap-3">
                <span className="text-slate-800 dark:text-slate-200 truncate">
                  {idx + 1}. {prod.name} ({prod.qty})
                </span>
                <span className="font-bold text-[#EA580C] dark:text-orange-400 shrink-0">
                  {formatRupiah(prod.revenue)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Card 4: Ekspor Laporan PDF */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-[10px] font-extrabold text-rose-600 dark:text-rose-400 tracking-tight">
            PDF
          </span>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Ekspor Laporan PDF
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Simpan atau bagikan laporan lengkap ({activeTabInfo.title}) termasuk ringkasan omzet,
          laba, metode bayar, produk terlaris, dan rincian transaksi.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleSavePdf}
            className="min-h-[46px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Simpan PDF</span>
          </button>

          <button
            type="button"
            onClick={handleSharePdf}
            className="min-h-[46px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#EA580C] dark:text-orange-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Bagikan PDF</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="w-full min-h-[46px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#EA580C] dark:text-orange-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Buka / Pratinjau PDF</span>
        </button>
      </section>

      {/* Bottom Text Actions: Salin Teks & Bagikan Teks */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleCopyText}
          className="min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#EA580C] dark:text-orange-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Copy className="w-4 h-4" />
          <span>Salin Teks</span>
        </button>

        <button
          type="button"
          onClick={handleShareText}
          className="min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#EA580C] dark:text-orange-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Share2 className="w-4 h-4" />
          <span>Bagikan Teks</span>
        </button>
      </div>

      {/* Pratinjau PDF Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#EA580C]" />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Pratinjau Laporan PDF
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeTabInfo.title} · {dateRangeLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Tutup pratinjau PDF"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* A4 Sheet Preview */}
            <div className="overflow-y-auto p-4 sm:p-6 bg-slate-100 dark:bg-[#111111]">
              <div
                id="pdf-report-print"
                className="bg-white text-slate-900 rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8 max-w-2xl mx-auto space-y-6"
              >
                <div className="bg-[#EA580C] text-white p-5 rounded-xl">
                  <h2 className="text-lg font-bold tracking-tight">{settings.storeName}</h2>
                  <p className="text-xs text-orange-50 mt-0.5">
                    {settings.storeAddress} · Telp/WA: {settings.storePhone}
                  </p>
                  <p className="text-xs font-semibold text-white mt-2">
                    Laporan {activeTabInfo.title} — {dateRangeLabel}
                  </p>
                </div>

                {/* Ringkasan Eksekutif */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold border-b border-slate-200 pb-1.5">
                    Ringkasan Eksekutif
                  </h3>
                  <div className="space-y-1.5 text-xs sm:text-sm tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Jumlah Transaksi</span>
                      <span className="font-semibold">{summary.txCount} transaksi</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Omzet (Penjualan)</span>
                      <span className="font-bold text-[#EA580C]">
                        {formatRupiah(summary.totalOmzet)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Modal (HPP)</span>
                      <span>{formatRupiah(summary.totalHpp)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Diskon Toko</span>
                      <span>{formatRupiah(summary.totalDiscount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Pajak Terkumpul</span>
                      <span>{formatRupiah(summary.totalTax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Margin Keuntungan</span>
                      <span>{summary.marginPercent.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200 font-bold">
                      <span>Estimasi Keuntungan Bersih</span>
                      <span className="text-[#EA580C]">{formatRupiah(summary.netProfit)}</span>
                    </div>
                  </div>
                </div>

                {/* Metode Bayar & Produk Terlaris */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold border-b border-slate-200 pb-1.5">
                      Penerimaan per Metode Bayar
                    </h3>
                    {summary.paymentBreakdown.length === 0 ? (
                      <p className="text-xs text-slate-500">Tidak ada data.</p>
                    ) : (
                      <div className="space-y-1.5 text-xs sm:text-sm tabular-nums">
                        {summary.paymentBreakdown.map((p) => (
                          <div key={p.method} className="flex justify-between">
                            <span className="text-slate-600">
                              {p.method} ({p.count}x)
                            </span>
                            <span className="font-semibold">{formatRupiah(p.total)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold border-b border-slate-200 pb-1.5">
                      Produk Terlaris
                    </h3>
                    {summary.topProducts.length === 0 ? (
                      <p className="text-xs text-slate-500">Tidak ada data.</p>
                    ) : (
                      <div className="space-y-1.5 text-xs sm:text-sm tabular-nums">
                        {summary.topProducts.map((prod, idx) => (
                          <div key={prod.name} className="flex justify-between gap-2">
                            <span className="text-slate-700 truncate">
                              {idx + 1}. {prod.name} ({prod.qty})
                            </span>
                            <span className="font-semibold text-[#EA580C] shrink-0">
                              {formatRupiah(prod.revenue)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rincian Transaksi */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold border-b border-slate-200 pb-1.5">
                    Rincian Transaksi
                  </h3>
                  {summary.transactions.length === 0 ? (
                    <p className="text-xs text-slate-500">Belum ada transaksi selesai.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600">
                            <th className="py-2 px-2.5 font-semibold">Invoice</th>
                            <th className="py-2 px-2.5 font-semibold">Waktu</th>
                            <th className="py-2 px-2.5 font-semibold">Metode</th>
                            <th className="py-2 px-2.5 font-semibold">Item</th>
                            <th className="py-2 px-2.5 font-semibold text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {summary.transactions.map((t) => (
                            <tr key={t.id}>
                              <td className="py-2 px-2.5 font-mono font-semibold">{t.invoiceNo}</td>
                              <td className="py-2 px-2.5 text-slate-600">
                                {formatDateTime(t.createdAt)}
                              </td>
                              <td className="py-2 px-2.5 text-slate-600">{t.paymentMethod}</td>
                              <td className="py-2 px-2.5 text-slate-700">
                                {t.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                              </td>
                              <td className="py-2 px-2.5 text-right font-semibold text-[#EA580C]">
                                {formatRupiah(t.total)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                  Dicetak pada {formatDateTime(new Date().toISOString())} · {settings.storeName}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A1A1A]">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Print</span>
              </button>
              <button
                type="button"
                onClick={handleSavePdf}
                className="flex-1 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
