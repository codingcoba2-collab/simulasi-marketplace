import {useEffect, useMemo, useState} from 'react';
import {LogicAuditPage} from './components/LogicAuditPage';
import {SettingsPage} from './components/SettingsPage';
import {SimulatorHome} from './components/SimulatorHome';
import {ActivePage, TopBar} from './components/TopBar';
import {
  CalculationModel,
  CostSettings,
  DEFAULT_COST_SETTINGS,
  DEFAULT_SIMULATOR_INPUTS,
  SimulatorInputs,
} from './types/simulator';
import {calculateSimulation} from './utils/calculator';

const STORAGE_KEY_SETTINGS = 'kalkulasi_shift_settings_v1';
const STORAGE_KEY_MODEL = 'kalkulasi_shift_model_v1';
const STORAGE_KEY_INPUTS = 'kalkulasi_shift_inputs_v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return {...fallback, ...JSON.parse(raw)};
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');

  const [settings, setSettings] = useState<CostSettings>(() =>
    loadFromStorage(STORAGE_KEY_SETTINGS, DEFAULT_COST_SETTINGS)
  );

  const [model, setModel] = useState<CalculationModel>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MODEL);
      if (
        saved === 'marketplace_realistis' ||
        saved === 'bruto_flat' ||
        saved === 'sequential_awal'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'marketplace_realistis';
  });

  const [inputs, setInputs] = useState<SimulatorInputs>(() =>
    loadFromStorage(STORAGE_KEY_INPUTS, DEFAULT_SIMULATOR_INPUTS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MODEL, model);
    } catch {
      // ignore storage errors
    }
  }, [model]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_INPUTS, JSON.stringify(inputs));
    } catch {
      // ignore storage errors
    }
  }, [inputs]);

  const result = useMemo(
    () => calculateSimulation(inputs, settings, model),
    [inputs, settings, model]
  );

  const handleUpdateInputs = (patch: Partial<SimulatorInputs>) => {
    setInputs((prev) => ({...prev, ...patch}));
  };

  const handleSaveSettings = (
    newSettings: CostSettings,
    newModel: CalculationModel
  ) => {
    setSettings(newSettings);
    setModel(newModel);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar activePage={activePage} onNavigate={setActivePage} />

      <div className="flex-1">
        {activePage === 'home' && (
          <SimulatorHome
            inputs={inputs}
            settings={settings}
            result={result}
            onUpdateInputs={handleUpdateInputs}
            onOpenSettings={() => setActivePage('settings')}
          />
        )}

        {activePage === 'settings' && (
          <SettingsPage
            settings={settings}
            model={model}
            onSave={handleSaveSettings}
            onBack={() => setActivePage('home')}
          />
        )}

        {activePage === 'audit' && (
          <LogicAuditPage
            settings={settings}
            activeModel={model}
            onSelectModel={setModel}
            onBackToHome={() => setActivePage('home')}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Kalkulasi Shift — Simulasi Profit & Unit Economics</span>
          <button
            type="button"
            onClick={() => setActivePage('audit')}
            className="text-slate-600 hover:text-slate-900 underline"
          >
            Pelajari Koreksi Rumus Marketplace
          </button>
        </div>
      </footer>
    </div>
  );
}
