import React, {useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  XCircle,
} from 'lucide-react';
import {
  CalculationTarget,
  CostSettings,
  SimulationResult,
  SimulatorInputs,
} from '../types/simulator';
import {
  formatIDR,
  formatNumber,
  formatPercent,
} from '../utils/calculator';
import {NumericInput} from './NumericInput';

interface SimulatorHomeProps {
  inputs: SimulatorInputs;
  settings: CostSettings;
  result: SimulationResult;
  onUpdateInputs: (patch: Partial<SimulatorInputs>) => void;
  onOpenSettings: () => void;
}

const TARGET_OPTIONS: {id: CalculationTarget; label: string}[] = [
  {id: 'omzet', label: 'Total Omzet'},
  {id: 'harga_jual', label: 'Harga Jual / pcs'},
  {id: 'barang_terjual', label: 'Terjual / Shift'},
  {id: 'keuntungan', label: 'Keuntungan'},
];

export const SimulatorHome: React.FC<SimulatorHomeProps> = ({
  inputs,
  settings,
  result,
  onUpdateInputs,
  onOpenSettings,
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const renderPrimaryResult = () => {
    if (!result.valid) {
      return (
        <div>
          <p className="text-xs font-semibold text-red-700">
            Perhitungan Tidak Valid
          </p>
          <p className="mt-2 text-sm text-red-700 leading-relaxed">
            {result.errorMessage}
          </p>
        </div>
      );
    }

    if (inputs.target === 'omzet') {
      return (
        <div>
          <p className="text-xs font-medium text-slate-500">
            Total Omzet ({inputs.jumlahHari} Hari · {result.totalShift} Shift)
          </p>
          <div className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatIDR(result.omzetKotorPeriod)}
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Omzet per shift:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {formatIDR(result.omzetKotorShift)}
            </strong>{' '}
            · Bersih setelah return:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {formatIDR(result.omzetBersihPeriod)}
            </strong>
          </p>
        </div>
      );
    }

    if (inputs.target === 'harga_jual') {
      return (
        <div>
          <p className="text-xs font-medium text-slate-500">
            Harga Jual per Pcs yang Dibutuhkan
          </p>
          <div className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatIDR(result.hargaJual)}
            <span className="text-base font-sans font-medium text-slate-500">
              {' '}
              / pcs
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Jika terjual{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {formatNumber(result.barangTerjualShift, 0)} pcs/shift
            </strong>{' '}
            dengan target untung{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {formatIDR(inputs.targetKeuntunganShift)}/shift
            </strong>
            .
          </p>
        </div>
      );
    }

    if (inputs.target === 'barang_terjual') {
      const roundedPcs = Math.ceil(result.barangTerjualShift);
      return (
        <div>
          <p className="text-xs font-medium text-slate-500">
            Harus Menjual dalam 1 Shift
          </p>
          <div className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatNumber(roundedPcs)} pcs
            <span className="text-base font-sans font-medium text-slate-500">
              {' '}
              / shift
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Hitungan pas:{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {formatNumber(result.barangTerjualShift, 1)} pcs
            </span>{' '}
            ({formatNumber(result.barangSuksesShift, 1)} sukses cair) · Total{' '}
            {result.totalShift} shift:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {formatNumber(Math.ceil(result.barangTerjualPeriod))} pcs
            </strong>
          </p>
        </div>
      );
    }

    return (
      <div>
        <p className="text-xs font-medium text-slate-500">
          Keuntungan Bersih ({inputs.jumlahHari} Hari · {result.totalShift} Shift)
        </p>
        <div
          className={`mt-2 text-3xl sm:text-4xl font-bold tracking-tight font-mono tabular-nums ${
            result.keuntunganPeriod > 0
              ? 'text-emerald-700'
              : result.keuntunganPeriod < 0
                ? 'text-red-700'
                : 'text-slate-900'
          }`}
        >
          {formatIDR(result.keuntunganPeriod)}
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Per shift:{' '}
          <strong className="font-mono text-slate-900 tabular-nums">
            {formatIDR(result.keuntunganShift)}
          </strong>{' '}
          · Rata-rata per pcs:{' '}
          <strong className="font-mono text-slate-900 tabular-nums">
            {formatIDR(result.keuntunganPerPcsCheckout)}
          </strong>
        </p>
      </div>
    );
  };

  const renderStatus = () => {
    if (!result.valid) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <XCircle className="h-4 w-4" aria-hidden="true" />
          Periksa Input
        </span>
      );
    }
    if (result.keuntunganShift > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Untung
        </span>
      );
    }
    if (Math.round(result.keuntunganShift) === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          Impas (BEP)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
        <XCircle className="h-4 w-4" aria-hidden="true" />
        Rugi
      </span>
    );
  };

  return (
    <main className="mx-auto max-w-[1040px] px-5 sm:px-6 py-8 space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Simple Input Table */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="border-b border-slate-200 px-5 sm:px-6 py-4">
            <h1 className="text-base font-bold text-slate-900">
              Input Simulasi
            </h1>
          </div>

          <table className="w-full text-left border-collapse block sm:table">
            <tbody className="divide-y divide-slate-200 text-sm block sm:table-row-group">
              {/* A. Pilihan yang ingin dihitung */}
              <tr className="block sm:table-row">
                <td
                  colSpan={2}
                  className="p-5 bg-slate-50/70 block sm:table-cell"
                >
                  <div className="text-xs font-semibold text-slate-700 mb-2.5">
                    A. Mau cari apa?
                  </div>
                  <div
                    role="tablist"
                    aria-label="Pilihan yang ingin dihitung"
                    className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-200/70 p-1"
                  >
                    {TARGET_OPTIONS.map((opt) => {
                      const active = inputs.target === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => onUpdateInputs({target: opt.id})}
                          className={`rounded-md px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap truncate ${
                            active
                              ? 'bg-white text-teal-800 shadow-xs ring-1 ring-slate-200/80'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>

              {/* Harga Jual/pcs (muncul jika bukan sedang mencari Harga Jual) */}
              {inputs.target !== 'harga_jual' && (
                <tr className="block sm:table-row">
                  <td className="pt-4 pb-1.5 px-5 sm:py-4 sm:pl-6 sm:pr-3 block sm:table-cell align-middle">
                    <label
                      htmlFor="input-harga-jual"
                      className="font-medium text-slate-900 block"
                    >
                      Harga Jual / pcs
                    </label>
                  </td>
                  <td className="pb-4 pt-1 px-5 sm:py-4 sm:pl-3 sm:pr-6 sm:w-[250px] block sm:table-cell align-middle">
                    <NumericInput
                      id="input-harga-jual"
                      value={inputs.hargaJual}
                      onChange={(val) => onUpdateInputs({hargaJual: val})}
                      prefix="Rp"
                      min={0}
                      ariaLabel="Harga Jual per pcs"
                    />
                  </td>
                </tr>
              )}

              {/* Barang Terjual (muncul jika bukan sedang mencari Terjual / Shift) */}
              {inputs.target !== 'barang_terjual' && (
                <tr className="block sm:table-row">
                  <td className="pt-4 pb-1.5 px-5 sm:py-4 sm:pl-6 sm:pr-3 block sm:table-cell align-middle">
                    <label
                      htmlFor="input-barang-terjual"
                      className="font-medium text-slate-900 block"
                    >
                      Terjual per Shift
                    </label>
                  </td>
                  <td className="pb-4 pt-1 px-5 sm:py-4 sm:pl-3 sm:pr-6 sm:w-[250px] block sm:table-cell align-middle">
                    <NumericInput
                      id="input-barang-terjual"
                      value={inputs.barangTerjual}
                      onChange={(val) => onUpdateInputs({barangTerjual: val})}
                      suffix="pcs"
                      min={0}
                      ariaLabel="Barang Terjual per Shift"
                    />
                  </td>
                </tr>
              )}

              {/* Target Keuntungan (muncul saat cari Harga Jual atau Terjual / Shift) */}
              {(inputs.target === 'harga_jual' ||
                inputs.target === 'barang_terjual') && (
                <tr className="block sm:table-row">
                  <td className="pt-4 pb-1.5 px-5 sm:py-4 sm:pl-6 sm:pr-3 block sm:table-cell align-middle">
                    <label
                      htmlFor="input-target-laba"
                      className="font-medium text-slate-900 block"
                    >
                      Target Untung / Shift
                    </label>
                    {inputs.target === 'barang_terjual' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateInputs({targetKeuntunganShift: 0})
                        }
                        className="mt-0.5 text-xs font-semibold text-teal-700 hover:text-teal-800 underline"
                      >
                        Hitung impas (Rp 0)
                      </button>
                    )}
                  </td>
                  <td className="pb-4 pt-1 px-5 sm:py-4 sm:pl-3 sm:pr-6 sm:w-[250px] block sm:table-cell align-middle">
                    <NumericInput
                      id="input-target-laba"
                      value={inputs.targetKeuntunganShift}
                      onChange={(val) =>
                        onUpdateInputs({targetKeuntunganShift: val})
                      }
                      prefix="Rp"
                      min={0}
                      ariaLabel="Target Keuntungan per Shift"
                    />
                  </td>
                </tr>
              )}

              {/* B. Jumlah Hari & Shift */}
              <tr className="block sm:table-row">
                <td
                  colSpan={2}
                  className="p-5 bg-slate-50/50 block sm:table-cell"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-700">
                      B. Jumlah Hari & Shift
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                      Total: {result.totalShift} shift
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="input-jumlah-hari"
                        className="block text-xs font-medium text-slate-600 mb-1.5"
                      >
                        Jumlah Hari
                      </label>
                      <NumericInput
                        id="input-jumlah-hari"
                        value={inputs.jumlahHari}
                        onChange={(val) =>
                          onUpdateInputs({jumlahHari: Math.max(1, val)})
                        }
                        suffix="hari"
                        min={1}
                        max={365}
                        ariaLabel="Jumlah Hari"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="input-shift-hari"
                        className="block text-xs font-medium text-slate-600 mb-1.5"
                      >
                        Shift dalam Sehari
                      </label>
                      <NumericInput
                        id="input-shift-hari"
                        value={inputs.shiftPerHari}
                        onChange={(val) =>
                          onUpdateInputs({shiftPerHari: Math.max(1, val)})
                        }
                        suffix="shift"
                        min={1}
                        max={24}
                        ariaLabel="Shift dalam Sehari"
                      />
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border-t border-slate-200 bg-slate-50/60 px-5 sm:px-6 py-3 flex items-center justify-between gap-3 text-xs text-slate-600">
            <span className="truncate">
              Return {formatPercent(settings.estimasiReturnPct, 0)} · Admin{' '}
              {formatPercent(settings.biayaAdminPct, 0)} · HPP{' '}
              {formatIDR(settings.hpp)} · Iklan {formatIDR(settings.iklan)}
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="font-semibold text-teal-700 hover:text-teal-800 underline whitespace-nowrap shrink-0"
            >
              Ubah Setting
            </button>
          </div>
        </section>

        {/* Right: Clean Focused Result Card */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-sm font-semibold text-slate-700">
              Hasil Perhitungan
            </h2>
            {renderStatus()}
          </div>

          {renderPrimaryResult()}

          {result.warningMessage && result.valid && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle
                className="h-4 w-4 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span className="leading-relaxed">{result.warningMessage}</span>
            </div>
          )}

          {/* Compact Key Numbers */}
          <div className="border-t border-slate-200 pt-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Omzet Kotor / Shift</p>
              <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {result.valid ? formatIDR(result.omzetKotorShift) : '—'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Keuntungan / Shift</p>
              <p
                className={`mt-1 font-mono font-semibold tabular-nums ${
                  result.keuntunganShift >= 0
                    ? 'text-emerald-700'
                    : 'text-red-700'
                }`}
              >
                {result.valid ? formatIDR(result.keuntunganShift) : '—'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Minimal Impas (BEP)</p>
              <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {result.valid && result.bepPcsShift !== null
                  ? `${formatNumber(Math.ceil(result.bepPcsShift))} pcs / shift`
                  : 'Tidak tercapai'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Estimasi Cair vs Return</p>
              <p className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {result.valid
                  ? `${formatNumber(result.barangSuksesShift, 1)} cair · ${formatNumber(result.barangReturnShift, 1)} return`
                  : '—'}
              </p>
            </div>
          </div>

          {/* Expandable Breakdown Toggle */}
          <div className="border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              <span>
                {showDetails
                  ? 'Sembunyikan rincian potongan'
                  : 'Lihat rincian potongan biaya'}
              </span>
              {showDetails ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </section>
      </div>

      {/* Collapsible Clean Breakdown Table */}
      {showDetails && (
        <section className="rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Rincian Potongan Biaya ({inputs.jumlahHari} Hari ·{' '}
              {result.totalShift} Shift)
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Komponen</th>
                  <th className="py-3 px-4 text-right">Per Pcs</th>
                  <th className="py-3 px-4 text-right">Per 1 Shift</th>
                  <th className="py-3 px-6 text-right">
                    Total ({result.totalShift} Shift)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {result.breakdown.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50/50">
                    <td className="py-3 px-6 font-medium text-slate-900">
                      {row.label}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.isDeduction
                        ? `-${formatIDR(row.perPcs)}`
                        : formatIDR(row.perPcs)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.isDeduction
                        ? `-${formatIDR(row.perShift)}`
                        : formatIDR(row.perShift)}
                    </td>
                    <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">
                      {row.isDeduction
                        ? `-${formatIDR(row.perPeriod)}`
                        : formatIDR(row.perPeriod)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold">
                  <td className="py-3.5 px-6 text-slate-900">
                    Keuntungan Bersih
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono tabular-nums ${
                      result.keuntunganPerPcsCheckout >= 0
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {result.valid
                      ? formatIDR(result.keuntunganPerPcsCheckout)
                      : '—'}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono tabular-nums ${
                      result.keuntunganShift >= 0
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {result.valid ? formatIDR(result.keuntunganShift) : '—'}
                  </td>
                  <td
                    className={`py-3.5 px-6 text-right font-mono tabular-nums ${
                      result.keuntunganPeriod >= 0
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {result.valid ? formatIDR(result.keuntunganPeriod) : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
};
