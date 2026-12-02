import React from 'react';
import {ArrowLeft, Settings} from 'lucide-react';

export type ActivePage = 'home' | 'audit' | 'settings';

interface TopBarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

export const TopBar: React.FC<TopBarProps> = ({activePage, onNavigate}) => {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-8 px-5 sm:px-6 py-3.5">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
        >
          Kalkulasi Shift
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden sm:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activePage === 'home'
                ? 'border-teal-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Simulasi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('audit')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activePage === 'audit'
                ? 'border-teal-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Cara Hitung
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activePage === 'settings'
                ? 'border-teal-700 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Pengaturan Biaya
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {activePage === 'settings' ? (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>Setting</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
