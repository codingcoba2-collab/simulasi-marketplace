import React, {useState} from 'react';
import {Check, RefreshCw, RotateCcw, Save, Wifi, WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {
  CalculationModel,
  CostSettings,
  DEFAULT_COST_SETTINGS,
} from '../types/simulator';
import {
  formatIDR,
  formatNumber,
  formatPercent,
  resolveEffectiveHpp,
} from '../utils/calculator';
import {NumericInput} from './NumericInput';
import {PWAInstallButton} from './PWAInstallButton';

interface AppBuildInfo {
  buildId: string;
  builtAt: string;
  commitSha: string | null;
}

interface SettingsPageProps {
  settings: CostSettings;
  model: CalculationModel;
  onSave: (newSettings: CostSettings, newModel: CalculationModel) => void;
  onBack: () => void;
  isCheckingUpdate?: boolean;
  updateAvailable?: boolean;
  currentBuild?: AppBuildInfo;
  onCheckUpdate?: () => Promise<boolean>;
  onOpenUpdatePrompt?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  model,
  onSave,
  onBack,
  isCheckingUpdate = false,
  updateAvailable = false,
  currentBuild,
  onCheckUpdate,
  onOpenUpdatePrompt,
}) => {
  const [draft, setDraft] = useState<CostSettings>(settings);
  const [draftModel, setDraftModel] = useState<CalculationModel>(model);
  const [savedNotice, setSavedNotice] = useState(false);
  const [checkResultMessage, setCheckResultMessage] = useState<string | null>(
    null
  );
  const isOnline = useOnlineStatus();

  const updateField = <K extends keyof CostSettings>(
    key: K,
    value: CostSettings[K]
  ) => {
    setDraft((prev) => {
      const next = {...prev, [key]: value};
      if (
        next.hppMode === 'bal' &&
        (key === 'hargaModalBal' ||
          key === 'totalBarangBal' ||
          key === 'hppMode')
      ) {
        const qty = Math.max(1, next.totalBarangBal || 1);
        next.hpp = Math.round(Math.max(0, next.hargaModalBal) / qty);
      }
      return next;
    });
    setSavedNotice(false);
  };

  const handleSaveAndReturn = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft, draftModel);
    onBack();
  };

  const handleSaveOnly = () => {
    onSave(draft, draftModel);
    setSavedNotice(true);
  };

  const handleReset = () => {
    setDraft(DEFAULT_COST_SETTINGS);
    setDraftModel('marketplace_realistis');
    setSavedNotice(false);
  };

  const handleManualUpdateCheck = async () => {
    if (!onCheckUpdate) return;
    setCheckResultMessage(null);
    const found = await onCheckUpdate();
    if (found) {
      onOpenUpdatePrompt?.();
      setCheckResultMessage('Versi baru ditemukan dan siap dipasang.');
    } else {
      setCheckResultMessage('Aplikasi sudah menggunakan versi terbaru.');
    }
  };

  const formattedBuildTime = currentBuild?.builtAt
    ? new Date(currentBuild.builtAt).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const effectiveHpp = resolveEffectiveHpp(draft);
  const totalFixedPerShift = draft.iklan + draft.gajiPokok;
  const totalFixedUnitFee =
    draft.biayaLayanan + effectiveHpp + draft.insentif;

  return (
    <main className="mx-auto max-w-[1040px] px-3.5 sm:px-6 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-5 sm:pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Konfigurasi Komponen Biaya · Halaman Pengaturan
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Pengaturan Parameter Biaya & Rumus
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-slate-600">
            Atur komponen biaya tetap per shift, biaya variabel per produk,
            persentase potongan marketplace, serta metode kalkulasi yang dipakai
            di halaman beranda.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 pt-1 md:pt-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl sm:rounded-md border border-slate-300 bg-white px-4 min-h-[44px] text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Contoh Awal</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveAndReturn} className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12 items-start">
        {/* Left column: Structured Parameter Table */}
        <section className="lg:col-span-8 rounded-2xl sm:rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Daftar Komponen Biaya Operasional
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Semua nilai tersimpan otomatis di browser setelah Anda klik simpan.
              </p>
            </div>
          </div>

          <div>
            <table className="w-full text-left border-collapse block md:table">
              <thead className="hidden md:table-header-group">
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Komponen Biaya</th>
                  <th className="py-3 px-4">Basis Pembebanan</th>
                  <th className="py-3 px-6 w-[260px] text-right">Nilai Input</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm block md:table-row-group">
                <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                  <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                    <label
                      htmlFor="setting-return"
                      className="font-medium text-slate-900 block"
                    >
                      Estimasi Return
                    </label>
                    <span className="text-xs text-slate-500">
                      Persentase pesanan batal / dikembalikan pembeli
                    </span>
                  </td>
                  <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                    % dari pesanan masuk
                  </td>
                  <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                    <NumericInput
                      id="setting-return"
                      value={draft.estimasiReturnPct}
                      onChange={(val) => updateField('estimasiReturnPct', val)}
                      suffix="%"
                      min={0}
                      max={95}
                      step={0.5}
                      allowDecimal
                      ariaLabel="Estimasi Return dalam persen"
                    />
                  </td>
                </tr>

                <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                  <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                    <label
                      htmlFor="setting-admin"
                      className="font-medium text-slate-900 block"
                    >
                      Biaya Admin Marketplace
                    </label>
                    <span className="text-xs text-slate-500">
                      Komisi platform / program gratis ongkir / afiliasi
                    </span>
                  </td>
                  <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                    % dari harga jual
                  </td>
                  <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                    <NumericInput
                      id="setting-admin"
                      value={draft.biayaAdminPct}
                      onChange={(val) => updateField('biayaAdminPct', val)}
                      suffix="%"
                      min={0}
                      max={95}
                      step={0.5}
                      allowDecimal
                      ariaLabel="Biaya Admin dalam persen"
                    />
                  </td>
                </tr>

                <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                  <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                    <label
                      htmlFor="setting-layanan"
                      className="font-medium text-slate-900 block"
                    >
                      Biaya Layanan
                    </label>
                    <span className="text-xs text-slate-500">
                      Biaya proses pesanan tetap per item / transaksi
                    </span>
                  </td>
                  <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                    Rupiah / pcs
                  </td>
                  <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                    <NumericInput
                      id="setting-layanan"
                      value={draft.biayaLayanan}
                      onChange={(val) => updateField('biayaLayanan', val)}
                      prefix="Rp"
                      min={0}
                      step={50}
                      ariaLabel="Biaya Layanan per pcs"
                    />
                  </td>
                </tr>

                {/* Mode HPP: Karung Bal vs Manual */}
                <tr className="block md:table-row bg-slate-50/60">
                  <td colSpan={3} className="px-5 py-3.5 md:px-6 block md:table-cell">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-slate-900 text-sm block">
                          HPP / Modal Barang (Sistem Karung Bal)
                        </span>
                        <span className="text-xs text-slate-500">
                          Hitung HPP otomatis dari Harga Modal Bal ÷ Total Barang dalam bal
                        </span>
                      </div>
                      <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
                        <button
                          type="button"
                          onClick={() => updateField('hppMode', 'bal')}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            draft.hppMode === 'bal'
                              ? 'bg-white text-teal-800 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Karung Bal
                        </button>
                        <button
                          type="button"
                          onClick={() => updateField('hppMode', 'manual')}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            draft.hppMode === 'manual'
                              ? 'bg-white text-teal-800 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Manual / pcs
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>

                {draft.hppMode === 'bal' ? (
                  <>
                    <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                      <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                        <label
                          htmlFor="setting-modal-bal"
                          className="font-medium text-slate-900 block"
                        >
                          Harga Modal Bal
                        </label>
                        <span className="text-xs text-slate-500">
                          Harga beli 1 karung bal (termasuk ongkir bal jika ada)
                        </span>
                      </td>
                      <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                        Rupiah / bal
                      </td>
                      <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                        <NumericInput
                          id="setting-modal-bal"
                          value={draft.hargaModalBal}
                          onChange={(val) => updateField('hargaModalBal', val)}
                          prefix="Rp"
                          min={0}
                          step={50000}
                          ariaLabel="Harga Modal Bal"
                        />
                      </td>
                    </tr>

                    <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                      <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                        <label
                          htmlFor="setting-total-barang-bal"
                          className="font-medium text-slate-900 block"
                        >
                          Total Barang dalam 1 Bal
                        </label>
                        <span className="text-xs text-slate-500">
                          Jumlah pcs barang layak jual dari 1 karung bal
                        </span>
                      </td>
                      <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                        pcs / bal
                      </td>
                      <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                        <NumericInput
                          id="setting-total-barang-bal"
                          value={draft.totalBarangBal}
                          onChange={(val) =>
                            updateField('totalBarangBal', Math.max(1, val))
                          }
                          suffix="pcs"
                          min={1}
                          step={5}
                          ariaLabel="Total Barang dalam 1 Bal"
                        />
                      </td>
                    </tr>

                    <tr className="block md:table-row bg-teal-50/40">
                      <td colSpan={3} className="px-5 py-3 md:px-6 block md:table-cell">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-slate-600">
                            HPP otomatis per pcs ({formatIDR(draft.hargaModalBal)} ÷{' '}
                            {formatNumber(Math.max(1, draft.totalBarangBal), 0)} pcs):
                          </span>
                          <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                            {formatIDR(effectiveHpp)} / pcs
                          </span>
                        </div>
                      </td>
                    </tr>
                  </>
                ) : (
                  <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                    <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                      <label
                        htmlFor="setting-hpp"
                        className="font-medium text-slate-900 block"
                      >
                        HPP (Harga Pokok Penjualan)
                      </label>
                      <span className="text-xs text-slate-500">
                        Modal beli / produksi barang per unit
                      </span>
                    </td>
                    <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                      Rupiah / pcs
                    </td>
                    <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                      <NumericInput
                        id="setting-hpp"
                        value={draft.hpp}
                        onChange={(val) => updateField('hpp', val)}
                        prefix="Rp"
                        min={0}
                        step={500}
                        ariaLabel="HPP per pcs"
                      />
                    </td>
                  </tr>
                )}

                <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                  <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                    <label
                      htmlFor="setting-insentif"
                      className="font-medium text-slate-900 block"
                    >
                      Insentif Penjualan
                    </label>
                    <span className="text-xs text-slate-500">
                      Bonus komisi host live / admin untuk setiap pcs terjual
                    </span>
                  </td>
                  <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                    Rupiah / pcs
                  </td>
                  <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                    <NumericInput
                      id="setting-insentif"
                      value={draft.insentif}
                      onChange={(val) => updateField('insentif', val)}
                      prefix="Rp"
                      min={0}
                      step={250}
                      ariaLabel="Insentif per pcs"
                    />
                  </td>
                </tr>

                <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                  <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                    <label
                      htmlFor="setting-gaji"
                      className="font-medium text-slate-900 block"
                    >
                      Gaji Pokok
                    </label>
                    <span className="text-xs text-slate-500">
                      Upah tetap operasional / host per 1 shift
                    </span>
                  </td>
                  <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                    Rupiah / shift
                  </td>
                  <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                    <NumericInput
                      id="setting-gaji"
                      value={draft.gajiPokok}
                      onChange={(val) => updateField('gajiPokok', val)}
                      prefix="Rp"
                      min={0}
                      step={5000}
                      ariaLabel="Gaji Pokok per shift"
                    />
                  </td>
                </tr>

                <tr className="block md:table-row hover:bg-slate-50/60 transition-colors">
                  <td className="pt-4 pb-1.5 px-5 md:py-4 md:px-6 block md:table-cell align-middle">
                    <label
                      htmlFor="setting-iklan"
                      className="font-medium text-slate-900 block"
                    >
                      Saldo Iklan
                    </label>
                    <span className="text-xs text-slate-500">
                      Anggaran iklan (ads) yang dialokasikan per 1 shift
                    </span>
                  </td>
                  <td className="px-5 pb-2 md:py-4 md:px-4 text-xs text-slate-600 whitespace-nowrap block md:table-cell align-middle">
                    Rupiah / shift
                  </td>
                  <td className="pb-4 px-5 md:py-4 md:px-6 md:w-[260px] block md:table-cell align-middle">
                    <NumericInput
                      id="setting-iklan"
                      value={draft.iklan}
                      onChange={(val) => updateField('iklan', val)}
                      prefix="Rp"
                      min={0}
                      step={5000}
                      ariaLabel="Saldo Iklan per shift"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Right column: Calculation Method & Save Actions */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Metode Perhitungan Rumus
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Pilih bagaimana sistem memperlakukan potongan return dan biaya admin.
            </p>

            <div className="mt-4 space-y-3">
              <label
                className={`block cursor-pointer rounded-md border p-3.5 transition-colors ${
                  draftModel === 'marketplace_realistis'
                    ? 'border-teal-700 bg-teal-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="calc-model"
                    checked={draftModel === 'marketplace_realistis'}
                    onChange={() => {
                      setDraftModel('marketplace_realistis');
                      setSavedNotice(false);
                    }}
                    className="mt-0.5 h-4 w-4 text-teal-700 focus:ring-teal-700"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Realistis Marketplace (Direkomendasikan)
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      Barang return ({formatPercent(draft.estimasiReturnPct, 0)})
                      tidak cair menjadi omzet, tapi HPP kembali ke stok dan
                      tidak kena admin. Iklan & gaji tetap ditanggung penuh.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block cursor-pointer rounded-md border p-3.5 transition-colors ${
                  draftModel === 'bruto_flat'
                    ? 'border-teal-700 bg-teal-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="calc-model"
                    checked={draftModel === 'bruto_flat'}
                    onChange={() => {
                      setDraftModel('bruto_flat');
                      setSavedNotice(false);
                    }}
                    className="mt-0.5 h-4 w-4 text-teal-700 focus:ring-teal-700"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Potongan Bruto Sejajar
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      Return ({formatPercent(draft.estimasiReturnPct, 0)}) dan
                      Admin ({formatPercent(draft.biayaAdminPct, 0)}) sama-sama
                      dipotong dari Harga Jual penuh. HPP tetap dihitung.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block cursor-pointer rounded-md border p-3.5 transition-colors ${
                  draftModel === 'sequential_awal'
                    ? 'border-teal-700 bg-teal-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="calc-model"
                    checked={draftModel === 'sequential_awal'}
                    onChange={() => {
                      setDraftModel('sequential_awal');
                      setSavedNotice(false);
                    }}
                    className="mt-0.5 h-4 w-4 text-teal-700 focus:ring-teal-700"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Rumus Sequential Awal
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      Harga jual dipotong return dulu, baru sisanya dipotong
                      admin (menghasilkan Rp 9.300/pcs pada contoh awal).
                    </p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Summary & Action Box */}
          <div className="rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Ringkasan Beban Aktif
            </h3>
            <dl className="space-y-2.5 text-sm border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Biaya Tetap / Shift</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatIDR(totalFixedPerShift)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Biaya Variabel Tetap / pcs</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatIDR(totalFixedUnitFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Total Potongan Persen</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPercent(draft.estimasiReturnPct, 1)} +{' '}
                  {formatPercent(draft.biayaAdminPct, 1)}
                </dd>
              </div>
            </dl>

            {savedNotice && (
              <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Pengaturan berhasil disimpan.</span>
              </div>
            )}

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan & Kembali ke Beranda</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveOnly}
                  className="min-h-[44px] rounded-xl sm:rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Simpan Saja
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[44px] rounded-xl sm:rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>

          {/* Aplikasi Online & Pembaruan */}
          <div className="rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Aplikasi Online & Pembaruan
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pembaruan otomatis terdeteksi dalam beberapa detik setelah perubahan dirilis ke server.
                </p>
              </div>
            </div>

            <dl className="space-y-2 text-xs border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-600">Status Koneksi</dt>
                <dd
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isOnline ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {isOnline ? (
                    <>
                      <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Terhubung Online</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mode Offline</span>
                    </>
                  )}
                </dd>
              </div>
              {formattedBuildTime && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">Versi Terpasang</dt>
                  <dd className="font-mono text-slate-800 tabular-nums">
                    {formattedBuildTime}
                    {currentBuild?.commitSha ? ` · ${currentBuild.commitSha}` : ''}
                  </dd>
                </div>
              )}
            </dl>

            {checkResultMessage && (
              <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                {checkResultMessage}
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              {updateAvailable && onOpenUpdatePrompt && (
                <button
                  type="button"
                  onClick={onOpenUpdatePrompt}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Update Tersedia — Pasang Sekarang</span>
                </button>
              )}

              {onCheckUpdate && (
                <button
                  type="button"
                  onClick={() => void handleManualUpdateCheck()}
                  disabled={isCheckingUpdate || !isOnline}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isCheckingUpdate ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isCheckingUpdate ? 'Memeriksa Server...' : 'Cek Pembaruan'}
                  </span>
                </button>
              )}

              <PWAInstallButton />
            </div>
          </div>
        </aside>
      </form>
    </main>
  );
};
