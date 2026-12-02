import React, {useState} from 'react';
import {Check, RotateCcw, Save} from 'lucide-react';
import {
  CalculationModel,
  CostSettings,
  DEFAULT_COST_SETTINGS,
} from '../types/simulator';
import {formatIDR, formatPercent} from '../utils/calculator';
import {NumericInput} from './NumericInput';

interface SettingsPageProps {
  settings: CostSettings;
  model: CalculationModel;
  onSave: (newSettings: CostSettings, newModel: CalculationModel) => void;
  onBack: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  model,
  onSave,
  onBack,
}) => {
  const [draft, setDraft] = useState<CostSettings>(settings);
  const [draftModel, setDraftModel] = useState<CalculationModel>(model);
  const [savedNotice, setSavedNotice] = useState(false);

  const updateField = <K extends keyof CostSettings>(
    key: K,
    value: CostSettings[K]
  ) => {
    setDraft((prev) => ({...prev, [key]: value}));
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

  const totalFixedPerShift = draft.iklan + draft.gajiPokok;
  const totalFixedUnitFee =
    draft.biayaLayanan + draft.hpp + draft.insentif;

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8">
      <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Konfigurasi Komponen Biaya · Halaman Pengaturan
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Pengaturan Parameter Biaya & Rumus
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Atur komponen biaya tetap per shift, biaya variabel per produk,
            persentase potongan marketplace, serta metode kalkulasi yang dipakai
            di halaman beranda.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 pt-2 md:pt-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Contoh Awal</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveAndReturn} className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left column: Structured Parameter Table */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan & Kembali ke Beranda</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveOnly}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Simpan Saja
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </main>
  );
};
