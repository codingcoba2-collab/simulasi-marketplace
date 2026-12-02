import {
  CalculationModel,
  CostLineItem,
  CostSettings,
  SimulationResult,
  SimulatorInputs,
} from '../types/simulator';

export function formatIDR(value: number): string {
  if (!Number.isFinite(value)) return 'Rp 0';
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded);
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0%';
  return `${value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function resolveEffectiveHpp(settings: CostSettings): number {
  if (settings.hppMode === 'bal') {
    const qty = Math.max(1, settings.totalBarangBal || 1);
    return Math.max(0, settings.hargaModalBal) / qty;
  }
  return Math.max(0, settings.hpp);
}

function getContributionMarginPerPcs(
  hargaJual: number,
  settings: CostSettings,
  model: CalculationModel
): number {
  const r = Math.max(0, Math.min(99.9, settings.estimasiReturnPct)) / 100;
  const a = Math.max(0, Math.min(99.9, settings.biayaAdminPct)) / 100;
  const H = resolveEffectiveHpp(settings);
  const variableUnitCost = settings.biayaLayanan + H + settings.insentif;

  if (model === 'marketplace_realistis') {
    return (1 - r) * (hargaJual * (1 - a) - variableUnitCost);
  }
  if (model === 'bruto_flat') {
    return hargaJual * (1 - r - a) - variableUnitCost;
  }
  // sequential_awal
  return hargaJual * (1 - r) * (1 - a) - variableUnitCost;
}

export function calculateSimulation(
  inputs: SimulatorInputs,
  settings: CostSettings,
  model: CalculationModel
): SimulationResult {
  const r = Math.max(0, settings.estimasiReturnPct) / 100;
  const a = Math.max(0, settings.biayaAdminPct) / 100;
  const L = Math.max(0, settings.biayaLayanan);
  const G = Math.max(0, settings.gajiPokok);
  const N = Math.max(0, settings.insentif);
  const I = Math.max(0, settings.iklan);
  const H = resolveEffectiveHpp(settings);
  const fixedShiftCost = I + G;

  const jumlahHari = Math.max(1, Math.floor(inputs.jumlahHari || 1));
  const shiftPerHari = Math.max(1, Math.floor(inputs.shiftPerHari || 1));
  const totalShift = jumlahHari * shiftPerHari;

  const targetProfitPerShift =
    inputs.targetKeuntunganBasis === 'total_period'
      ? inputs.targetKeuntungan / totalShift
      : inputs.targetKeuntungan;

  let hargaJual = Math.max(0, inputs.hargaJual);
  let barangTerjualShift = Math.max(0, inputs.barangTerjual);
  let errorMessage: string | undefined;
  let warningMessage: string | undefined;

  if (r >= 1) {
    errorMessage =
      'Estimasi return tidak boleh mencapai 100% karena tidak ada pesanan yang berhasil cair.';
  } else if (model === 'bruto_flat' && r + a >= 1) {
    errorMessage =
      'Gabungan persentase return dan biaya admin melebihi 100% dari harga jual.';
  } else if (a >= 1) {
    errorMessage = 'Biaya admin tidak boleh mencapai 100% atau lebih.';
  }

  if (!errorMessage) {
    if (inputs.target === 'harga_jual') {
      if (barangTerjualShift <= 0) {
        errorMessage =
          'Masukkan jumlah barang terjual per shift lebih dari 0 pcs untuk menghitung harga jual.';
      } else {
        const unitCostPlusFixedShare =
          (targetProfitPerShift + fixedShiftCost) / barangTerjualShift;

        if (model === 'marketplace_realistis') {
          const requiredPerSuccess =
            (targetProfitPerShift + fixedShiftCost) /
              (barangTerjualShift * (1 - r)) +
            L +
            H +
            N;
          hargaJual = requiredPerSuccess / (1 - a);
        } else if (model === 'bruto_flat') {
          hargaJual = (unitCostPlusFixedShare + L + H + N) / (1 - r - a);
        } else {
          hargaJual =
            (unitCostPlusFixedShare + L + H + N) / ((1 - r) * (1 - a));
        }

        if (hargaJual < 0) {
          hargaJual = 0;
          warningMessage =
            'Target keuntungan terlalu kecil sehingga harga jual teoretis bernilai Rp 0.';
        }
      }
    } else if (inputs.target === 'barang_terjual') {
      const cm = getContributionMarginPerPcs(hargaJual, settings, model);
      if (cm <= 0) {
        errorMessage = `Dengan harga jual ${formatIDR(hargaJual)}/pcs, margin per pcs bernilai ${formatIDR(cm)}. Biaya variabel & potongan persentase lebih besar dari harga jual, sehingga target tidak dapat dicapai berapa pun jumlah terjual.`;
        barangTerjualShift = 0;
      } else {
        const needed = (targetProfitPerShift + fixedShiftCost) / cm;
        if (needed < 0) {
          barangTerjualShift = 0;
          warningMessage =
            'Target keuntungan di bawah biaya tetap tanpa penjualan; 0 pcs sudah melampaui target tersebut.';
        } else {
          barangTerjualShift = needed;
        }
      }
    }
  }

  const cmPerPcs = getContributionMarginPerPcs(hargaJual, settings, model);
  const bepPcsShift = cmPerPcs > 0 ? fixedShiftCost / cmPerPcs : null;
  const bepPcsHari = bepPcsShift !== null ? bepPcsShift * shiftPerHari : null;
  const bepOmzetShift = bepPcsShift !== null ? bepPcsShift * hargaJual : null;

  const barangTerjualHari = barangTerjualShift * shiftPerHari;
  const barangReturnShift = barangTerjualShift * r;
  const barangSuksesShift = barangTerjualShift * (1 - r);
  const omzetKotorShift = hargaJual * barangTerjualShift;
  const omzetKotorHari = omzetKotorShift * shiftPerHari;
  const omzetBersihShift =
    model === 'marketplace_realistis'
      ? hargaJual * barangSuksesShift
      : omzetKotorShift * (1 - r);

  const keuntunganShift = errorMessage
    ? 0
    : barangTerjualShift * cmPerPcs - fixedShiftCost;
  const keuntunganHari = keuntunganShift * shiftPerHari;

  const keuntunganPerPcsCheckout =
    barangTerjualShift > 0 ? keuntunganShift / barangTerjualShift : 0;
  const keuntunganPerPcsSukses =
    barangSuksesShift > 0 ? keuntunganShift / barangSuksesShift : 0;

  if (!errorMessage && !warningMessage && keuntunganShift < 0) {
    warningMessage =
      bepPcsShift !== null
        ? `Simulasi saat ini masih merugi ${formatIDR(Math.abs(keuntunganShift))}/shift. Butuh minimal ${formatNumber(Math.ceil(bepPcsShift))} pcs/shift (${formatNumber(Math.ceil(bepPcsHari ?? 0))} pcs/hari) untuk mencapai titik impas (BEP).`
        : 'Harga jual saat ini belum menutup biaya variabel per pcs.';
  }

  let returnCostPerShift = 0;
  let adminCostPerShift = 0;
  let layananCostPerShift = 0;
  let hppCostPerShift = 0;
  let insentifCostPerShift = 0;

  if (model === 'marketplace_realistis') {
    returnCostPerShift = hargaJual * barangReturnShift;
    adminCostPerShift = hargaJual * a * barangSuksesShift;
    layananCostPerShift = L * barangSuksesShift;
    hppCostPerShift = H * barangSuksesShift;
    insentifCostPerShift = N * barangSuksesShift;
  } else if (model === 'bruto_flat') {
    returnCostPerShift = hargaJual * r * barangTerjualShift;
    adminCostPerShift = hargaJual * a * barangTerjualShift;
    layananCostPerShift = L * barangTerjualShift;
    hppCostPerShift = H * barangTerjualShift;
    insentifCostPerShift = N * barangTerjualShift;
  } else {
    returnCostPerShift = hargaJual * r * barangTerjualShift;
    adminCostPerShift = hargaJual * (1 - r) * a * barangTerjualShift;
    layananCostPerShift = L * barangTerjualShift;
    hppCostPerShift = H * barangTerjualShift;
    insentifCostPerShift = N * barangTerjualShift;
  }

  const totalBiayaVariabelShift =
    returnCostPerShift +
    adminCostPerShift +
    layananCostPerShift +
    hppCostPerShift +
    insentifCostPerShift;

  const qDiv = barangTerjualShift > 0 ? barangTerjualShift : 1;
  const qSuksesDiv = barangSuksesShift > 0 ? barangSuksesShift : 1;
  const isRealistis = model === 'marketplace_realistis';

  const breakdown: CostLineItem[] = isRealistis
    ? [
        {
          label: `Omzet Kotor (${formatNumber(barangTerjualShift, barangTerjualShift % 1 === 0 ? 0 : 1)} pcs checkout)`,
          formulaNote: `${formatIDR(hargaJual)} × ${formatNumber(barangTerjualShift, 1)} pcs`,
          perPcs: hargaJual,
          perShift: omzetKotorShift,
          perPeriod: omzetKotorShift * totalShift,
          isDeduction: false,
        },
        {
          label: `Estimasi Return (${formatPercent(settings.estimasiReturnPct, 0)} · ${formatNumber(barangReturnShift, 1)} pcs)`,
          formulaNote: 'Pesanan batal/return (HPP kembali ke stok)',
          perPcs: 0,
          perPcsLabel: `${formatPercent(settings.estimasiReturnPct, 0)} batal`,
          perShift: returnCostPerShift,
          perPeriod: returnCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: `Omzet Bersih Cair (${formatNumber(barangSuksesShift, 1)} pcs sukses)`,
          formulaNote: `${formatIDR(hargaJual)} × ${formatNumber(barangSuksesShift, 1)} pcs sukses`,
          perPcs: hargaJual,
          perShift: omzetBersihShift,
          perPeriod: omzetBersihShift * totalShift,
          isDeduction: false,
          rowKind: 'subtotal',
        },
        {
          label: `Biaya Admin Marketplace (${formatPercent(settings.biayaAdminPct, 0)})`,
          formulaNote: `${formatPercent(settings.biayaAdminPct, 0)} × Harga Jual`,
          perPcs: hargaJual * a,
          perShift: adminCostPerShift,
          perPeriod: adminCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'Biaya Layanan',
          formulaNote: `${formatIDR(L)} × ${formatNumber(barangSuksesShift, 1)} pcs sukses`,
          perPcs: L,
          perShift: layananCostPerShift,
          perPeriod: layananCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'HPP / Modal Produk',
          formulaNote: `${formatIDR(H)} × ${formatNumber(barangSuksesShift, 1)} pcs sukses`,
          perPcs: H,
          perShift: hppCostPerShift,
          perPeriod: hppCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'Insentif Tim / Host',
          formulaNote: `${formatIDR(N)} × ${formatNumber(barangSuksesShift, 1)} pcs sukses`,
          perPcs: N,
          perShift: insentifCostPerShift,
          perPeriod: insentifCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'Saldo Iklan (Biaya Tetap/Shift)',
          formulaNote: `${formatIDR(I)} ÷ ${formatNumber(barangSuksesShift, 1)} pcs sukses`,
          perPcs: barangSuksesShift > 0 ? I / qSuksesDiv : 0,
          perShift: I,
          perPeriod: I * totalShift,
          isDeduction: true,
        },
        {
          label: 'Gaji Pokok (Biaya Tetap/Shift)',
          formulaNote: `${formatIDR(G)} ÷ ${formatNumber(barangSuksesShift, 1)} pcs sukses`,
          perPcs: barangSuksesShift > 0 ? G / qSuksesDiv : 0,
          perShift: G,
          perPeriod: G * totalShift,
          isDeduction: true,
        },
      ]
    : [
        {
          label: 'Omzet Kotor (Gross)',
          formulaNote: `${formatIDR(hargaJual)} × ${formatNumber(barangTerjualShift, barangTerjualShift % 1 === 0 ? 0 : 1)} pcs`,
          perPcs: barangTerjualShift > 0 ? omzetKotorShift / qDiv : hargaJual,
          perShift: omzetKotorShift,
          perPeriod: omzetKotorShift * totalShift,
          isDeduction: false,
        },
        {
          label: `Estimasi Return (${formatPercent(settings.estimasiReturnPct, 0)})`,
          formulaNote: `${formatPercent(settings.estimasiReturnPct, 0)} × Harga Jual`,
          perPcs: barangTerjualShift > 0 ? returnCostPerShift / qDiv : hargaJual * r,
          perShift: returnCostPerShift,
          perPeriod: returnCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: `Biaya Admin Marketplace (${formatPercent(settings.biayaAdminPct, 0)})`,
          formulaNote:
            model === 'bruto_flat'
              ? `${formatPercent(settings.biayaAdminPct, 0)} × Harga Jual penuh`
              : `${formatPercent(settings.biayaAdminPct, 0)} × sisa setelah return`,
          perPcs: barangTerjualShift > 0 ? adminCostPerShift / qDiv : 0,
          perShift: adminCostPerShift,
          perPeriod: adminCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'Biaya Layanan',
          formulaNote: `${formatIDR(L)} × ${formatNumber(barangTerjualShift, 1)} pcs`,
          perPcs: L,
          perShift: layananCostPerShift,
          perPeriod: layananCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'HPP / Modal Produk',
          formulaNote: `${formatIDR(H)} × ${formatNumber(barangTerjualShift, 1)} pcs`,
          perPcs: H,
          perShift: hppCostPerShift,
          perPeriod: hppCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'Insentif Tim / Host',
          formulaNote: `${formatIDR(N)} × ${formatNumber(barangTerjualShift, 1)} pcs`,
          perPcs: N,
          perShift: insentifCostPerShift,
          perPeriod: insentifCostPerShift * totalShift,
          isDeduction: true,
        },
        {
          label: 'Saldo Iklan (Biaya Tetap/Shift)',
          formulaNote: `${formatIDR(I)} ÷ ${formatNumber(barangTerjualShift, 1)} pcs`,
          perPcs: barangTerjualShift > 0 ? I / qDiv : 0,
          perShift: I,
          perPeriod: I * totalShift,
          isDeduction: true,
        },
        {
          label: 'Gaji Pokok (Biaya Tetap/Shift)',
          formulaNote: `${formatIDR(G)} ÷ ${formatNumber(barangTerjualShift, 1)} pcs`,
          perPcs: barangTerjualShift > 0 ? G / qDiv : 0,
          perShift: G,
          perPeriod: G * totalShift,
          isDeduction: true,
        },
      ];

  const roiIklan = I > 0 ? omzetBersihShift / I : null;
  const marginBersihPct =
    omzetKotorShift > 0 ? (keuntunganShift / omzetKotorShift) * 100 : 0;

  const barangTerjualPeriod = barangTerjualShift * totalShift;
  const barangSuksesPeriod = barangSuksesShift * totalShift;
  const pcsBalBasis =
    model === 'marketplace_realistis' ? barangSuksesPeriod : barangTerjualPeriod;
  const estimasiBalPeriod =
    settings.hppMode === 'bal' && settings.totalBarangBal > 0
      ? pcsBalBasis / settings.totalBarangBal
      : null;

  return {
    valid: !errorMessage,
    errorMessage,
    warningMessage,
    model,
    target: inputs.target,
    jumlahHari,
    shiftPerHari,
    totalShift,
    hargaJual,
    effectiveHpp: H,
    barangTerjualShift,
    barangTerjualHari,
    barangSuksesShift,
    barangReturnShift,
    omzetKotorShift,
    omzetKotorHari,
    omzetBersihShift,
    keuntunganShift,
    keuntunganHari,
    keuntunganPerPcsCheckout,
    keuntunganPerPcsSukses,
    contributionMarginPerPcs: cmPerPcs,
    totalBiayaTetapShift: fixedShiftCost,
    totalBiayaVariabelShift,
    bepPcsShift,
    bepPcsHari,
    bepOmzetShift,
    roiIklan,
    marginBersihPct,
    barangTerjualPeriod,
    barangSuksesPeriod,
    estimasiBalPeriod,
    omzetKotorPeriod: omzetKotorShift * totalShift,
    omzetBersihPeriod: omzetBersihShift * totalShift,
    keuntunganPeriod: keuntunganShift * totalShift,
    totalBiayaShiftPeriod:
      (totalBiayaVariabelShift + fixedShiftCost) * totalShift,
    breakdown,
  };
}
