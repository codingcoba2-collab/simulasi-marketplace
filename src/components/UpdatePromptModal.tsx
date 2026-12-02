import React from 'react';
import {RefreshCw, X} from 'lucide-react';
import {RemoteVersionInfo} from '../hooks/useAppUpdate';

interface UpdatePromptModalProps {
  open: boolean;
  remoteVersion: RemoteVersionInfo | null;
  isApplying: boolean;
  onUpdateNow: () => void;
  onDismiss: () => void;
}

export const UpdatePromptModal: React.FC<UpdatePromptModalProps> = ({
  open,
  remoteVersion,
  isApplying,
  onUpdateNow,
  onDismiss,
}) => {
  if (!open) return null;

  const formattedTime = remoteVersion?.builtAt
    ? new Date(remoteVersion.builtAt).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-3.5 sm:p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
              <RefreshCw
                className={`h-5 w-5 ${isApplying ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </div>
            <div>
              <h2
                id="update-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Pembaruan Aplikasi Tersedia
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {formattedTime
                  ? `Versi baru dirilis · ${formattedTime}`
                  : 'Versi terbaru sudah siap digunakan'}
                {remoteVersion?.commitSha
                  ? ` (${remoteVersion.commitSha})`
                  : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            disabled={isApplying}
            aria-label="Tutup pemberitahuan update"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
          Ada pembaruan terbaru dari server. Klik{' '}
          <strong className="text-slate-900">Update Sekarang</strong> untuk
          langsung memuat versi terbaru. Pengaturan biaya dan data karung bal
          Anda tetap tersimpan aman.
        </p>

        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            disabled={isApplying}
            className="min-h-[44px] rounded-xl sm:rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Nanti
          </button>
          <button
            type="button"
            onClick={onUpdateNow}
            disabled={isApplying}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors disabled:opacity-70"
          >
            <RefreshCw
              className={`h-4 w-4 ${isApplying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isApplying ? 'Memperbarui...' : 'Update Sekarang'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
