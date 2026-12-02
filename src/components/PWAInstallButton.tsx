import React, {useState} from 'react';
import {Download, Smartphone} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-lg border border-teal-700 bg-teal-50/70 px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-100/70 transition-colors"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Pasang Aplikasi di HP / Layar Utama</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>Cara Pasang di iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 className="text-base font-bold text-slate-900">
                Pasang di Layar Utama iPhone
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-slate-600 list-decimal list-inside">
                <li>
                  Ketuk tombol <strong className="text-slate-900">Bagikan (Share)</strong> di toolbar Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih{' '}
                  <strong className="text-slate-900">Tambahkan ke Layar Utama</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-teal-700 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
