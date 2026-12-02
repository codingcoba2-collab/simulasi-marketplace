export type CalculationTarget =
  | 'omzet'
  | 'harga_jual'
  | 'barang_terjual'
  | 'keuntungan';

export type CalculationModel =
  | 'marketplace_realistis'
  | 'bruto_flat'
  | 'sequential_awal';

export interface CostSettings {
  estimasiReturnPct: number;
  biayaAdminPct: number;
  biayaLayanan: number;
  gajiPokok: number;
  insentif: number;
  iklan: number;
  hpp: number;
}

export interface SimulatorInputs {
  target: CalculationTarget;
  hargaJual: number;
  barangTerjual: number;
  targetKeuntunganShift: number;
  jumlahHari: number;
  shiftPerHari: number;
}

export interface CostLineItem {
  label: string;
  formulaNote: string;
  perPcs: number;
  perShift: number;
  perPeriod: number;
  isDeduction: boolean;
}

export interface SimulationResult {
  valid: boolean;
  errorMessage?: string;
  warningMessage?: string;
  model: CalculationModel;
  target: CalculationTarget;
  totalShift: number;
  hargaJual: number;
  barangTerjualShift: number;
  barangSuksesShift: number;
  barangReturnShift: number;
  omzetKotorShift: number;
  omzetBersihShift: number;
  keuntunganShift: number;
  keuntunganPerPcsCheckout: number;
  keuntunganPerPcsSukses: number;
  contributionMarginPerPcs: number;
  totalBiayaTetapShift: number;
  totalBiayaVariabelShift: number;
  bepPcsShift: number | null;
  bepOmzetShift: number | null;
  roiIklan: number | null;
  marginBersihPct: number;
  // Period totals (totalShift = jumlahHari * shiftPerHari)
  barangTerjualPeriod: number;
  barangSuksesPeriod: number;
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
  hpp: 20000,
};

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  target: 'keuntungan',
  hargaJual: 50000,
  barangTerjual: 50,
  targetKeuntunganShift: 465000,
  jumlahHari: 1,
  shiftPerHari: 1,
};
