import React from 'react';
import {ArrowRight, CheckCircle2, Info} from 'lucide-react';
import {
  CalculationModel,
  CostSettings,
  DEFAULT_COST_SETTINGS,
  DEFAULT_SIMULATOR_INPUTS,
} from '../types/simulator';
import {
  calculateSimulation,
  formatIDR,
  formatNumber,
  formatPercent,
} from '../utils/calculator';

interface LogicAuditPageProps {
  settings: CostSettings;
  activeModel: CalculationModel;
  onSelectModel: (model: CalculationModel) => void;
  onBackToHome: () => void;
}

export const LogicAuditPage: React.FC<LogicAuditPageProps> = ({
  settings,
  activeModel,
  onSelectModel,
  onBackToHome,
}) => {
  // Compare using the user's original example numbers (Rp 50.000, 50 pcs) AND current settings
  const exampleInputs = {
    ...DEFAULT_SIMULATOR_INPUTS,
    target: 'keuntungan' as const,
    hargaJual: 50000,
    barangTerjual: 50,
    jumlahHari: 1,
    shiftPerHari: 1,
  };

  const simRealistis = calculateSimulation(
    exampleInputs,
    DEFAULT_COST_SETTINGS,
    'marketplace_realistis'
  );
  const simBruto = calculateSimulation(
    exampleInputs,
    DEFAULT_COST_SETTINGS,
    'bruto_flat'
  );
  const simSequential = calculateSimulation(
    exampleInputs,
    DEFAULT_COST_SETTINGS,
    'sequential_awal'
  );

  // Also run comparison on user's current Settings so they can see impact if modified
  const currentRealistis = calculateSimulation(
    exampleInputs,
    settings,
    'marketplace_realistis'
  );
  const currentBruto = calculateSimulation(
    exampleInputs,
    settings,
    'bruto_flat'
  );
  const currentSequential = calculateSimulation(
    exampleInputs,
    settings,
    'sequential_awal'
  );

  const isUsingDefaults =
    JSON.stringify(settings) === JSON.stringify(DEFAULT_COST_SETTINGS);

  return (
    <main className="mx-auto max-w-[1040px] px-3.5 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8">
      <div className="border-b border-slate-200 pb-5 sm:pb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Audit Rumus & Cara Berpikir Bisnis
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Koreksi Logika Perhitungan Profit & Harga Jual
          </h1>
          <p className="mt-1.5 max-w-3xl text-xs sm:text-sm text-slate-600">
            Evaluasi perhitungan awal Anda (`Rp 50.000 - 10% - 21% ... = Rp 9.300/pcs`)
            dibandingkan dengan realita akuntansi marketplace agar margin tidak
            keliru saat menentukan harga jual dan target shift.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-md border border-slate-300 bg-white px-4 min-h-[44px] text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Kembali ke Simulasi</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* 3 Core Corrections */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <article className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold text-teal-700">
            01. Basis Persentase Admin
          </p>
          <h2 className="mt-2 text-base font-bold text-slate-900">
            50.000 − 10% − 21% bukan berarti 35.550
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Di kalkulator Anda, <span className="font-mono font-medium">50.000 − 10% = 45.000</span>,
            lalu <span className="font-mono font-medium">21%</span> dihitung dari{' '}
            <span className="font-mono font-medium">45.000</span> (hasilnya{' '}
            <span className="font-mono font-medium">9.450</span>). Padahal di
            marketplace, biaya admin 21% selalu dipotong dari{' '}
            <strong className="text-slate-900">harga jual penuh Rp 50.000</strong>{' '}
            (<span className="font-mono font-medium">Rp 10.500</span>). Selisihnya Rp
            1.050 per pcs!
          </p>
        </article>

        <article className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold text-teal-700">
            02. HPP & Biaya pada Barang Return
          </p>
          <h2 className="mt-2 text-base font-bold text-slate-900">
            Barang return kembali ke gudang, admin tidak kena
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Dari 50 pesanan masuk dengan return 10%, ada{' '}
            <strong className="text-slate-900">45 pcs sukses cair</strong> dan{' '}
            <strong className="text-slate-900">5 pcs return</strong>. Pada 5 pcs
            return, Anda tidak dapat uang, tapi modal barang (HPP Rp 20.000) tidak
            hangus karena barang kembali, dan marketplace tidak memotong komisi admin
            21%. Namun <strong className="text-slate-900">Iklan & Gaji Pokok</strong>{' '}
            tetap keluar 100% dalam shift tersebut.
          </p>
        </article>

        <article className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold text-teal-700">
            03. Mencari Harga Jual & Target Terjual
          </p>
          <h2 className="mt-2 text-base font-bold text-slate-900">
            Gunakan pembagi aljabar, bukan markup biasa
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Saat mencari <em>Harga Jual</em>, jangan tambahkan 21% ke modal biaya.
            Karena admin 21% dipotong dari harga akhir, rumusnya harus memakai pembagi{' '}
            <span className="font-mono font-medium">(1 − 21%)</span>. Sedangkan untuk
            mencari <em>harus terjual berapa pcs</em> dalam 1 shift, bagi{' '}
            <span className="font-mono font-medium">(Biaya Tetap + Target Laba)</span>{' '}
            dengan Margin Kontribusi per pcs.
          </p>
        </article>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Perbandingan 3 Cara Hitung pada Contoh Soal (Harga Rp 50.000 · 50 pcs)
            </h2>
            <p className="text-xs text-slate-500">
              Klik "Gunakan Metode Ini" untuk langsung menerapkannya di Beranda Simulasi.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Indikator (1 Shift = 50 Checkout)</th>
                <th className="py-3 px-4 text-right">
                  Rumus Sequential Awal
                </th>
                <th className="py-3 px-4 text-right">
                  Potongan Bruto Sejajar
                </th>
                <th className="py-3 px-6 text-right text-teal-800 bg-teal-50/40">
                  Realistis Marketplace (Disarankan)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              <tr>
                <td className="py-3 px-6 font-medium text-slate-900">
                  Omzet Kotor (50 pcs × Rp 50.000)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {formatIDR(simSequential.omzetKotorShift)}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {formatIDR(simBruto.omzetKotorShift)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums font-medium text-slate-900 bg-teal-50/20">
                  {formatIDR(simRealistis.omzetKotorShift)}
                </td>
              </tr>

              <tr>
                <td className="py-3 px-6 text-slate-700">
                  Potongan / Hilang Return (10%)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(simSequential.breakdown[1].perShift)}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(simBruto.breakdown[1].perShift)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-900 bg-teal-50/20">
                  -{formatIDR(simRealistis.breakdown[1].perShift)} (5 pcs)
                </td>
              </tr>

              <tr>
                <td className="py-3 px-6 text-slate-700">
                  Biaya Admin (21%)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700">
                  -{formatIDR(simSequential.breakdown[2].perShift)} (dari 45rb)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(simBruto.breakdown[2].perShift)} (50 pcs)
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-900 bg-teal-50/20">
                  -{formatIDR(simRealistis.breakdown[2].perShift)} (45 pcs sukses)
                </td>
              </tr>

              <tr>
                <td className="py-3 px-6 text-slate-700">
                  Layanan + HPP + Insentif
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(
                    simSequential.breakdown[3].perShift +
                      simSequential.breakdown[4].perShift +
                      simSequential.breakdown[5].perShift
                  )}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(
                    simBruto.breakdown[3].perShift +
                      simBruto.breakdown[4].perShift +
                      simBruto.breakdown[5].perShift
                  )}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-900 bg-teal-50/20">
                  -{formatIDR(
                    simRealistis.breakdown[3].perShift +
                      simRealistis.breakdown[4].perShift +
                      simRealistis.breakdown[5].perShift
                  )}
                </td>
              </tr>

              <tr>
                <td className="py-3 px-6 text-slate-700">
                  Biaya Tetap (Iklan 100rb + Gaji 50rb)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(simSequential.totalBiayaTetapShift)}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  -{formatIDR(simBruto.totalBiayaTetapShift)}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-900 bg-teal-50/20">
                  -{formatIDR(simRealistis.totalBiayaTetapShift)}
                </td>
              </tr>

              <tr className="bg-slate-50/70 font-semibold">
                <td className="py-3.5 px-6 text-slate-900">
                  Laba Bersih / Shift
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                  {formatIDR(simSequential.keuntunganShift)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                  {formatIDR(simBruto.keuntunganShift)}
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-emerald-700 bg-teal-50/40">
                  {formatIDR(simRealistis.keuntunganShift)}
                </td>
              </tr>

              <tr>
                <td className="py-3 px-6 text-slate-700">
                  Rata-rata Laba / pcs Checkout
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                  {formatIDR(simSequential.keuntunganPerPcsCheckout)} / pcs
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                  {formatIDR(simBruto.keuntunganPerPcsCheckout)} / pcs
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold text-emerald-700 bg-teal-50/20">
                  {formatIDR(simRealistis.keuntunganPerPcsCheckout)} / pcs
                </td>
              </tr>

              <tr>
                <td className="py-3 px-6 text-slate-700">
                  Titik Impas (BEP Minimal Terjual / Shift)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {simSequential.bepPcsShift !== null
                    ? `${formatNumber(Math.ceil(simSequential.bepPcsShift))} pcs`
                    : '—'}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {simBruto.bepPcsShift !== null
                    ? `${formatNumber(Math.ceil(simBruto.bepPcsShift))} pcs`
                    : '—'}
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums font-medium text-slate-900 bg-teal-50/20">
                  {simRealistis.bepPcsShift !== null
                    ? `${formatNumber(Math.ceil(simRealistis.bepPcsShift))} pcs`
                    : '—'}
                </td>
              </tr>

              <tr>
                <td className="py-4 px-6 text-xs text-slate-500">
                  Pilih metode aktif di Beranda
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModel('sequential_awal');
                      onBackToHome();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeModel === 'sequential_awal'
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {activeModel === 'sequential_awal' && (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {activeModel === 'sequential_awal'
                        ? 'Sedang Aktif'
                        : 'Gunakan Metode Ini'}
                    </span>
                  </button>
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModel('bruto_flat');
                      onBackToHome();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeModel === 'bruto_flat'
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {activeModel === 'bruto_flat' && (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {activeModel === 'bruto_flat'
                        ? 'Sedang Aktif'
                        : 'Gunakan Metode Ini'}
                    </span>
                  </button>
                </td>
                <td className="py-4 px-6 text-right bg-teal-50/20">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectModel('marketplace_realistis');
                      onBackToHome();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeModel === 'marketplace_realistis'
                        ? 'bg-teal-700 text-white'
                        : 'border border-teal-700 bg-white text-teal-800 hover:bg-teal-50'
                    }`}
                  >
                    {activeModel === 'marketplace_realistis' && (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {activeModel === 'marketplace_realistis'
                        ? 'Sedang Aktif'
                        : 'Gunakan Metode Ini'}
                    </span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {!isUsingDefaults && (
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-slate-900">
                Perbandingan dengan Pengaturan Biaya Anda Saat Ini (untuk Rp 50.000 · 50 pcs)
              </p>
              <p className="text-slate-600">
                Dengan Return {formatPercent(settings.estimasiReturnPct, 1)} & Admin{' '}
                {formatPercent(settings.biayaAdminPct, 1)}: Laba/shift menurut{' '}
                <strong>Realistis Marketplace</strong> ={' '}
                <span className="font-mono font-semibold text-slate-900">
                  {formatIDR(currentRealistis.keuntunganShift)}
                </span>
                , <strong>Potongan Bruto</strong> ={' '}
                <span className="font-mono font-semibold text-slate-900">
                  {formatIDR(currentBruto.keuntunganShift)}
                </span>
                , <strong>Sequential</strong> ={' '}
                <span className="font-mono font-semibold text-slate-900">
                  {formatIDR(currentSequential.keuntunganShift)}
                </span>
                .
              </p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
};
