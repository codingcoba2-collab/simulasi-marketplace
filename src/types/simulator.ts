export type CalculationTarget =
  | 'omzet'
  | 'harga_jual'
  | 'barang_terjual'
  | 'keuntungan';

export type CalculationModel =
  | 'marketplace_realistis'
  | 'bruto_flat'
  | 'sequential_awal';

export type TargetProfitBasis = 'total_period' | 'per_shift';

export type HppMode = 'bal' | 'manual';

export interface CostSettings {
  estimasiReturnPct: number;
  biayaAdminPct: number;
  biayaLayanan: number;
  gajiPokok: number;
  insentif: number;
  iklan: number;
  hppMode: HppMode;
  hargaModalBal: number;
  totalBarangBal: number;
  hpp: number;
}

export interface SimulatorInputs {
  target: CalculationTarget;
  hargaJual: number;
  barangTerjual: number;
  targetKeuntungan: number;
  targetKeuntunganBasis: TargetProfitBasis;
  jumlahHari: number;
  shiftPerHari: number;
}

export interface CostLineItem {
  label: string;
  formulaNote: string;
  perPcs: number;
  perPcsLabel?: string;
  perShift: number;
  perPeriod: number;
  isDeduction: boolean;
  rowKind?: 'normal' | 'subtotal';
}

export interface SimulationResult {
  valid: boolean;
  errorMessage?: string;
  warningMessage?: string;
  model: CalculationModel;
  target: CalculationTarget;
  jumlahHari: number;
  shiftPerHari: number;
  totalShift: number;
  hargaJual: number;
  effectiveHpp: number;
  barangTerjualShift: number;
  barangTerjualHari: number;
  barangSuksesShift: number;
  barangReturnShift: number;
  omzetKotorShift: number;
  omzetKotorHari: number;
  omzetBersihShift: number;
  keuntunganShift: number;
  keuntunganHari: number;
  keuntunganPerPcsCheckout: number;
  keuntunganPerPcsSukses: number;
  contributionMarginPerPcs: number;
  totalBiayaTetapShift: number;
  totalBiayaVariabelShift: number;
  bepPcsShift: number | null;
  bepPcsHari: number | null;
  bepOmzetShift: number | null;
  roiIklan: number | null;
  marginBersihPct: number;
  // Period totals (totalShift = jumlahHari * shiftPerHari)
  barangTerjualPeriod: number;
  barangSuksesPeriod: number;
  estimasiBalPeriod: number | null;
  omzetKotorPeriod: number;
  omzetBersihPeriod: number;
  keuntunganPeriod: number;
  totalBiayaShiftPeriod: number;
  breakdown: CostLineItem[];
}

export const DEFAULT_COST_SETTINGS: CostSettings = {
  estimasiReturnPct: 10,
  biayaAdminPct: 21,
  biayaLayanan: 1250,
  gajiPokok: 50000,
  insentif: 2000,
  iklan: 100000,
  hppMode: 'bal',
  hargaModalBal: 2000000,
  totalBarangBal: 100,
  hpp: 20000,
};

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  target: 'keuntungan',
  hargaJual: 50000,
  barangTerjual: 50,
  targetKeuntungan: 10000000,
  targetKeuntunganBasis: 'total_period',
  jumlahHari: 26,
  shiftPerHari: 1,
};
