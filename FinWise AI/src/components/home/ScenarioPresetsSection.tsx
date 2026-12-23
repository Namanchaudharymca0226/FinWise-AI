import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { formatCurrency } from '../../engine/financeMath';
import type { CurrencyCode, ScenarioInput, ScenarioType } from '../../types/finance';

interface ScenarioPresetsSectionProps {
  presets: ScenarioInput[];
  currency: CurrencyCode;
  onSave: (preset: Omit<ScenarioInput, 'id'>, id?: string) => void;
  onDelete: (id: string) => void;
}

const SCENARIO_TYPES: Array<{ value: ScenarioType; label: string }> = [
  { value: 'emi', label: 'EMI Plan' },
  { value: 'one_time', label: 'One-Time' },
  { value: 'subscription', label: 'Subscription' },
];

export function ScenarioPresetsSection({
  presets,
  currency,
  onSave,
  onDelete,
}: ScenarioPresetsSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [scenarioType, setScenarioType] = useState<ScenarioType>('emi');
  const [purchaseCost, setPurchaseCost] = useState('');
  const [downPayment, setDownPayment] = useState('');
  const [tenureMonths, setTenureMonths] = useState('6');
  const [apr, setApr] = useState('13.5');
  const [error, setError] = useState<string | null>(null);
  const symbol = currency === 'INR' ? '₹' : '$';

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setScenarioType('emi');
    setPurchaseCost('');
    setDownPayment('');
    setTenureMonths('6');
    setApr('13.5');
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cost = Number(purchaseCost);
    const down = Number(downPayment);
    const months = Number(tenureMonths);
    const annualRate = Number(apr);

    if (!name.trim()) {
      setError('Enter a name for this scenario.');
      return;
    }
    if (!Number.isFinite(cost) || cost <= 0) {
      setError('Purchase cost must be greater than 0.');
      return;
    }
    if (!Number.isFinite(down) || down < 0 || down > cost) {
      setError('Down payment must be between 0 and the purchase cost.');
      return;
    }
    if (
      scenarioType === 'emi' &&
      (!Number.isInteger(months) || months < 1 || !Number.isFinite(annualRate) || annualRate < 0)
    ) {
      setError('Enter a valid EMI tenure and APR.');
      return;
    }

    soundEngine.playUiClick();
    onSave(
      {
        title: name.trim(),
        scenarioType,
        totalCost: cost,
        downPayment: down,
        tenureMonths: scenarioType === 'emi' ? months : scenarioType === 'subscription' ? 12 : 1,
        annualInterestRate: scenarioType === 'emi' ? annualRate : 0,
        startMonth: 0,
      },
      editingId ?? undefined
    );
    resetForm();
  };

  const startEdit = (preset: ScenarioInput) => {
    setEditingId(preset.id);
    setName(preset.title);
    setScenarioType(preset.scenarioType);
    setPurchaseCost(String(preset.totalCost));
    setDownPayment(String(preset.downPayment));
    setTenureMonths(String(preset.tenureMonths));
    setApr(String(preset.annualInterestRate));
    setError(null);
  };

  const typeLabel = (type: ScenarioType) =>
    SCENARIO_TYPES.find((option) => option.value === type)?.label ?? type;

  return (
    <section className="rounded-xl bg-[#0D1424] border border-white/10 p-4 sm:p-5 space-y-4">
      <div>
        <h3 className="font-display text-sm font-semibold text-white">
          3D Visual Scenario Presets
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Manage the scenarios available in your 3D Visual controls.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#090E1A] border border-white/8"
      >
        <label className="space-y-1.5 text-xs text-slate-300">
          <span>Scenario Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g., Bike on EMI"
            className="w-full px-3 py-2 rounded-lg bg-[#0D1424] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </label>

        <label className="space-y-1.5 text-xs text-slate-300">
          <span>Commitment Type</span>
          <select
            value={scenarioType}
            onChange={(event) => setScenarioType(event.target.value as ScenarioType)}
            className="w-full px-3 py-2 rounded-lg bg-[#0D1424] border border-white/10 text-slate-200 focus:outline-none focus:border-emerald-400"
          >
            {SCENARIO_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs text-slate-300">
          <span>Purchase Cost ({symbol})</span>
          <input
            type="number"
            min="0.01"
            step="any"
            value={purchaseCost}
            onChange={(event) => setPurchaseCost(event.target.value)}
            placeholder="e.g., 85000"
            className="w-full px-3 py-2 font-mono-tabular rounded-lg bg-[#0D1424] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </label>

        <label className="space-y-1.5 text-xs text-slate-300">
          <span>Down Payment ({symbol})</span>
          <input
            type="number"
            min="0"
            step="any"
            value={downPayment}
            onChange={(event) => setDownPayment(event.target.value)}
            placeholder="e.g., 15000"
            className="w-full px-3 py-2 font-mono-tabular rounded-lg bg-[#0D1424] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </label>

        {scenarioType === 'emi' && (
          <>
            <label className="space-y-1.5 text-xs text-slate-300">
              <span>EMI Tenure (months)</span>
              <input
                type="number"
                min="1"
                step="1"
                value={tenureMonths}
                onChange={(event) => setTenureMonths(event.target.value)}
                className="w-full px-3 py-2 font-mono-tabular rounded-lg bg-[#0D1424] border border-white/10 text-white focus:outline-none focus:border-emerald-400"
              />
            </label>
            <label className="space-y-1.5 text-xs text-slate-300">
              <span>APR (%)</span>
              <input
                type="number"
                min="0"
                step="any"
                value={apr}
                onChange={(event) => setApr(event.target.value)}
                className="w-full px-3 py-2 font-mono-tabular rounded-lg bg-[#0D1424] border border-white/10 text-white focus:outline-none focus:border-emerald-400"
              />
            </label>
          </>
        )}

        {error && <p className="sm:col-span-2 text-xs text-rose-300">{error}</p>}

        <div className="sm:col-span-2 flex items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {editingId ? 'Update Scenario' : 'Add Scenario'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-white/10 text-slate-300 hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>
      </form>

      {presets.length === 0 ? (
        <div className="p-4 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-lg">
          No scenario presets yet. Add one above to show it in the 3D Visual controls.
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-t border-white/8">
          {presets.map((preset) => (
            <div
              key={preset.id}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-100">{preset.title}</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-medium rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-400/20">
                    {typeLabel(preset.scenarioType)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {preset.scenarioType === 'emi'
                    ? `${formatCurrency(preset.totalCost, currency)} total · ${formatCurrency(preset.downPayment, currency)} down · ${preset.tenureMonths} mo at ${preset.annualInterestRate}% APR`
                    : preset.scenarioType === 'subscription'
                      ? `${formatCurrency(preset.totalCost, currency)}/mo`
                      : `${formatCurrency(preset.totalCost, currency)} upfront`}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(preset)}
                  aria-label={`Edit ${preset.title}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onDelete(preset.id);
                    if (editingId === preset.id) resetForm();
                  }}
                  aria-label={`Delete ${preset.title}`}
                  title={`Delete ${preset.title}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
