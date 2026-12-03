import {
  Archive,
  BadgeDollarSign,
  BarChart3,
  Calculator,
  CloudUpload,
  Info,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  ReceiptText,
  Settings,
  Shapes,
  Sun,
  UserCog,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { KasirView } from './components/KasirView';
import { LaporanView } from './components/LaporanView';
import { LoginScreen } from './components/LoginScreen';
import {
  BackupView,
  KategoriView,
  ManajemenHargaView,
  PelangganView,
  PenggunaView,
  StokView,
  TentangView,
} from './components/ManagementViews';
import { ProdukView } from './components/ProdukView';
import { ReceiptModal } from './components/ReceiptModal';
import { SettingsView } from './components/SettingsView';
import { TransaksiView } from './components/TransaksiView';
import { usePosStore } from './store/usePosStore';
import { Transaction, ViewId } from './types/pos';

interface NavItem {
  id: ViewId;
  label: string;
  icon: typeof Calculator;
}

const DRAWER_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'kasir', label: 'Kasir', icon: Calculator },
  { id: 'produk', label: 'Produk', icon: Archive },
  { id: 'kategori', label: 'Kategori', icon: Shapes },
  { id: 'stok', label: 'Stok', icon: Warehouse },
  { id: 'harga', label: 'Manajemen Harga', icon: BadgeDollarSign },
  { id: 'transaksi', label: 'Transaksi', icon: ReceiptText },
  { id: 'pelanggan', label: 'Pelanggan', icon: Users },
  { id: 'laporan', label: 'Laporan', icon: BarChart3 },
  { id: 'pengguna', label: 'Pengguna', icon: UserCog },
  { id: 'backup', label: 'Backup & Restore', icon: CloudUpload },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  { id: 'tentang', label: 'Tentang', icon: Info },
];

const BOTTOM_TABS: Array<{ id: ViewId | 'menu'; label: string; icon: typeof Calculator }> = [
  { id: 'kasir', label: 'Kasir', icon: Calculator },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'transaksi', label: 'Transaksi', icon: ReceiptText },
  { id: 'produk', label: 'Produk', icon: Archive },
  { id: 'menu', label: 'Menu', icon: Menu },
];

export default function App() {
  const store = usePosStore();
  const [activeView, setActiveView] = useState<ViewId>('kasir');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [receiptTrx, setReceiptTrx] = useState<Transaction | null>(null);

  if (!store.activeUser) {
    return (
      <LoginScreen
        storeName={store.settings.storeName}
        users={store.users}
        onLogin={store.loginWithPin}
      />
    );
  }

  const navigateTo = (view: ViewId) => {
    setActiveView(view);
    setDrawerOpen(false);
  };

  const renderDrawerNavList = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-white dark:bg-[#181818]">
      {/* Brand Header matching Screenshots 3 & 5 */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/assets/aistudio/Ayam_b9e13248.jpg"
            alt="Logo BFC RATNA"
            className="w-10 h-10 rounded-xl object-cover shrink-0 border border-orange-200 dark:border-orange-900"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
              POS KASIR
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Sistem Kasir Offline
            </div>
          </div>
        </div>
        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Menu Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {DRAWER_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-orange-50 dark:bg-orange-950/60 text-[#EA580C] dark:text-orange-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  active ? 'text-[#EA580C] dark:text-orange-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              store.logout();
            }}
            className="w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </nav>

      {/* Footer brand signature */}
      <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
        {store.settings.storeName} · Mode Offline
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F6F6] dark:bg-[#111111] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        {renderDrawerNavList(false)}
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#181818]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/assets/aistudio/Ayam_b9e13248.jpg"
                alt="Logo BFC RATNA"
                className="w-8 h-8 rounded-lg object-cover shrink-0 border border-orange-200 dark:border-orange-900"
              />
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                  {store.settings.storeName}
                </div>
                <div className="text-[11px] font-medium text-[#EA580C] dark:text-orange-400 leading-none mt-0.5">
                  Mode Offline
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={store.toggleDarkMode}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={store.settings.darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={store.settings.darkMode ? 'Mode Terang' : 'Mode Gelap'}
            >
              {store.settings.darkMode ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={store.logout}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              aria-label="Keluar / Ganti Kasir"
              title="Keluar / Ganti Kasir"
            >
              <LogOut className="w-5 h-5" />
            </button>

            <span className="hidden sm:inline-block text-xs font-semibold text-slate-700 dark:text-slate-200 pl-2 border-l border-slate-200 dark:border-slate-800 whitespace-nowrap">
              {store.activeUser.name}
            </span>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeView === 'kasir' && (
            <KasirView
              products={store.products}
              categories={store.categories}
              customers={store.customers}
              cart={store.cart}
              settings={store.settings}
              onAddToCart={store.addToCart}
              onUpdateCartQty={store.updateCartQty}
              onUpdateCartMeta={store.updateCartItemMeta}
              onRemoveFromCart={store.removeFromCart}
              onClearCart={store.clearCart}
              onCheckout={store.completeCheckout}
              onOpenReceipt={(trx) => setReceiptTrx(trx)}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              transactions={store.transactions}
              products={store.products}
              onGoToTransactions={() => navigateTo('transaksi')}
              onOpenReceipt={(trx) => setReceiptTrx(trx)}
            />
          )}

          {activeView === 'transaksi' && (
            <TransaksiView
              transactions={store.transactions}
              onOpenReceipt={(trx) => setReceiptTrx(trx)}
              onCancelTransaction={store.cancelTransaction}
            />
          )}

          {activeView === 'produk' && (
            <ProdukView
              products={store.products}
              categories={store.categories}
              onSaveProduct={store.saveProduct}
              onDeleteProduct={store.deleteProduct}
            />
          )}

          {activeView === 'kategori' && (
            <KategoriView
              categories={store.categories}
              products={store.products}
              onAdd={store.addCategory}
              onUpdate={store.updateCategory}
              onDelete={store.deleteCategory}
            />
          )}

          {activeView === 'stok' && (
            <StokView
              products={store.products}
              stockLogs={store.stockLogs}
              onAdjustStock={store.adjustStock}
            />
          )}

          {activeView === 'harga' && (
            <ManajemenHargaView
              products={store.products}
              onUpdatePrice={store.updateProductPrices}
            />
          )}

          {activeView === 'pelanggan' && (
            <PelangganView
              customers={store.customers}
              transactions={store.transactions}
              onSaveCustomer={store.saveCustomer}
              onDeleteCustomer={store.deleteCustomer}
            />
          )}

          {activeView === 'laporan' && (
            <LaporanView transactions={store.transactions} settings={store.settings} />
          )}

          {activeView === 'pengguna' && (
            <PenggunaView
              users={store.users}
              activeUser={store.activeUser}
              onSaveUser={store.saveUser}
              onDeleteUser={store.deleteUser}
            />
          )}

          {activeView === 'backup' && (
            <BackupView
              onExport={store.exportBackup}
              onImport={store.importBackup}
              onResetDemo={store.resetToDemo}
            />
          )}

          {activeView === 'pengaturan' && (
            <SettingsView settings={store.settings} onSaveSettings={store.updateSettings} />
          )}

          {activeView === 'tentang' && (
            <TentangView
              storeName={store.settings.storeName}
              storeAddress={store.settings.storeAddress}
              storePhone={store.settings.storePhone}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (5 Tabs matching screenshots!) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-[#181818]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center px-1">
        {BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const isMenuBtn = tab.id === 'menu';
          const isActive = isMenuBtn ? drawerOpen : activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (isMenuBtn) {
                  setDrawerOpen((prev) => !prev);
                } else {
                  navigateTo(tab.id as ViewId);
                }
              }}
              className="h-full flex flex-col items-center justify-center gap-0.5 transition-colors"
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#EA580C] text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </div>
              <span
                className={`text-[11px] font-medium leading-none ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Slide-Out Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-[275px] max-w-[82vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderDrawerNavList(true)}
          </div>
        </div>
      )}

      {/* Thermal Receipt Preview Modal */}
      <ReceiptModal
        transaction={receiptTrx}
        settings={store.settings}
        onClose={() => setReceiptTrx(null)}
      />
    </div>
  );
}
