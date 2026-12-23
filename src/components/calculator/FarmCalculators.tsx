import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Landmark,
  Percent,
  PiggyBank,
  Plus,
  Sprout,
  Tractor,
} from 'lucide-react';
import type { CropType, Language } from '../../types/agri';
import { CROP_SPECS, formatCropLabel, MAIN_CROPS } from '../../data/agriData';
import { MANDI_RATES } from '../../data/marketplaceData';
import {
  AREA_UNITS,
  DEFAULT_COST_PER_ACRE,
  formatMoney,
  todayIso,
  type AreaUnitId,
  type CropExpenseEntry,
  type FarmExpenseEntry,
} from './types';

function ResultRow({
  label,
  value,
  highlight = false,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  highlight?: boolean;
  tone?: 'neutral' | 'green' | 'amber' | 'red';
}) {
  const toneClass =
    tone === 'green'
      ? 'text-[#0D6B2E]'
      : tone === 'amber'
      ? 'text-amber-700'
      : tone === 'red'
      ? 'text-red-700'
      : 'text-[#0F172A]';

  return (
    <div
      className={`flex items-center justify-between gap-3 py-2.5 ${
        highlight ? 'border-t border-[#CDE7D0] mt-1 pt-3' : 'border-b border-emerald-900/8 last:border-b-0'
      }`}
    >
      <span className={highlight ? 'text-sm font-bold text-[#0F172A]' : 'text-xs sm:text-sm text-slate-600'}>
        {label}
      </span>
      <span className={`font-display tabular-nums ${highlight ? 'text-xl font-extrabold' : 'text-sm sm:text-base font-bold'} ${toneClass}`}>
        {value}
      </span>
    </div>
  );
}

/* ---------------- 1. TRACTOR CALCULATOR (AREA & TIME) ---------------- */
export function TractorAreaCalculator({
  onSaveExpense,
}: {
  onSaveExpense: (entry: FarmExpenseEntry) => void;
}) {
  const [mode, setMode] = useState<'area' | 'dimensions' | 'time'>('area');
  const [areaVal, setAreaVal] = useState('2');
  const [areaUnit, setAreaUnit] = useState<AreaUnitId>('acre');
  const [lengthVal, setLengthVal] = useState('200');
  const [widthVal, setWidthVal] = useState('217.8');
  const [dimUnit, setDimUnit] = useState<'ft' | 'm'>('ft');
  const [ratePerAcre, setRatePerAcre] = useState('1800');
  const [hours, setHours] = useState('2');
  const [minutes, setMinutes] = useState('30');
  const [ratePerHour, setRatePerHour] = useState('800');
  const [dieselCost, setDieselCost] = useState('0');
  const [driverCost, setDriverCost] = useState('0');
  const [savedToast, setSavedToast] = useState(false);

  const calc = useMemo(() => {
    const unitMeta = AREA_UNITS.find((u) => u.id === areaUnit) ?? AREA_UNITS[0];
    let acres = 0;
    let baseCharge = 0;

    if (mode === 'area') {
      acres = Math.max(0, Number(areaVal) || 0) * unitMeta.toAcres;
      baseCharge = acres * Math.max(0, Number(ratePerAcre) || 0);
    } else if (mode === 'dimensions') {
      const l = Math.max(0, Number(lengthVal) || 0);
      const w = Math.max(0, Number(widthVal) || 0);
      const sqFt = dimUnit === 'ft' ? l * w : l * w * 10.7639;
      acres = sqFt / 43560;
      baseCharge = acres * Math.max(0, Number(ratePerAcre) || 0);
    } else {
      const totalHours = Math.max(0, Number(hours) || 0) + Math.max(0, Number(minutes) || 0) / 60;
      baseCharge = totalHours * Math.max(0, Number(ratePerHour) || 0);
    }

    const diesel = Math.max(0, Number(dieselCost) || 0);
    const driver = Math.max(0, Number(driverCost) || 0);
    const total = baseCharge + diesel + driver;

    return {
      acres,
      guntas: acres * 40,
      hectares: acres / 2.47105,
      sqft: acres * 43560,
      baseCharge,
      diesel,
      driver,
      total,
    };
  }, [mode, areaVal, areaUnit, lengthVal, widthVal, dimUnit, ratePerAcre, hours, minutes, ratePerHour, dieselCost, driverCost]);

  const handleSave = () => {
    if (calc.total <= 0) return;
    const note =
      mode === 'time'
        ? `Tractor work: ${hours}h ${minutes}m`
        : `Tractor work: ${calc.acres.toFixed(2)} acre (${calc.guntas.toFixed(1)} gunta)`;
    onSaveExpense({
      id: `exp-${Date.now()}`,
      kind: 'expense',
      category: 'Tractor',
      amount: Math.round(calc.total),
      note,
      date: todayIso(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div className="lg:col-span-3 glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
            <Tractor className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">Tractor Calculator (Area)</h3>
            <p className="text-xs text-slate-500">Calculate ploughing bill by land area, field size, or hours</p>
          </div>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F2] rounded-xl">
          {([
            { id: 'area', label: 'By Area' },
            { id: 'dimensions', label: 'Length × Width' },
            { id: 'time', label: 'By Hours' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === tab.id ? 'bg-[#0D6B2E] text-white shadow-xs' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode === 'area' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Land Area</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={areaVal}
                onChange={(e) => setAreaVal(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Unit</span>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as AreaUnitId)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="col-span-2 space-y-1 text-xs font-semibold text-slate-700">
              <span>Tractor Rate (₹ per Acre)</span>
              <input
                type="number"
                min={0}
                value={ratePerAcre}
                onChange={(e) => setRatePerAcre(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
          </div>
        )}

        {mode === 'dimensions' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                <span>Length</span>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={lengthVal}
                  onChange={(e) => setLengthVal(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                <span>Width</span>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={widthVal}
                  onChange={(e) => setWidthVal(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-slate-700">
                <span>Unit</span>
                <select
                  value={dimUnit}
                  onChange={(e) => setDimUnit(e.target.value as 'ft' | 'm')}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="ft">Feet</option>
                  <option value="m">Meters</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-xs font-semibold text-slate-700">
              <span>Tractor Rate (₹ per Acre)</span>
              <input
                type="number"
                min={0}
                value={ratePerAcre}
                onChange={(e) => setRatePerAcre(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
          </div>
        )}

        {mode === 'time' && (
          <div className="grid grid-cols-3 gap-2.5">
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Hours</span>
              <input
                type="number"
                min={0}
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Minutes</span>
              <input
                type="number"
                min={0}
                max={59}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>₹ / Hour</span>
              <input
                type="number"
                min={0}
                value={ratePerHour}
                onChange={(e) => setRatePerHour(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Extra Diesel Cost (₹)</span>
            <input
              type="number"
              min={0}
              value={dieselCost}
              onChange={(e) => setDieselCost(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Driver Charge (₹)</span>
            <input
              type="number"
              min={0}
              value={driverCost}
              onChange={(e) => setDriverCost(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-2 rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-[#0D6B2E] uppercase tracking-wide">
            Bill Summary
          </div>
          <div className="mt-2">
            {mode !== 'time' && (
              <>
                <ResultRow label="Area in Acres" value={`${calc.acres.toFixed(2)} ac`} />
                <ResultRow label="Area in Guntas" value={`${calc.guntas.toFixed(1)} g`} />
                <ResultRow label="Area in Hectares" value={`${calc.hectares.toFixed(3)} ha`} />
                <ResultRow label="Area in Sq. Feet" value={Math.round(calc.sqft).toLocaleString('en-IN')} />
              </>
            )}
            <ResultRow label="Tractor Charge" value={formatMoney(calc.baseCharge)} />
            {calc.diesel > 0 && <ResultRow label="Diesel" value={formatMoney(calc.diesel)} />}
            {calc.driver > 0 && <ResultRow label="Driver" value={formatMoney(calc.driver)} />}
            <ResultRow label="Total Tractor Bill" value={formatMoney(calc.total)} highlight tone="green" />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
        >
          {savedToast ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Saved to Expenses!</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Save Bill to Expenses</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------------- 2. CROP PROFIT CALCULATOR (15 MAIN CROPS) ---------------- */
export function CropProfitCalculator({
  defaultCrop,
  language,
  onSaveCropExpense,
}: {
  defaultCrop: CropType;
  language: Language;
  onSaveCropExpense: (entry: CropExpenseEntry) => void;
}) {
  const [crop, setCrop] = useState<CropType>(defaultCrop);
  const [acres, setAcres] = useState('2');
  const [yieldPerAcre, setYieldPerAcre] = useState('17');
  const [pricePerQtl, setPricePerQtl] = useState('2300');
  const [costPerAcre, setCostPerAcre] = useState(String(DEFAULT_COST_PER_ACRE[defaultCrop]));
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    const spec = CROP_SPECS[crop];
    const estQtlPerAcre = Math.max(2, Math.round(spec.baseYield * 4.047 * 10) / 10);
    const mandi = MANDI_RATES.find((m) => m.commodity.toLowerCase() === crop.toLowerCase());
    setYieldPerAcre(String(estQtlPerAcre));
    setPricePerQtl(String(mandi ? mandi.modalPrice : 2500));
    setCostPerAcre(String(DEFAULT_COST_PER_ACRE[crop]));
  }, [crop]);

  const calc = useMemo(() => {
    const ac = Math.max(0, Number(acres) || 0);
    const ypa = Math.max(0, Number(yieldPerAcre) || 0);
    const price = Math.max(0, Number(pricePerQtl) || 0);
    const cpa = Math.max(0, Number(costPerAcre) || 0);

    const totalQtl = ac * ypa;
    const revenue = totalQtl * price;
    const totalCost = ac * cpa;
    const profit = revenue - totalCost;
    const profitPerAcre = ac > 0 ? profit / ac : 0;
    const roi = totalCost > 0 ? (profit / totalCost) * 100 : 0;
    const breakEvenPrice = totalQtl > 0 ? totalCost / totalQtl : 0;

    return { totalQtl, revenue, totalCost, profit, profitPerAcre, roi, breakEvenPrice };
  }, [acres, yieldPerAcre, pricePerQtl, costPerAcre]);

  const handleSaveCost = () => {
    if (calc.totalCost <= 0) return;
    onSaveCropExpense({
      id: `cexp-${Date.now()}`,
      crop,
      category: 'Other',
      amount: Math.round(calc.totalCost),
      note: `Estimated season cost (${acres} acre ${crop})`,
      date: todayIso(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div className="lg:col-span-3 glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">Crop Calculator</h3>
            <p className="text-xs text-slate-500">Estimate harvest, revenue &amp; net profit for your 15 main crops</p>
          </div>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-slate-700">
          <span>Select Crop (15 Main Crops)</span>
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value as CropType)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            {MAIN_CROPS.map((c) => (
              <option key={c.value} value={c.value}>
                {formatCropLabel(c.value, language)}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Farm Area (Acres)</span>
            <input
              type="number"
              min={0.1}
              step="0.1"
              value={acres}
              onChange={(e) => setAcres(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Expected Yield (Qtl / Acre)</span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={yieldPerAcre}
              onChange={(e) => setYieldPerAcre(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Selling Price (₹ / Quintal)</span>
            <input
              type="number"
              min={0}
              value={pricePerQtl}
              onChange={(e) => setPricePerQtl(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Total Cost (₹ / Acre)</span>
            <input
              type="number"
              min={0}
              value={costPerAcre}
              onChange={(e) => setCostPerAcre(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
        </div>

        <p className="text-[11px] text-slate-500 bg-[#F5F8F5] rounded-xl px-3 py-2">
          Yield and mandi price auto-fill from KisanMitra averages for <strong>{formatCropLabel(crop, language)}</strong>. Edit them with your local rates anytime.
        </p>
      </div>

      <div className="lg:col-span-2 rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-[#0D6B2E] uppercase tracking-wide">
            Profit Estimate
          </div>
          <div className="mt-2">
            <ResultRow label="Total Harvest" value={`${calc.totalQtl.toFixed(1)} qtl`} />
            <ResultRow label="Gross Revenue" value={formatMoney(calc.revenue)} />
            <ResultRow label="Total Farming Cost" value={formatMoney(calc.totalCost)} tone="amber" />
            <ResultRow
              label={calc.profit >= 0 ? 'Net Profit' : 'Net Loss'}
              value={formatMoney(calc.profit)}
              highlight
              tone={calc.profit >= 0 ? 'green' : 'red'}
            />
            <ResultRow
              label="Profit per Acre"
              value={formatMoney(calc.profitPerAcre)}
              tone={calc.profitPerAcre >= 0 ? 'green' : 'red'}
            />
            <ResultRow label="Break-even Price" value={`${formatMoney(calc.breakEvenPrice)}/qtl`} />
            <ResultRow label="Return on Cost" value={`${calc.roi.toFixed(1)}%`} />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveCost}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
        >
          {savedToast ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Saved to Crop Expenses!</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Save Cost to Crop Expenses</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------------- 3. INTEREST CALCULATOR ---------------- */
export function InterestCalculator() {
  const [mode, setMode] = useState<'simple' | 'compound' | 'village'>('village');
  const [principal, setPrincipal] = useState('50000');
  const [rate, setRate] = useState('2'); // 2% per month for village mode
  const [duration, setDuration] = useState('12');
  const [durUnit, setDurUnit] = useState<'months' | 'years'>('months');
  const [compFreq, setCompFreq] = useState<1 | 2 | 4>(1);

  const handleModeChange = (next: 'simple' | 'compound' | 'village') => {
    setMode(next);
    if (next === 'village') {
      setRate('2');
      setDurUnit('months');
      setDuration('12');
    } else {
      setRate('9');
      setDurUnit('years');
      setDuration('1');
    }
  };

  const calc = useMemo(() => {
    const p = Math.max(0, Number(principal) || 0);
    const r = Math.max(0, Number(rate) || 0);
    const d = Math.max(0, Number(duration) || 0);
    const months = durUnit === 'months' ? d : d * 12;
    const years = durUnit === 'years' ? d : d / 12;

    let interest = 0;
    if (mode === 'village') {
      // ₹X per ₹100 per month (simple monthly rate)
      interest = p * (r / 100) * months;
    } else if (mode === 'simple') {
      interest = p * (r / 100) * years;
    } else {
      interest = p * Math.pow(1 + r / 100 / compFreq, compFreq * years) - p;
    }

    const total = p + interest;
    const principalShare = total > 0 ? Math.round((p / total) * 100) : 100;
    return { p, interest, total, months, years, principalShare };
  }, [mode, principal, rate, duration, durUnit, compFreq]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div className="lg:col-span-3 glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">Interest Calculator</h3>
            <p className="text-xs text-slate-500">Village monthly rate (₹/100), Simple &amp; Compound interest</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F2] rounded-xl">
          {([
            { id: 'village', label: 'Village Monthly' },
            { id: 'simple', label: 'Simple' },
            { id: 'compound', label: 'Compound' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleModeChange(t.id)}
              className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                mode === t.id ? 'bg-[#0D6B2E] text-white shadow-xs' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 space-y-1 text-xs font-semibold text-slate-700">
            <span>Amount / Principal (₹)</span>
            <input
              type="number"
              min={0}
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>
              {mode === 'village' ? 'Rate (₹ per ₹100 / month)' : 'Annual Rate (% / year)'}
            </span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Time</span>
              <input
                type="number"
                min={0}
                step="0.5"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Unit</span>
              <select
                value={durUnit}
                onChange={(e) => setDurUnit(e.target.value as 'months' | 'years')}
                className="w-full px-2 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </label>
          </div>
        </div>

        {mode === 'compound' && (
          <label className="block space-y-1 text-xs font-semibold text-slate-700">
            <span>Compounding Frequency</span>
            <select
              value={compFreq}
              onChange={(e) => setCompFreq(Number(e.target.value) as 1 | 2 | 4)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
            >
              <option value={1}>Yearly</option>
              <option value={2}>Half-Yearly</option>
              <option value={4}>Quarterly</option>
            </select>
          </label>
        )}
      </div>

      <div className="lg:col-span-2 rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-5 space-y-4">
        <div className="text-xs font-bold text-[#0D6B2E] uppercase tracking-wide">
          Interest Result
        </div>
        <div>
          <ResultRow label="Principal Amount" value={formatMoney(calc.p)} />
          <ResultRow label="Total Interest" value={formatMoney(calc.interest)} tone="amber" />
          <ResultRow label="Duration" value={`${calc.months.toFixed(1)} months`} />
          <ResultRow label="Total Payable" value={formatMoney(calc.total)} highlight tone="green" />
        </div>

        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full overflow-hidden bg-amber-400 flex">
            <div className="bg-[#0D6B2E] h-full" style={{ width: `${calc.principalShare}%` }} />
          </div>
          <div className="flex justify-between text-[11px] font-semibold text-slate-600">
            <span className="text-[#0D6B2E]">Principal {calc.principalShare}%</span>
            <span className="text-amber-700">Interest {100 - calc.principalShare}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 4. EMI CALCULATOR ---------------- */
export function EmiCalculator() {
  const [amount, setAmount] = useState('500000');
  const [rate, setRate] = useState('9.5');
  const [tenure, setTenure] = useState('5');
  const [unit, setUnit] = useState<'years' | 'months'>('years');

  const calc = useMemo(() => {
    const p = Math.max(0, Number(amount) || 0);
    const annualRate = Math.max(0, Number(rate) || 0);
    const n = Math.max(1, Math.round(unit === 'years' ? (Number(tenure) || 1) * 12 : Number(tenure) || 1));
    const r = annualRate / 12 / 100;

    const emi = r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPay = emi * n;
    const totalInterest = totalPay - p;
    const pShare = totalPay > 0 ? Math.round((p / totalPay) * 100) : 100;

    return { p, n, emi, totalPay, totalInterest, pShare };
  }, [amount, rate, tenure, unit]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div className="lg:col-span-3 glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">EMI Calculator</h3>
            <p className="text-xs text-slate-500">Tractor, KCC, pump &amp; equipment loan monthly EMI</p>
          </div>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-slate-700">
          <span>Loan Amount (₹)</span>
          <input
            type="number"
            min={1000}
            step={1000}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Interest Rate (% / year)</span>
            <input
              type="number"
              min={0}
              max={40}
              step="0.1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Tenure</span>
              <input
                type="number"
                min={1}
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>Unit</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as 'years' | 'months')}
                className="w-full px-2 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-5 space-y-4">
        <div className="text-xs font-bold text-[#0D6B2E] uppercase tracking-wide">
          Monthly EMI Plan
        </div>
        <div className="rounded-xl bg-white border border-[#CDE7D0] p-4 text-center">
          <div className="text-xs font-semibold text-slate-500">Monthly EMI</div>
          <div className="font-display text-3xl font-extrabold text-[#0D6B2E] tabular-nums mt-1">
            {formatMoney(calc.emi)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">for {calc.n} months</div>
        </div>

        <div>
          <ResultRow label="Loan Principal" value={formatMoney(calc.p)} />
          <ResultRow label="Total Interest" value={formatMoney(calc.totalInterest)} tone="amber" />
          <ResultRow label="Total Payable" value={formatMoney(calc.totalPay)} highlight tone="green" />
        </div>

        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full overflow-hidden bg-amber-400 flex">
            <div className="bg-[#0D6B2E] h-full" style={{ width: `${calc.pShare}%` }} />
          </div>
          <div className="flex justify-between text-[11px] font-semibold text-slate-600">
            <span className="text-[#0D6B2E]">Loan {calc.pShare}%</span>
            <span className="text-amber-700">Interest {100 - calc.pShare}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 5. SIP CALCULATOR ---------------- */
export function SipCalculator() {
  const [monthly, setMonthly] = useState('3000');
  const [annualReturn, setAnnualReturn] = useState('12');
  const [years, setYears] = useState('10');

  const calc = useMemo(() => {
    const p = Math.max(0, Number(monthly) || 0);
    const rate = Math.max(0, Number(annualReturn) || 0);
    const yrs = Math.max(1, Number(years) || 1);
    const n = Math.round(yrs * 12);
    const r = rate / 12 / 100;

    const invested = p * n;
    const futureValue =
      r === 0 ? invested : p * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const gain = Math.max(0, futureValue - invested);
    const investedShare = futureValue > 0 ? Math.round((invested / futureValue) * 100) : 100;

    return { invested, futureValue, gain, investedShare, n };
  }, [monthly, annualReturn, years]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div className="lg:col-span-3 glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">SIP Calculator</h3>
            <p className="text-xs text-slate-500">Plan monthly savings growth for future farm &amp; family goals</p>
          </div>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-slate-700">
          <span>Monthly Saving / SIP (₹)</span>
          <input
            type="number"
            min={100}
            step={100}
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Expected Return (% / year)</span>
            <input
              type="number"
              min={1}
              max={30}
              step="0.5"
              value={annualReturn}
              onChange={(e) => setAnnualReturn(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Time Period (Years)</span>
            <input
              type="number"
              min={1}
              max={40}
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-2 rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-5 space-y-4">
        <div className="text-xs font-bold text-[#0D6B2E] uppercase tracking-wide">
          Future Value Estimate
        </div>
        <div>
          <ResultRow label="Total Invested" value={formatMoney(calc.invested)} />
          <ResultRow label="Estimated Returns" value={formatMoney(calc.gain)} tone="green" />
          <ResultRow label="Maturity Value" value={formatMoney(calc.futureValue)} highlight tone="green" />
        </div>

        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full overflow-hidden bg-[#16A34A] flex">
            <div className="bg-slate-600 h-full" style={{ width: `${calc.investedShare}%` }} />
          </div>
          <div className="flex justify-between text-[11px] font-semibold text-slate-600">
            <span>Invested {calc.investedShare}%</span>
            <span className="text-[#0D6B2E]">Returns {100 - calc.investedShare}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
