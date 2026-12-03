import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, useMemo, useState } from 'react';
import { Category, Product } from '../types/pos';
import { formatRupiah } from '../utils/format';
import { ProductThumbnail } from './ProductThumbnail';

interface ProdukViewProps {
  products: Product[];
  categories: Category[];
  onSaveProduct: (data: Omit<Product, 'id'> & { id?: string }) => void;
  onDeleteProduct: (id: string) => void;
}

const PRESET_IMAGES = [
  { label: 'Geprek Dada', path: '/src/assets/images/ayam_geprek_dada_1796273846619.jpg' },
  { label: 'Geprek Paha', path: '/src/assets/images/ayam_geprek_paha_1796273846185.jpg' },
  { label: 'Paket Komplit', path: '/src/assets/images/paket_geprek_komplit_1796273846665.jpg' },
  { label: 'Es Teh Manis', path: '/src/assets/images/es_teh_manis_1796273847314.jpg' },
  { label: 'Es Jeruk', path: '/src/assets/images/es_jeruk_segar_1796273848028.jpg' },
];

export function ProdukView({
  products,
  categories,
  onSaveProduct,
  onDeleteProduct,
}: ProdukViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, search, selectedCategory]);

  const openNewModal = () => {
    setEditingProduct({
      name: '',
      category: categories[0]?.name || 'Makanan',
      sku: '',
      barcode: '',
      unit: 'pcs',
      costPrice: 5000,
      sellPrice: 15000,
      stock: 50,
      minStock: 10,
      image: '',
      active: true,
      spiceLevels: true,
    });
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingProduct((prev) => (prev ? { ...prev, image: reader.result as string } : prev));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitForm = () => {
    if (!editingProduct || !editingProduct.name?.trim()) return;
    onSaveProduct({
      id: editingProduct.id,
      name: editingProduct.name.trim(),
      category: editingProduct.category || 'Makanan',
      sku: editingProduct.sku?.trim() || '',
      barcode: editingProduct.barcode?.trim() || '',
      unit: editingProduct.unit?.trim() || 'pcs',
      costPrice: Math.max(0, Number(editingProduct.costPrice) || 0),
      sellPrice: Math.max(0, Number(editingProduct.sellPrice) || 0),
      stock: Math.max(0, Number(editingProduct.stock) || 0),
      minStock: Math.max(0, Number(editingProduct.minStock) || 0),
      image: editingProduct.image || undefined,
      active: editingProduct.active ?? true,
      spiceLevels: editingProduct.spiceLevels ?? false,
    });
    setEditingProduct(null);
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 relative">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Manajemen Produk
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Kelola katalog, harga modal/jual, satuan, dan stok
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="hidden sm:inline-flex min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold items-center gap-2 shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk</span>
        </button>
      </div>

      {/* Search */}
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

      {/* Category Filter */}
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

      {/* Product List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Belum ada produk
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tekan tombol + untuk menambah menu Warung Geprek baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  <ProductThumbnail product={product} className="w-full h-full" />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                      {product.name}
                    </h3>
                    {!product.active && (
                      <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        (Nonaktif)
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {product.category} · SKU: {product.sku || '-'} · Barcode:{' '}
                    {product.barcode || '-'}
                  </p>

                  <div className="flex items-center gap-3 flex-wrap text-xs tabular-nums">
                    <span className="font-bold text-[#EA580C] dark:text-orange-400">
                      Jual: {formatRupiah(product.sellPrice)}/{product.unit}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Modal: {formatRupiah(product.costPrice)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg tabular-nums ${
                    product.stock <= product.minStock
                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                      : 'bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] dark:text-orange-300'
                  }`}
                >
                  Stok: {product.stock} {product.unit}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(product)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    aria-label={`Edit ${product.name}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(product)}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    aria-label={`Hapus ${product.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating + Action Button (Mobile, matches Screenshot 6!) */}
      <button
        type="button"
        onClick={openNewModal}
        className="sm:hidden fixed bottom-20 right-4 z-30 w-14 h-14 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        aria-label="Tambah Produk Baru"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add/Edit Product Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setEditingProduct(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingProduct.id ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  value={editingProduct.name || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  placeholder="Contoh: Ayam Geprek Keju"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Kategori
                  </label>
                  <select
                    value={editingProduct.category || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Satuan
                  </label>
                  <input
                    type="text"
                    value={editingProduct.unit || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, unit: e.target.value })
                    }
                    placeholder="pcs / porsi / gelas"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={editingProduct.sku || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, sku: e.target.value })
                    }
                    placeholder="AG-003"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Barcode
                  </label>
                  <input
                    type="text"
                    value={editingProduct.barcode || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, barcode: e.target.value })
                    }
                    placeholder="Opsional"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Harga Modal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.costPrice ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        costPrice: Number(e.target.value),
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.sellPrice ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        sellPrice: Number(e.target.value),
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Stok Tersedia
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.stock ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Number(e.target.value),
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Batas Minimum Stok
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.minStock ?? 10}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        minStock: Number(e.target.value),
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              {/* Image Upload / Preset */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Foto Produk
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                    <ProductThumbnail
                      product={{
                        name: editingProduct.name || 'Menu',
                        category: editingProduct.category || 'Makanan',
                        image: editingProduct.image,
                      }}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    {editingProduct.image && (
                      <button
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, image: '' })}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-rose-600"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.path}
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, image: preset.path })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                        editingProduct.image === preset.path
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-5 pt-1">
                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.active ?? true}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, active: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#EA580C]"
                  />
                  <span>Produk Aktif di Kasir</span>
                </label>

                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.spiceLevels ?? false}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, spiceLevels: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#EA580C]"
                  />
                  <span>Pilihan Level Pedas</span>
                </label>
              </div>
            </div>

            <div className="flex items-center gap-3 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmitForm}
                className="flex-1 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold"
              >
                Simpan Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Hapus Produk?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Menu <span className="font-semibold">{confirmDelete.name}</span> akan dihapus dari
                daftar produk warung.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProduct(confirmDelete.id);
                  setConfirmDelete(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
