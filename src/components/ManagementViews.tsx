import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Warehouse,
} from 'lucide-react';
import { ChangeEvent, useMemo, useState } from 'react';
import {
  Category,
  Customer,
  PosBackupData,
  Product,
  StockLog,
  Transaction,
  UserAccount,
  UserRole,
} from '../types/pos';
import { downloadFile, formatDateTime, formatRupiah } from '../utils/format';

/* ================= KATEGORI VIEW ================= */
export function KategoriView({
  categories,
  products,
  onAdd,
  onUpdate,
  onDelete,
}: {
  categories: Category[];
  products: Product[];
  onAdd: (name: string, desc: string) => void;
  onUpdate: (id: string, name: string, desc: string) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) return;
    if (editingId) {
      onUpdate(editingId, name, desc);
      setEditingId(null);
    } else {
      onAdd(name, desc);
    }
    setName('');
    setDesc('');
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Manajemen Kategori
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Kelompokkan menu makanan, paket hemat, minuman, dan tambahan
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama kategori (misal: Camilan)"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
          />
          <input
            type="text"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Deskripsi singkat (opsional)"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Perbarui Kategori' : 'Tambah Kategori'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDesc('');
              }}
              className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Batal
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {cat.description || 'Tanpa deskripsi'} · {count} produk
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setName(cat.name);
                    setDesc(cat.description || '');
                  }}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(cat.id)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= STOK VIEW ================= */
export function StokView({
  products,
  stockLogs,
  onAdjustStock,
}: {
  products: Product[];
  stockLogs: StockLog[];
  onAdjustStock: (
    productId: string,
    type: 'IN' | 'OUT' | 'ADJUST',
    quantity: number,
    reason: string
  ) => void;
}) {
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const [adjType, setAdjType] = useState<'IN' | 'OUT' | 'ADJUST'>('IN');
  const [qty, setQty] = useState('10');
  const [reason, setReason] = useState('Stok masuk dari dapur');

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock),
    [products]
  );

  const handleApply = () => {
    const pid = selectedProdId || products[0]?.id;
    if (!pid) return;
    const num = Math.max(0, Number(qty) || 0);
    onAdjustStock(pid, adjType, num, reason);
    setQty('10');
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Manajemen Stok</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Pantau ketersediaan porsi ayam geprek, minuman, dan riwayat mutasi stok
        </p>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4">
          <div className="text-sm font-bold text-amber-900 dark:text-amber-200">
            Perhatian: {lowStockProducts.length} produk mendekati batas minimum stok
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
            {lowStockProducts.map((p) => `${p.name} (${p.stock} ${p.unit})`).join(' · ')}
          </p>
        </div>
      )}

      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Warehouse className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Penyesuaian Stok Cepat
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={selectedProdId}
            onChange={(e) => setSelectedProdId(e.target.value)}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (Sisa: {p.stock})
              </option>
            ))}
          </select>

          <select
            value={adjType}
            onChange={(e) => setAdjType(e.target.value as 'IN' | 'OUT' | 'ADJUST')}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="IN">Stok Masuk (+)</option>
            <option value="OUT">Stok Keluar / Rusak (-)</option>
            <option value="ADJUST">Set Stok Akhir (=)</option>
          </select>

          <input
            type="number"
            min={0}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="Jumlah"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />

          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Keterangan mutasi"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="min-h-[42px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold"
        >
          Simpan Mutasi Stok
        </button>
      </div>

      {/* Stock Logs */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Riwayat Mutasi Stok Terbaru
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {stockLogs.slice(0, 20).map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {log.productName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {formatDateTime(log.createdAt)} · {log.reason} · {log.actor}
                </div>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <div
                  className={`text-sm font-bold ${
                    log.delta >= 0
                      ? 'text-[#EA580C] dark:text-orange-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {log.delta >= 0 ? `+${log.delta}` : log.delta}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Akhir: {log.stockAfter}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================= MANAJEMEN HARGA VIEW ================= */
export function ManajemenHargaView({
  products,
  onUpdatePrice,
}: {
  products: Product[];
  onUpdatePrice: (productId: string, costPrice: number, sellPrice: number) => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, { cost: string; sell: string }>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Manajemen Harga</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Perbarui harga modal, harga jual, dan pantau margin keuntungan setiap menu
        </p>
      </div>

      <div className="space-y-3">
        {products.map((prod) => {
          const d = drafts[prod.id] || {
            cost: String(prod.costPrice),
            sell: String(prod.sellPrice),
          };
          const costNum = Number(d.cost) || 0;
          const sellNum = Number(d.sell) || 0;
          const margin = sellNum - costNum;
          const marginPct = sellNum > 0 ? Math.round((margin / sellNum) * 100) : 0;

          return (
            <div
              key={prod.id}
              className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {prod.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {prod.category} · Margin: {formatRupiah(margin)} ({marginPct}%)
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <div>
                  <label className="block text-[10px] font-medium text-slate-500 mb-0.5">
                    Modal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={d.cost}
                    onChange={(e) =>
                      setDrafts({ ...drafts, [prod.id]: { ...d, cost: e.target.value } })
                    }
                    className="w-28 h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-slate-500 mb-0.5">
                    Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={d.sell}
                    onChange={(e) =>
                      setDrafts({ ...drafts, [prod.id]: { ...d, sell: e.target.value } })
                    }
                    className="w-28 h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePrice(prod.id, costNum, sellNum);
                    setSavedId(prod.id);
                    setTimeout(() => setSavedId(null), 2000);
                  }}
                  className="self-end min-h-[40px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  {savedId === prod.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Tersimpan</span>
                    </>
                  ) : (
                    <span>Simpan</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= PELANGGAN VIEW ================= */
export function PelangganView({
  customers,
  transactions,
  onSaveCustomer,
  onDeleteCustomer,
}: {
  customers: Customer[];
  transactions: Transaction[];
  onSaveCustomer: (data: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteCustomer: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) return;
    onSaveCustomer({ id: editingId || undefined, name, phone, address, notes });
    setEditingId(null);
    setName('');
    setPhone('');
    setAddress('');
    setNotes('');
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Data Pelanggan</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Simpan kontak pelanggan tetap untuk pemilihan cepat di kasir
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama pelanggan *"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nomor HP / WhatsApp"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Alamat"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan (misal: Level pedas favorit)"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>{editingId ? 'Simpan Perubahan' : 'Tambah Pelanggan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {customers.map((c) => {
          const custTx = transactions.filter(
            (t) => t.status === 'COMPLETED' && (t.customerId === c.id || t.customerName === c.name)
          );
          const totalSpent = custTx.reduce((s, t) => s + t.total, 0);
          return (
            <div
              key={c.id}
              className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{c.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.phone || '-'} · {c.address || 'Alamat belum diisi'}
                </p>
                {c.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{c.notes}</p>
                )}
                <p className="text-xs font-semibold text-[#EA580C] dark:text-orange-400 tabular-nums pt-0.5">
                  {custTx.length} transaksi · Total {formatRupiah(totalSpent)}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(c.id);
                    setName(c.name);
                    setPhone(c.phone);
                    setAddress(c.address || '');
                    setNotes(c.notes || '');
                  }}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomer(c.id)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ================= PENGGUNA VIEW ================= */
export function PenggunaView({
  users,
  activeUser,
  onSaveUser,
  onDeleteUser,
}: {
  users: UserAccount[];
  activeUser: UserAccount | null;
  onSaveUser: (data: Omit<UserAccount, 'id'> & { id?: string }) => void;
  onDeleteUser: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Kasir');
  const [pin, setPin] = useState('1234');

  const handleAdd = () => {
    if (!name.trim() || pin.trim().length < 4) return;
    onSaveUser({ name: name.trim(), role, pin: pin.trim(), active: true });
    setName('');
    setPin('1234');
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Manajemen Pengguna
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Kelola akun pemilik toko, admin, dan kasir shift beserta PIN akses
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama pengguna / kasir"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="Kasir">Kasir</option>
            <option value="Admin">Admin</option>
            <option value="Pemilik Toko">Pemilik Toko</option>
          </select>
          <input
            type="text"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="PIN (4-6 digit)"
            className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100"
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center gap-2"
        >
          <Users className="w-4 h-4" />
          <span>Tambah Pengguna</span>
        </button>
      </div>

      <div className="space-y-3">
        {users.map((u) => {
          const isCurrent = activeUser?.id === u.id;
          return (
            <div
              key={u.id}
              className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {u.name} {isCurrent ? '(Sedang Aktif)' : ''}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Peran: {u.role} · PIN: <span className="font-mono">{u.pin}</span>
                </div>
              </div>
              {!isCurrent && users.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteUser(u.id)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= BACKUP & RESTORE VIEW ================= */
export function BackupView({
  onExport,
  onImport,
  onResetDemo,
}: {
  onExport: () => PosBackupData;
  onImport: (data: PosBackupData) => boolean;
  onResetDemo: () => void;
}) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const data = onExport();
    downloadFile(
      `BFC_RATNA_Backup_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 2),
      'application/json'
    );
    setStatusMsg('File backup JSON berhasil diunduh.');
  };

  const handleUploadRestore = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PosBackupData;
        const ok = onImport(parsed);
        setStatusMsg(
          ok
            ? 'Data backup berhasil dipulihkan!'
            : 'Format file backup tidak valid.'
        );
      } catch {
        setStatusMsg('Gagal membaca file JSON backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Backup &amp; Restore Data
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Cadangkan seluruh data kasir offline BFC RATNA atau pulihkan dari file JSON
        </p>
      </div>

      {statusMsg && (
        <div className="px-4 py-3 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-sm font-medium text-orange-800 dark:text-orange-200">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-[#EA580C] flex items-center justify-center">
            <ArrowDownToLine className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Ekspor Backup (.JSON)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simpan salinan produk, riwayat transaksi, pelanggan, dan pengaturan toko ke perangkat.
          </p>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="w-full min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Backup</span>
          </button>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
            <ArrowUpFromLine className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Pulihkan Data (.JSON)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pilih file backup BFC RATNA untuk memulihkan database kasir offline.
          </p>
          <label className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Pilih File Backup</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleUploadRestore}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Reset Data Awal Warung
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kembalikan katalog menu dan pengaturan default BFC RATNA.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetDemo();
            setStatusMsg('Data berhasil dikembalikan ke setelan awal Warung Geprek BFC RATNA.');
          }}
          className="min-h-[42px] px-4 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-sm font-semibold flex items-center gap-2 shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Data</span>
        </button>
      </div>
    </div>
  );
}

/* ================= TENTANG VIEW ================= */
export function TentangView({ storeName, storeAddress, storePhone }: {
  storeName: string;
  storeAddress: string;
  storePhone: string;
}) {
  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Tentang Aplikasi</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Informasi sistem kasir offline Warung Geprek
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{storeName}</h2>
            <p className="text-xs text-[#EA580C] dark:text-orange-400 font-medium">
              POS Kasir · Sistem Kasir Offline
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Alamat:</span>{' '}
            {storeAddress}
          </p>
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Telepon / WA:</span>{' '}
            {storePhone}
          </p>
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Penyimpanan:</span>{' '}
            Offline Local Storage (data tetap aman tanpa koneksi internet)
          </p>
          <p>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Fitur Utama:</span>{' '}
            Kasir cepat dengan level pedas geprek, dashboard omzet &amp; profit, stok &amp; mutasi,
            manajemen harga, cetak struk thermal 58mm/80mm, serta backup JSON.
          </p>
        </div>
      </div>
    </div>
  );
}
