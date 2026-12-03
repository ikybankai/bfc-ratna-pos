import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CUSTOMERS,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
  DEFAULT_USERS,
  createInitialStockLogs,
  createInitialTransactions,
} from '../data/seed';
import {
  CartItem,
  Category,
  Customer,
  PaymentMethod,
  PosBackupData,
  Product,
  StockLog,
  StoreSettings,
  Transaction,
  UserAccount,
} from '../types/pos';
import { generateId, generateInvoiceNumber } from '../utils/format';

const STORAGE_KEYS = {
  SETTINGS: 'bfc_ratna_settings_v1',
  CATEGORIES: 'bfc_ratna_categories_v1',
  PRODUCTS: 'bfc_ratna_products_v1',
  TRANSACTIONS: 'bfc_ratna_transactions_v1',
  CUSTOMERS: 'bfc_ratna_customers_v1',
  USERS: 'bfc_ratna_users_v1',
  ACTIVE_USER_ID: 'bfc_ratna_active_user_v1',
  STOCK_LOGS: 'bfc_ratna_stock_logs_v1',
};

function readStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export function usePosStore() {
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStorage(STORAGE_KEYS.SETTINGS, () => DEFAULT_SETTINGS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage(STORAGE_KEYS.CATEGORIES, () => DEFAULT_CATEGORIES)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.PRODUCTS, () => DEFAULT_PRODUCTS)
  );
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    readStorage(STORAGE_KEYS.TRANSACTIONS, createInitialTransactions)
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    readStorage(STORAGE_KEYS.CUSTOMERS, () => DEFAULT_CUSTOMERS)
  );
  const [users, setUsers] = useState<UserAccount[]>(() =>
    readStorage(STORAGE_KEYS.USERS, () => DEFAULT_USERS)
  );
  const [activeUserId, setActiveUserId] = useState<string | null>(() =>
    readStorage(STORAGE_KEYS.ACTIVE_USER_ID, () => DEFAULT_USERS[0].id)
  );
  const [stockLogs, setStockLogs] = useState<StockLog[]>(() =>
    readStorage(STORAGE_KEYS.STOCK_LOGS, createInitialStockLogs)
  );

  const [cart, setCart] = useState<CartItem[]>([]);

  // Persist changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, JSON.stringify(activeUserId));
  }, [activeUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STOCK_LOGS, JSON.stringify(stockLogs));
  }, [stockLogs]);

  // Apply dark mode class cleanly on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const activeUser = users.find((u) => u.id === activeUserId) ?? null;

  const toggleDarkMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const updateSettings = useCallback((next: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  }, []);

  // Cart operations
  const addToCart = useCallback(
    (product: Product, spiceLevel = 'Level 2', note = '') => {
      if (!product.active || product.stock <= 0) return;
      const effectiveSpice = product.spiceLevels ? spiceLevel : '';
      const key = `${product.id}__${effectiveSpice}__${note.trim()}`;

      setCart((prev) => {
        const totalInCartForProduct = prev
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);

        if (totalInCartForProduct >= product.stock) {
          return prev;
        }

        const existing = prev.find((item) => item.cartKey === key);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === key ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          ...prev,
          {
            cartKey: key,
            productId: product.id,
            name: product.name,
            unit: product.unit,
            costPrice: product.costPrice,
            sellPrice: product.sellPrice,
            quantity: 1,
            spiceLevel: effectiveSpice || undefined,
            note: note.trim() || undefined,
            image: product.image,
          },
        ];
      });
    },
    []
  );

  const updateCartQty = useCallback(
    (cartKey: string, delta: number) => {
      setCart((prev) => {
        const target = prev.find((i) => i.cartKey === cartKey);
        if (!target) return prev;
        const prod = products.find((p) => p.id === target.productId);
        const maxStock = prod ? prod.stock : 9999;
        const otherQty = prev
          .filter((i) => i.productId === target.productId && i.cartKey !== cartKey)
          .reduce((sum, i) => sum + i.quantity, 0);

        const nextQty = target.quantity + delta;
        if (nextQty <= 0) {
          return prev.filter((i) => i.cartKey !== cartKey);
        }
        if (nextQty + otherQty > maxStock) {
          return prev;
        }
        return prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity: nextQty } : i));
      });
    },
    [products]
  );

  const updateCartItemMeta = useCallback(
    (cartKey: string, spiceLevel?: string, note?: string) => {
      setCart((prev) =>
        prev.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                spiceLevel: spiceLevel || undefined,
                note: note?.trim() || undefined,
              }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Checkout
  const completeCheckout = useCallback(
    (params: {
      paymentMethod: PaymentMethod;
      cashReceived: number;
      discount: number;
      customerId?: string;
      customerName?: string;
      notes?: string;
    }): Transaction | null => {
      if (cart.length === 0) return null;

      const nowIso = new Date().toISOString();
      const subtotal = cart.reduce((sum, item) => sum + item.sellPrice * item.quantity, 0);
      const safeDiscount = Math.max(0, Math.min(params.discount, subtotal));
      const afterDiscount = subtotal - safeDiscount;
      const taxPercent = settings.defaultTaxPercent || 0;
      const taxAmount = Math.round((afterDiscount * taxPercent) / 100);
      const total = afterDiscount + taxAmount;
      const totalCost = cart.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);
      const estimatedProfit = afterDiscount - totalCost;
      const cashReceived =
        params.paymentMethod === 'Cash' ? Math.max(total, params.cashReceived) : total;
      const changeAmount = params.paymentMethod === 'Cash' ? Math.max(0, cashReceived - total) : 0;

      const invoiceNo = generateInvoiceNumber();
      const actor = activeUser?.name || 'Pemilik Toko';

      const newTx: Transaction = {
        id: generateId('trx'),
        invoiceNo,
        createdAt: nowIso,
        cashierName: actor,
        customerId: params.customerId,
        customerName: params.customerName?.trim() || 'Pelanggan Umum',
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          unit: item.unit,
          costPrice: item.costPrice,
          sellPrice: item.sellPrice,
          quantity: item.quantity,
          spiceLevel: item.spiceLevel,
          note: item.note,
          subtotal: item.sellPrice * item.quantity,
        })),
        subtotal,
        discount: safeDiscount,
        taxPercent,
        taxAmount,
        total,
        estimatedProfit,
        paymentMethod: params.paymentMethod,
        cashReceived,
        changeAmount,
        status: 'COMPLETED',
        notes: params.notes?.trim() || undefined,
      };

      // Deduct stock and write stock logs
      const newLogs: StockLog[] = [];
      setProducts((prev) =>
        prev.map((prod) => {
          const soldQty = cart
            .filter((c) => c.productId === prod.id)
            .reduce((sum, c) => sum + c.quantity, 0);
          if (soldQty === 0) return prod;
          const nextStock = Math.max(0, prod.stock - soldQty);
          newLogs.push({
            id: generateId('log'),
            productId: prod.id,
            productName: prod.name,
            type: 'SALE',
            delta: -soldQty,
            stockAfter: nextStock,
            reason: `Penjualan ${invoiceNo}`,
            actor,
            createdAt: nowIso,
          });
          return { ...prod, stock: nextStock };
        })
      );

      setStockLogs((prev) => [...newLogs, ...prev]);
      setTransactions((prev) => [newTx, ...prev]);
      setCart([]);
      return newTx;
    },
    [cart, settings.defaultTaxPercent, activeUser]
  );

  // Cancel / Void Transaction
  const cancelTransaction = useCallback(
    (transactionId: string) => {
      const target = transactions.find((t) => t.id === transactionId);
      if (!target || target.status === 'CANCELLED') return;

      const nowIso = new Date().toISOString();
      const actor = activeUser?.name || 'Pemilik Toko';
      const restoreLogs: StockLog[] = [];

      setProducts((prev) =>
        prev.map((prod) => {
          const soldQty = target.items
            .filter((item) => item.productId === prod.id)
            .reduce((sum, item) => sum + item.quantity, 0);
          if (soldQty === 0) return prod;
          const nextStock = prod.stock + soldQty;
          restoreLogs.push({
            id: generateId('log'),
            productId: prod.id,
            productName: prod.name,
            type: 'VOID',
            delta: soldQty,
            stockAfter: nextStock,
            reason: `Pembatalan ${target.invoiceNo}`,
            actor,
            createdAt: nowIso,
          });
          return { ...prod, stock: nextStock };
        })
      );

      setStockLogs((prev) => [...restoreLogs, ...prev]);
      setTransactions((prev) =>
        prev.map((t) => (t.id === transactionId ? { ...t, status: 'CANCELLED' } : t))
      );
    },
    [transactions, activeUser]
  );

  // Product CRUD
  const saveProduct = useCallback(
    (data: Omit<Product, 'id'> & { id?: string }) => {
      const actor = activeUser?.name || 'Pemilik Toko';
      const nowIso = new Date().toISOString();
      if (data.id) {
        setProducts((prev) =>
          prev.map((p) => (p.id === data.id ? { ...p, ...data, id: p.id } : p))
        );
      } else {
        const newProd: Product = {
          ...data,
          id: generateId('prod'),
        };
        setProducts((prev) => [newProd, ...prev]);
        setStockLogs((prev) => [
          {
            id: generateId('log'),
            productId: newProd.id,
            productName: newProd.name,
            type: 'IN',
            delta: newProd.stock,
            stockAfter: newProd.stock,
            reason: 'Produk baru ditambahkan',
            actor,
            createdAt: nowIso,
          },
          ...prev,
        ]);
      }
    },
    [activeUser]
  );

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
  }, []);

  // Stock adjustment
  const adjustStock = useCallback(
    (productId: string, type: 'IN' | 'OUT' | 'ADJUST', quantity: number, reason: string) => {
      const actor = activeUser?.name || 'Pemilik Toko';
      const nowIso = new Date().toISOString();

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          let nextStock = p.stock;
          let delta = 0;
          if (type === 'IN') {
            delta = Math.abs(quantity);
            nextStock = p.stock + delta;
          } else if (type === 'OUT') {
            delta = -Math.min(p.stock, Math.abs(quantity));
            nextStock = Math.max(0, p.stock + delta);
          } else {
            nextStock = Math.max(0, quantity);
            delta = nextStock - p.stock;
          }

          setStockLogs((logs) => [
            {
              id: generateId('log'),
              productId: p.id,
              productName: p.name,
              type,
              delta,
              stockAfter: nextStock,
              reason: reason.trim() || 'Penyesuaian stok',
              actor,
              createdAt: nowIso,
            },
            ...logs,
          ]);
          return { ...p, stock: nextStock };
        })
      );
    },
    [activeUser]
  );

  // Price update
  const updateProductPrices = useCallback(
    (productId: string, costPrice: number, sellPrice: number) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, costPrice, sellPrice } : p))
      );
    },
    []
  );

  // Category CRUD
  const addCategory = useCallback((name: string, description = '') => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCategories((prev) => {
      if (prev.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) return prev;
      return [...prev, { id: generateId('cat'), name: trimmed, description }];
    });
  }, []);

  const updateCategory = useCallback(
    (id: string, name: string, description = '') => {
      const old = categories.find((c) => c.id === id);
      if (!old) return;
      const trimmed = name.trim();
      if (!trimmed) return;
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name: trimmed, description } : c))
      );
      if (old.name !== trimmed) {
        setProducts((prev) =>
          prev.map((p) => (p.category === old.name ? { ...p, category: trimmed } : p))
        );
      }
    },
    [categories]
  );

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // Customer CRUD
  const saveCustomer = useCallback((data: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => {
    if (data.id) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === data.id ? { ...c, ...data, id: c.id } : c))
      );
    } else {
      setCustomers((prev) => [
        {
          id: generateId('cust'),
          name: data.name,
          phone: data.phone,
          address: data.address,
          notes: data.notes,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // User CRUD & Auth
  const saveUser = useCallback((data: Omit<UserAccount, 'id'> & { id?: string }) => {
    if (data.id) {
      setUsers((prev) =>
        prev.map((u) => (u.id === data.id ? { ...u, ...data, id: u.id } : u))
      );
    } else {
      setUsers((prev) => [
        ...prev,
        {
          id: generateId('usr'),
          name: data.name,
          role: data.role,
          pin: data.pin,
          active: data.active,
        },
      ]);
    }
  }, []);

  const deleteUser = useCallback(
    (id: string) => {
      if (users.length <= 1 || id === activeUserId) return;
      setUsers((prev) => prev.filter((u) => u.id !== id));
    },
    [users.length, activeUserId]
  );

  const loginWithPin = useCallback(
    (userId: string, pin: string): boolean => {
      const found = users.find((u) => u.id === userId && u.active);
      if (!found) return false;
      if (found.pin === pin) {
        setActiveUserId(found.id);
        return true;
      }
      return false;
    },
    [users]
  );

  const logout = useCallback(() => {
    setActiveUserId(null);
  }, []);

  // Backup & Restore
  const exportBackup = useCallback((): PosBackupData => {
    return {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      settings,
      categories,
      products,
      transactions,
      customers,
      users,
      stockLogs,
    };
  }, [settings, categories, products, transactions, customers, users, stockLogs]);

  const importBackup = useCallback((data: PosBackupData): boolean => {
    if (!data || !Array.isArray(data.products) || !Array.isArray(data.transactions)) {
      return false;
    }
    if (data.settings) setSettings(data.settings);
    if (Array.isArray(data.categories)) setCategories(data.categories);
    setProducts(data.products);
    setTransactions(data.transactions);
    if (Array.isArray(data.customers)) setCustomers(data.customers);
    if (Array.isArray(data.users) && data.users.length > 0) {
      setUsers(data.users);
      setActiveUserId(data.users[0].id);
    }
    if (Array.isArray(data.stockLogs)) setStockLogs(data.stockLogs);
    setCart([]);
    return true;
  }, []);

  const resetToDemo = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setCategories(DEFAULT_CATEGORIES);
    setProducts(DEFAULT_PRODUCTS);
    setTransactions(createInitialTransactions());
    setCustomers(DEFAULT_CUSTOMERS);
    setUsers(DEFAULT_USERS);
    setActiveUserId(DEFAULT_USERS[0].id);
    setStockLogs(createInitialStockLogs());
    setCart([]);
  }, []);

  return {
    settings,
    categories,
    products,
    transactions,
    customers,
    users,
    activeUser,
    stockLogs,
    cart,
    toggleDarkMode,
    updateSettings,
    addToCart,
    updateCartQty,
    updateCartItemMeta,
    removeFromCart,
    clearCart,
    completeCheckout,
    cancelTransaction,
    saveProduct,
    deleteProduct,
    adjustStock,
    updateProductPrices,
    addCategory,
    updateCategory,
    deleteCategory,
    saveCustomer,
    deleteCustomer,
    saveUser,
    deleteUser,
    loginWithPin,
    logout,
    exportBackup,
    importBackup,
    resetToDemo,
  };
}
