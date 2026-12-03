export type PaymentMethod = 'Cash' | 'QRIS' | 'Transfer' | 'Debit';

export type TransactionStatus = 'COMPLETED' | 'CANCELLED';

export type ViewId =
  | 'kasir'
  | 'dashboard'
  | 'transaksi'
  | 'produk'
  | 'kategori'
  | 'stok'
  | 'harga'
  | 'pelanggan'
  | 'laporan'
  | 'pengguna'
  | 'backup'
  | 'pengaturan'
  | 'tentang';

export type UserRole = 'Pemilik Toko' | 'Admin' | 'Kasir';

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  sku: string;
  barcode: string;
  unit: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  image?: string;
  active: boolean;
  spiceLevels?: boolean;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  unit: string;
  costPrice: number;
  sellPrice: number;
  quantity: number;
  spiceLevel?: string;
  note?: string;
  image?: string;
}

export interface TransactionItem {
  productId: string;
  name: string;
  unit: string;
  costPrice: number;
  sellPrice: number;
  quantity: number;
  spiceLevel?: string;
  note?: string;
  subtotal: number;
}

export interface Transaction {
  id: string;
  invoiceNo: string;
  createdAt: string; // ISO string
  cashierName: string;
  customerId?: string;
  customerName: string;
  items: TransactionItem[];
  subtotal: number;
  discount: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  estimatedProfit: number;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  changeAmount: number;
  status: TransactionStatus;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  notes?: string;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  role: UserRole;
  pin: string;
  active: boolean;
}

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  type: 'IN' | 'OUT' | 'ADJUST' | 'SALE' | 'VOID';
  delta: number;
  stockAfter: number;
  reason: string;
  actor: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  paperWidth: '58mm' | '80mm';
  defaultTaxPercent: number;
  receiptFooter: string;
  darkMode: boolean;
}

export interface PosBackupData {
  version: string;
  exportedAt: string;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  transactions: Transaction[];
  customers: Customer[];
  users: UserAccount[];
  stockLogs: StockLog[];
}
