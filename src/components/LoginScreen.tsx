import { Lock } from 'lucide-react';
import { useState } from 'react';
import { UserAccount } from '../types/pos';

interface LoginScreenProps {
  storeName: string;
  users: UserAccount[];
  onLogin: (userId: string, pin: string) => boolean;
}

export function LoginScreen({ storeName, users, onLogin }: LoginScreenProps) {
  const [selectedUserId, setSelectedUserId] = useState(users[0]?.id || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onLogin(selectedUserId, pin);
    if (!ok) {
      setError('PIN salah. Default Pemilik Toko: 1234, Kasir: 0000.');
    } else {
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] dark:bg-[#111111] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3.5">
          <img
            src="/assets/aistudio/Ayam_b9e13248.jpg"
            alt="Logo BFC RATNA"
            className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-orange-200 dark:border-orange-900"
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{storeName}</h1>
            <p className="text-xs font-medium text-[#EA580C] dark:text-orange-400">
              POS Kasir · Sistem Kasir Offline
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Pilih Akun Kasir / Pemilik
            </label>
            <div className="space-y-2">
              {users
                .filter((u) => u.active)
                .map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserId(u.id);
                      setError('');
                    }}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      selectedUserId === u.id
                        ? 'border-[#EA580C] bg-orange-50/70 dark:bg-orange-950/40'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {u.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{u.role}</div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">PIN</span>
                  </button>
                ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Masukkan PIN
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (default: 1234)"
                className="w-full h-12 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#EA580C]"
              />
            </div>
            {error && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors"
          >
            Masuk ke POS Kasir
          </button>
        </form>
      </div>
    </div>
  );
}
