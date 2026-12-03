import { Check, Moon, Save, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { StoreSettings } from '../types/pos';

interface SettingsViewProps {
  settings: StoreSettings;
  onSaveSettings: (next: Partial<StoreSettings>) => void;
}

export function SettingsView({ settings, onSaveSettings }: SettingsViewProps) {
  const [form, setForm] = useState<StoreSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = () => {
    onSaveSettings(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Pengaturan Toko &amp; Printer
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Atur profil bisnis, konfigurasi struk, dan preferensi tampilan
        </p>
      </div>

      {/* Profil Toko (matching Screenshot 7 outlined floating label style) */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Profil Toko</h2>

        <div className="space-y-4">
          <div className="relative">
            <label className="absolute -top-2.5 left-3 px-1.5 bg-white dark:bg-[#1A1A1A] text-xs font-medium text-slate-500 dark:text-slate-400">
              Nama Toko
            </label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full h-13 px-4 rounded-xl bg-transparent border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div className="relative">
            <label className="absolute -top-2.5 left-3 px-1.5 bg-white dark:bg-[#1A1A1A] text-xs font-medium text-slate-500 dark:text-slate-400">
              Alamat Toko
            </label>
            <input
              type="text"
              value={form.storeAddress}
              onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
              className="w-full h-13 px-4 rounded-xl bg-transparent border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div className="relative">
            <label className="absolute -top-2.5 left-3 px-1.5 bg-white dark:bg-[#1A1A1A] text-xs font-medium text-slate-500 dark:text-slate-400">
              Nomor Telepon / WA
            </label>
            <input
              type="text"
              value={form.storePhone}
              onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
              className="w-full h-13 px-4 rounded-xl bg-transparent border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-[#EA580C]"
            />
          </div>
        </div>
      </section>

      {/* Konfigurasi Struk & Kasir */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Konfigurasi Struk &amp; Kasir
        </h2>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Lebar Kertas Printer Thermal:
          </span>
          <div className="flex items-center gap-2.5">
            {(['58mm', '80mm'] as const).map((w) => {
              const active = form.paperWidth === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setForm({ ...form, paperWidth: w })}
                  className={`min-h-[42px] px-5 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {w}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <label className="absolute -top-2.5 left-3 px-1.5 bg-white dark:bg-[#1A1A1A] text-xs font-medium text-slate-500 dark:text-slate-400">
            Persentase Pajak Default (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={form.defaultTaxPercent}
            onChange={(e) =>
              setForm({ ...form, defaultTaxPercent: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-full h-13 px-4 rounded-xl bg-transparent border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        <div className="relative">
          <label className="absolute -top-2.5 left-3 px-1.5 bg-white dark:bg-[#1A1A1A] text-xs font-medium text-slate-500 dark:text-slate-400">
            Catatan Kaki Struk (Footer)
          </label>
          <textarea
            rows={3}
            value={form.receiptFooter}
            onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
            className="w-full p-4 rounded-xl bg-transparent border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C] resize-none"
          />
        </div>
      </section>

      {/* Preferensi Tampilan */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200/80 dark:border-slate-800 p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Mode Tampilan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pilih tema Terang atau Gelap untuk kenyamanan kasir
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const nextDark = !form.darkMode;
            setForm({ ...form, darkMode: nextDark });
            onSaveSettings({ darkMode: nextDark });
          }}
          className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2 shrink-0"
        >
          {form.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          <span>{form.darkMode ? 'Mode Gelap' : 'Mode Terang'}</span>
        </button>
      </section>

      {/* Save Button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="min-h-[48px] px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors"
        >
          {savedToast ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{savedToast ? 'Pengaturan Tersimpan' : 'Simpan Pengaturan'}</span>
        </button>
      </div>
    </div>
  );
}
