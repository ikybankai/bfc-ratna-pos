import { jsPDF } from 'jspdf';
import { PaymentMethod, StoreSettings, Transaction } from '../types/pos';
import { formatDateTime, formatRupiah } from './format';

export interface ReportSummary {
  periodLabel: string;
  dateRangeLabel: string;
  transactions: Transaction[];
  txCount: number;
  totalOmzet: number;
  totalHpp: number;
  totalDiscount: number;
  totalTax: number;
  netProfit: number;
  marginPercent: number;
  paymentBreakdown: Array<{ method: PaymentMethod; count: number; total: number }>;
  topProducts: Array<{ name: string; qty: number; revenue: number }>;
}

export function buildReportSummary(
  periodLabel: string,
  dateRangeLabel: string,
  completedTransactions: Transaction[]
): ReportSummary {
  const txCount = completedTransactions.length;
  const totalOmzet = completedTransactions.reduce((s, t) => s + t.total, 0);
  const totalDiscount = completedTransactions.reduce((s, t) => s + t.discount, 0);
  const totalTax = completedTransactions.reduce((s, t) => s + t.taxAmount, 0);
  const totalHpp = completedTransactions.reduce(
    (s, t) => s + t.items.reduce((acc, item) => acc + item.costPrice * item.quantity, 0),
    0
  );
  const netProfit = completedTransactions.reduce((s, t) => s + t.estimatedProfit, 0);
  const baseForMargin = totalOmzet - totalTax;
  const marginPercent = baseForMargin > 0 ? (netProfit / baseForMargin) * 100 : 0;

  const methods: PaymentMethod[] = ['Cash', 'QRIS', 'Transfer', 'Debit'];
  const paymentBreakdown = methods
    .map((method) => {
      const matching = completedTransactions.filter((t) => t.paymentMethod === method);
      return {
        method,
        count: matching.length,
        total: matching.reduce((s, t) => s + t.total, 0),
      };
    })
    .filter((entry) => entry.count > 0);

  const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
  completedTransactions.forEach((t) => {
    t.items.forEach((item) => {
      const cur = prodMap.get(item.productId) || { name: item.name, qty: 0, revenue: 0 };
      cur.qty += item.quantity;
      cur.revenue += item.subtotal;
      prodMap.set(item.productId, cur);
    });
  });

  const topProducts = Array.from(prodMap.values()).sort((a, b) => b.qty - a.qty);

  return {
    periodLabel,
    dateRangeLabel,
    transactions: completedTransactions,
    txCount,
    totalOmzet,
    totalHpp,
    totalDiscount,
    totalTax,
    netProfit,
    marginPercent,
    paymentBreakdown,
    topProducts,
  };
}

export function buildPlainTextReport(settings: StoreSettings, summary: ReportSummary): string {
  const lines: string[] = [
    `*LAPORAN PENJUALAN - ${settings.storeName}*`,
    `${settings.storeAddress}`,
    `Telp/WA: ${settings.storePhone}`,
    `Periode: ${summary.periodLabel} (${summary.dateRangeLabel})`,
    '',
    '*Ringkasan Eksekutif*',
    `• Jumlah Transaksi: ${summary.txCount} transaksi`,
    `• Total Omzet (Penjualan): ${formatRupiah(summary.totalOmzet)}`,
    `• Total Modal (HPP): ${formatRupiah(summary.totalHpp)}`,
    `• Total Diskon Toko: ${formatRupiah(summary.totalDiscount)}`,
    `• Total Pajak Terkumpul: ${formatRupiah(summary.totalTax)}`,
    `• Margin Keuntungan: ${summary.marginPercent.toFixed(1)}%`,
    `• Estimasi Keuntungan Bersih: ${formatRupiah(summary.netProfit)}`,
  ];

  if (summary.paymentBreakdown.length > 0) {
    lines.push('', '*Penerimaan per Metode Bayar*');
    summary.paymentBreakdown.forEach((p) => {
      lines.push(`• ${p.method} (${p.count}x): ${formatRupiah(p.total)}`);
    });
  }

  if (summary.topProducts.length > 0) {
    lines.push('', '*Produk Terlaris*');
    summary.topProducts.slice(0, 10).forEach((prod, i) => {
      lines.push(`${i + 1}. ${prod.name} (${prod.qty}) — ${formatRupiah(prod.revenue)}`);
    });
  }

  return lines.join('\n');
}

export function generateSalesReportPdf(settings: StoreSettings, summary: ReportSummary): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Top Header Band
  doc.setFillColor(234, 88, 12); // #EA580C
  doc.rect(margin, y, contentWidth, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(settings.storeName, margin + 5, y + 8.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`${settings.storeAddress}  |  Telp/WA: ${settings.storePhone}`, margin + 5, y + 14);
  doc.text(`Laporan ${summary.periodLabel} — ${summary.dateRangeLabel}`, margin + 5, y + 19);

  y += 28;
  doc.setTextColor(15, 23, 42);

  // Section 1: Ringkasan Eksekutif
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Ringkasan Eksekutif', margin, y);
  y += 4;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  const execRows: Array<[string, string, boolean]> = [
    ['Jumlah Transaksi', `${summary.txCount} transaksi`, false],
    ['Total Omzet (Penjualan)', formatRupiah(summary.totalOmzet), true],
    ['Total Modal (HPP)', formatRupiah(summary.totalHpp), false],
    ['Total Diskon Toko', formatRupiah(summary.totalDiscount), false],
    ['Total Pajak Terkumpul', formatRupiah(summary.totalTax), false],
    ['Margin Keuntungan', `${summary.marginPercent.toFixed(1)}%`, false],
    ['Estimasi Keuntungan Bersih', formatRupiah(summary.netProfit), true],
  ];

  execRows.forEach(([label, val, highlight], idx) => {
    if (idx === execRows.length - 1) {
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y - 2, margin + contentWidth, y - 2);
      y += 2;
    }
    doc.setFont('helvetica', highlight ? 'bold' : 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text(label, margin, y);
    if (highlight) {
      doc.setTextColor(234, 88, 12);
    } else {
      doc.setTextColor(15, 23, 42);
    }
    doc.text(val, margin + contentWidth, y, { align: 'right' });
    y += 6.2;
  });

  y += 4;
  ensureSpace(32);

  // Section 2: Penerimaan per Metode Bayar
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Penerimaan per Metode Bayar', margin, y);
  y += 4;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  if (summary.paymentBreakdown.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Belum ada penerimaan pada periode ini.', margin, y);
    y += 7;
  } else {
    summary.paymentBreakdown.forEach((p) => {
      ensureSpace(8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      doc.text(`${p.method} (${p.count}x)`, margin, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(formatRupiah(p.total), margin + contentWidth, y, { align: 'right' });
      y += 6;
    });
  }

  y += 4;
  ensureSpace(32);

  // Section 3: Produk Terlaris
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Produk Terlaris', margin, y);
  y += 4;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  if (summary.topProducts.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Belum ada produk terjual pada periode ini.', margin, y);
    y += 7;
  } else {
    summary.topProducts.forEach((prod, idx) => {
      ensureSpace(8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      doc.text(`${idx + 1}. ${prod.name} (${prod.qty})`, margin, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(234, 88, 12);
      doc.text(formatRupiah(prod.revenue), margin + contentWidth, y, { align: 'right' });
      y += 6;
    });
  }

  y += 5;
  ensureSpace(34);

  // Section 4: Rincian Transaksi
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Rincian Transaksi', margin, y);
  y += 4;

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 7.5, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Invoice', margin + 2, y + 5);
  doc.text('Waktu', margin + 42, y + 5);
  doc.text('Metode', margin + 78, y + 5);
  doc.text('Item', margin + 98, y + 5);
  doc.text('Total', margin + contentWidth - 2, y + 5, { align: 'right' });
  y += 11;

  if (summary.transactions.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Tidak ada transaksi pada periode ini.', margin, y);
  } else {
    summary.transactions.forEach((t) => {
      ensureSpace(8);
      const itemSummary = t.items.map((i) => `${i.quantity}x ${i.name}`).join(', ');
      const clippedItems =
        itemSummary.length > 34 ? `${itemSummary.slice(0, 31)}...` : itemSummary;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(t.invoiceNo, margin + 2, y);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(formatDateTime(t.createdAt), margin + 42, y);
      doc.text(t.paymentMethod, margin + 78, y);
      doc.text(clippedItems, margin + 98, y);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(234, 88, 12);
      doc.text(formatRupiah(t.total), margin + contentWidth - 2, y, { align: 'right' });

      y += 5.5;
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y - 2, margin + contentWidth, y - 2);
    });
  }

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Dicetak pada ${formatDateTime(new Date().toISOString())} · ${settings.storeName} (Mode Offline)`,
    margin,
    pageHeight - 8
  );

  return doc;
}
