import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Info,
  Leaf,
  MapPin,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sprout,
  Sun,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AdvisoryPlan,
  ClusterId,
  ClusterProfile,
  CropType,
  FarmInputs,
  Language,
  LiveLocation,
  LiveWeatherInfo,
  YieldPrediction,
} from '../types/agri';
import { CROP_SPECS, formatCropLabel, HERO_BANNER_URL, MAIN_CROPS } from '../data/agriData';
import { buildLocalizedAdvisory, I18N, type Translations } from '../data/i18n';
import { reverseGeocodeDetails } from '../services/weatherApi';
import { YieldGauge } from './YieldGauge';
import { stopAllSpeech, VoiceReaderButton } from './VoiceReaderButton';
import { LiveFarmMap } from './LiveFarmMap';

interface AdvisoryHubProps {
  inputs: FarmInputs;
  onChangeInputs: (next: FarmInputs) => void;
  onReset: () => void;
  prediction: YieldPrediction;
  baselineYield: number;
  cluster: ClusterProfile;
  advisory: AdvisoryPlan;
  language: Language;
  t: Translations;
  onOpenClusterTab: () => void;
  onOpenLocationPicker: () => void;
  liveLocation: LiveLocation;
  liveWeather: LiveWeatherInfo | null;
  onSelectLocation: (loc: LiveLocation) => void;
}

const FRIENDLY_CLUSTER_NAME: Record<ClusterId, string> = {
  'optimal-monsoon': 'Balanced & Good Land',
  'high-moisture-fertile': 'Wet & Rich Land',
  'arid-low-nitrogen': 'Dry & Hungry Soil',
  'high-heat-stress': 'Hot & Dry Land',
};

interface SliderControlProps {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  statusWord?: string;
  onChange: (val: number) => void;
}

function SliderControl({
  id,
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  statusWord,
  onChange,
}: SliderControlProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            aria-label={`${label} value`}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChange(Math.max(min, Math.min(max, parsed)));
              }
            }}
            className="w-18 px-2 py-1 text-right text-sm font-mono font-semibold tabular-nums text-[#0F172A] bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
          />
          <span className="text-xs text-slate-500 font-mono w-10">{unit}</span>
        </div>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ '--range-progress': `${pct}%` } as React.CSSProperties}
        className="agri-slider w-full"
      />

      <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
        <span>Low</span>
        {statusWord && <span className="font-medium text-emerald-800">{statusWord}</span>}
        <span>High</span>
      </div>
    </div>
  );
}

interface QuickChoiceRowProps {
  icon: typeof Droplets;
  iconColor: string;
  label: string;
  active: 'low' | 'good' | 'high';
  options: [string, string, string];
  onPick: (choice: 'low' | 'good' | 'high') => void;
}

function QuickChoiceRow({
  icon: Icon,
  iconColor,
  label,
  active,
  options,
  onPick,
}: QuickChoiceRowProps) {
  const keys: Array<'low' | 'good' | 'high'> = ['low', 'good', 'high'];
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
        <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
        <span>{label}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {keys.map((key, idx) => {
          const isSelected = active === key;
          const activeStyles =
            key === 'good'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
              : key === 'low'
              ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
              : 'bg-[#0D6B2E] text-white border-[#0D6B2E] shadow-xs';
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPick(key)}
              className={`py-2.5 px-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? activeStyles
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-500/50 hover:bg-emerald-50/40'
              }`}
            >
              {options[idx]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AdvisoryHub({
  inputs,
  onChangeInputs,
  onReset,
  prediction,
  baselineYield,
  cluster,
  advisory,
  language,
  t,
  onOpenClusterTab,
  onOpenLocationPicker,
  liveLocation,
  liveWeather,
  onSelectLocation,
}: AdvisoryHubProps) {
  const [showExactSliders, setShowExactSliders] = useState(false);
  const [limitationsOpen, setLimitationsOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<Language>(language);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [pinningMap, setPinningMap] = useState(false);

  const handleMapTap = async (lat: number, lng: number) => {
    setPinningMap(true);
    onSelectLocation({
      name: `${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E`,
      latitude: lat,
      longitude: lng,
      isLiveGps: true,
    });
    try {
      const details = await reverseGeocodeDetails(lat, lng);
      onSelectLocation({
        name: details.name,
        village: details.village,
        district: details.district,
        state: details.state,
        latitude: lat,
        longitude: lng,
        isLiveGps: true,
      });
    } finally {
      setPinningMap(false);
    }
  };

  useEffect(() => {
    setVoiceLang(language);
    setVoiceNote(null);
    stopAllSpeech();
  }, [language]);

  const voiceAdvisory = voiceLang === language ? advisory : buildLocalizedAdvisory(inputs, voiceLang);
  const voiceStrings = I18N[voiceLang];
  const irrigationSpeech = `${voiceStrings.irrigationHeading}. ${voiceAdvisory.irrigation.join('. ')}`;
  const fertilizerSpeech = `${voiceStrings.fertilizerHeading}. ${voiceAdvisory.fertilizer.join('. ')}`;
  const pestSpeech = `${voiceStrings.pestHeading}. ${voiceAdvisory.pestPrevention.join('. ')}`;
  const allAdvisorySpeech = `${voiceStrings.advisoryTitle}. ${formatCropLabel(inputs.crop, voiceLang)}. ${irrigationSpeech}. ${fertilizerSpeech}. ${pestSpeech}`;
  const listenAllLabel =
    voiceLang === 'kn' ? 'ಎಲ್ಲಾ ಆಲಿಸಿ' : voiceLang === 'hi' ? 'सब सुनें' : 'Listen All';

  const spec = CROP_SPECS[inputs.crop];
  const simDelta = Number((prediction.predictedYield - baselineYield).toFixed(2));
  const quintalsPerAcre = (prediction.predictedYield * 4.047).toFixed(1);

  const comparisonData = [
    { name: 'Your Field', yield: prediction.predictedYield, color: '#22C55E' },
    { name: t.regionalAvg, yield: prediction.regionalAvg, color: '#0F2A1D' },
    { name: 'Best Possible', yield: prediction.potentialMax, color: '#94A3B8' },
  ];

  const plainSummary =
    prediction.healthStatus === 'Healthy'
      ? `Your ${formatCropLabel(inputs.crop, 'en')} field looks healthy! Expect about ${quintalsPerAcre} quintals per acre.`
      : prediction.healthStatus === 'At Risk'
      ? `Your ${formatCropLabel(inputs.crop, 'en')} crop needs a little care. Follow the simple tips below.`
      : `Action needed: Your ${formatCropLabel(inputs.crop, 'en')} crop is under stress from weather or soil.`;

  const friendlyCluster = FRIENDLY_CLUSTER_NAME[cluster.id] ?? cluster.shortName;

  const statusMeta =
    prediction.healthStatus === 'Healthy'
      ? {
          label: t.healthy,
          sub: 'Everything looks great',
          color: 'text-emerald-800',
          icon: CheckCircle2,
          iconColor: 'text-emerald-600',
        }
      : prediction.healthStatus === 'At Risk'
      ? {
          label: t.atRisk,
          sub: 'Check watering & soil food',
          color: 'text-amber-800',
          icon: AlertTriangle,
          iconColor: 'text-amber-500',
        }
      : {
          label: t.diseased,
          sub: 'Care needed today',
          color: 'text-red-800',
          icon: ShieldAlert,
          iconColor: 'text-red-600',
        };

  const riskLabel =
    prediction.riskLevel === 'Low'
      ? t.low
      : prediction.riskLevel === 'Moderate'
      ? t.moderate
      : t.high;

  const riskNote =
    prediction.stressFactors.length === 0
      ? 'No problems found'
      : prediction.stressFactors.length === 1
      ? '1 thing to check'
      : `${prediction.stressFactors.length} things to check`;

  const StatusIcon = statusMeta.icon;

  const update = <K extends keyof FarmInputs>(key: K, value: FarmInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const soilLevel: 'low' | 'good' | 'high' =
    inputs.nitrogen < spec.optN * 0.78 ? 'low' : inputs.nitrogen > spec.optN * 1.25 ? 'high' : 'good';
  const rainLevel: 'low' | 'good' | 'high' =
    inputs.rainfall < spec.optRainfall[0] ? 'low' : inputs.rainfall > spec.optRainfall[1] ? 'high' : 'good';
  const heatLevel: 'low' | 'good' | 'high' =
    inputs.temperature < spec.optTemp[0] ? 'low' : inputs.temperature > spec.optTemp[1] ? 'high' : 'good';
  const phLevel: 'low' | 'good' | 'high' =
    inputs.ph < spec.optPh[0] ? 'low' : inputs.ph > spec.optPh[1] ? 'high' : 'good';

  const setSoilQuick = (level: 'low' | 'good' | 'high') => {
    const mult = level === 'low' ? 0.45 : level === 'good' ? 1.0 : 1.42;
    onChangeInputs({
      ...inputs,
      nitrogen: Math.round(Math.min(175, spec.optN * mult)),
      phosphorus: Math.round(Math.min(115, spec.optP * (level === 'low' ? 0.55 : level === 'good' ? 1.0 : 1.25))),
      potassium: Math.round(Math.min(115, spec.optK * (level === 'low' ? 0.58 : level === 'good' ? 1.0 : 1.25))),
    });
  };

  const setRainQuick = (level: 'low' | 'good' | 'high') => {
    const [rMin, rMax] = spec.optRainfall;
    const nextRain = level === 'low' ? Math.max(28, Math.round(rMin * 0.55)) : level === 'good' ? Math.round((rMin + rMax) / 2) : Math.min(340, Math.round(rMax * 1.25));
    const nextHum = level === 'low' ? 40 : level === 'good' ? Math.round((spec.optHumidity[0] + spec.optHumidity[1]) / 2) : 88;
    onChangeInputs({ ...inputs, rainfall: nextRain, humidity: nextHum });
  };

  const setHeatQuick = (level: 'low' | 'good' | 'high') => {
    const [tMin, tMax] = spec.optTemp;
    const nextTemp = level === 'low' ? Math.max(12, Math.round(tMin - 5)) : level === 'good' ? Math.round((tMin + tMax) / 2) : Math.min(43, Math.round(tMax + 7));
    onChangeInputs({ ...inputs, temperature: nextTemp });
  };

  const setPhQuick = (level: 'low' | 'good' | 'high') => {
    const [pMin, pMax] = spec.optPh;
    const nextPh = level === 'low' ? Number(Math.max(4.5, pMin - 0.9).toFixed(1)) : level === 'good' ? Number(((pMin + pMax) / 2).toFixed(1)) : Number(Math.min(8.6, pMax + 1.0).toFixed(1));
    onChangeInputs({ ...inputs, ph: nextPh });
  };

  const levelWord = (val: number, min: number, max: number) => {
    if (val < min) return 'A bit low';
    if (val > max) return 'A bit high';
    return 'Just right';
  };

  return (
    <div className="space-y-6">
      {/* Compact editorial hero strip */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-950/10 min-h-[132px] flex items-end">
        <img
          src={HERO_BANNER_URL}
          alt="Green terraced farmland at sunrise"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0D6B2E]/92 via-[#0D6B2E]/78 to-[#0D6B2E]/35"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full px-6 py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-emerald-200/90">
              {inputs.region} · {inputs.crop} · {friendlyCluster}
            </p>
            <h2 className="font-display text-xl sm:text-[26px] font-bold text-white leading-tight [text-wrap:balance]">
              {plainSummary}
            </h2>
          </div>
          <div className="text-left sm:text-right text-emerald-100/90 text-xs tabular-nums shrink-0">
            <div>≈ {prediction.predictedYield.toFixed(1)} tons per hectare</div>
            <div className="text-emerald-300/85 mt-0.5">Tap any button below to compare</div>
          </div>
        </div>
      </div>

      {/* 4 Simple KPI Cards */}
      <section aria-label="Key farm metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs font-medium text-slate-500">{t.predictedYield}</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tabular-nums text-[#0F172A]">
              {quintalsPerAcre}
            </span>
            <span className="text-xs font-medium text-slate-500">quintals / acre</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs tabular-nums">
            {prediction.deltaPercent >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span className={prediction.deltaPercent >= 0 ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {prediction.deltaPercent >= 0 ? 'Better than' : 'Below'} area average
            </span>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs font-medium text-slate-500">{t.cropHealth}</span>
          <div className="mt-2 flex items-center gap-2.5">
            <StatusIcon className={`w-6 h-6 shrink-0 ${statusMeta.iconColor}`} />
            <span className={`font-display text-2xl font-bold ${statusMeta.color}`}>
              {statusMeta.label}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 truncate">{statusMeta.sub}</p>
        </div>

        <button
          type="button"
          onClick={onOpenClusterTab}
          className="glass-panel rounded-xl p-5 flex flex-col justify-between text-left hover:border-emerald-600/35 transition-colors cursor-pointer"
        >
          <span className="text-xs font-medium text-slate-500">{t.farmCluster}</span>
          <div className="mt-2 font-display text-xl font-bold text-[#0D6B2E] leading-snug">
            {friendlyCluster}
          </div>
          <span className="mt-2 text-xs text-emerald-700 font-medium">
            See best crops for your land →
          </span>
        </button>

        <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs font-medium text-slate-500">{t.riskLevel}</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-display text-3xl font-bold ${
                prediction.riskLevel === 'Low'
                  ? 'text-emerald-700'
                  : prediction.riskLevel === 'Moderate'
                  ? 'text-amber-600'
                  : 'text-red-600'
              }`}
            >
              {riskLabel}
            </span>
            <span className="text-xs text-slate-500">{riskNote}</span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                prediction.riskLevel === 'Low'
                  ? 'bg-emerald-500 w-1/4'
                  : prediction.riskLevel === 'Moderate'
                  ? 'bg-amber-500 w-3/5'
                  : 'bg-red-500 w-11/12'
              }`}
            />
          </div>
        </div>
      </section>

      {/* Main Split: Easy 1-Tap Field Picker + Harvest Forecast */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 flex flex-col space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">Tell Us About Your Field</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick your crop and tap simple choices — no lab numbers needed!
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.resetDefaults}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="crop-select" className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.cropType} (15 Main Crops)
              </label>
              <select
                id="crop-select"
                value={inputs.crop}
                onChange={(e) => update('crop', e.target.value as CropType)}
                className="w-full px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
              >
                {MAIN_CROPS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {formatCropLabel(c.value, 'en')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.region} (Village, District &amp; State)
              </span>
              <button
                type="button"
                onClick={onOpenLocationPicker}
                className="w-full px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-200 hover:border-emerald-500 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-[#0D6B2E] shrink-0" />
                  <span className="truncate text-[#0F172A]">{liveLocation.name || inputs.region}</span>
                </span>
                <span className="text-[11px] font-bold text-[#0D6B2E] shrink-0">Change</span>
              </button>
            </div>
          </div>

          {/* Live Interactive Farm Map inside Farm Check */}
          <div className="space-y-1.5">
            <LiveFarmMap
              location={liveLocation}
              weather={liveWeather}
              heightClass="h-[220px] sm:h-[250px]"
              interactivePin={true}
              onMapClick={(lat, lng) => void handleMapTap(lat, lng)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {liveLocation.village && (
                  <span className="px-2 py-0.5 rounded-full bg-[#EBF7EC] text-[#0D6B2E] font-bold">
                    {liveLocation.village}
                  </span>
                )}
                {liveLocation.district && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {liveLocation.district}
                  </span>
                )}
                {liveLocation.state && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {liveLocation.state}
                  </span>
                )}
                {!liveLocation.village && !liveLocation.district && !liveLocation.state && (
                  <span>
                    {pinningMap ? 'Updating village & district...' : 'Tap the map or Change to pick village, district & state'}
                  </span>
                )}
              </div>
              <span className="tabular-nums shrink-0 font-medium text-slate-600">
                {liveLocation.latitude.toFixed(4)}°N, {liveLocation.longitude.toFixed(4)}°E
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 pt-2">
            <QuickChoiceRow
              icon={Droplets}
              iconColor="text-emerald-600"
              label="Rain / Water in Your Field"
              active={rainLevel}
              options={['Dry / Less', 'Just Right', 'Very Wet']}
              onPick={setRainQuick}
            />
            <QuickChoiceRow
              icon={Sun}
              iconColor="text-amber-500"
              label="How Is the Weather?"
              active={heatLevel}
              options={['Cool', 'Comfortable', 'Very Hot']}
              onPick={setHeatQuick}
            />
            <QuickChoiceRow
              icon={Sprout}
              iconColor="text-emerald-700"
              label="Soil Food / Manure"
              active={soilLevel}
              options={['Needs Food', 'Good', 'Very Rich']}
              onPick={setSoilQuick}
            />
            <QuickChoiceRow
              icon={Leaf}
              iconColor="text-[#0F2A1D]"
              label="Soil Feel (Sour or Salty)"
              active={phLevel}
              options={['Sour / Acid', 'Normal', 'Salty']}
              onPick={setPhQuick}
            />
          </div>

          <div className="pt-3 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => setShowExactSliders((v) => !v)}
              aria-expanded={showExactSliders}
              className="w-full py-2.5 flex items-center justify-between text-xs font-semibold text-[#0D6B2E] hover:text-[#0A5424] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                Have a Soil Health Card? Enter exact numbers (optional)
              </span>
              {showExactSliders ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {showExactSliders && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-4">
                <SliderControl
                  id="input-n"
                  label={t.nitrogen}
                  unit="kg/ha"
                  value={inputs.nitrogen}
                  min={0}
                  max={180}
                  statusWord={levelWord(inputs.nitrogen, spec.optN * 0.78, spec.optN * 1.25)}
                  onChange={(v) => update('nitrogen', v)}
                />
                <SliderControl
                  id="input-p"
                  label={t.phosphorus}
                  unit="kg/ha"
                  value={inputs.phosphorus}
                  min={5}
                  max={120}
                  statusWord={levelWord(inputs.phosphorus, spec.optP * 0.72, spec.optP * 1.3)}
                  onChange={(v) => update('phosphorus', v)}
                />
                <SliderControl
                  id="input-k"
                  label={t.potassium}
                  unit="kg/ha"
                  value={inputs.potassium}
                  min={5}
                  max={120}
                  statusWord={levelWord(inputs.potassium, spec.optK * 0.72, spec.optK * 1.3)}
                  onChange={(v) => update('potassium', v)}
                />
                <SliderControl
                  id="input-ph"
                  label={t.soilPh}
                  unit="pH"
                  value={inputs.ph}
                  min={4.0}
                  max={9.0}
                  step={0.1}
                  statusWord={levelWord(inputs.ph, spec.optPh[0], spec.optPh[1])}
                  onChange={(v) => update('ph', v)}
                />
                <SliderControl
                  id="input-temp"
                  label={t.temperature}
                  unit="°C"
                  value={inputs.temperature}
                  min={10}
                  max={46}
                  step={0.5}
                  statusWord={levelWord(inputs.temperature, spec.optTemp[0], spec.optTemp[1])}
                  onChange={(v) => update('temperature', v)}
                />
                <SliderControl
                  id="input-humidity"
                  label={t.humidity}
                  unit="%"
                  value={inputs.humidity}
                  min={15}
                  max={98}
                  statusWord={levelWord(inputs.humidity, spec.optHumidity[0], spec.optHumidity[1])}
                  onChange={(v) => update('humidity', v)}
                />
                <div className="sm:col-span-2">
                  <SliderControl
                    id="input-rainfall"
                    label={t.rainfall}
                    unit="mm"
                    value={inputs.rainfall}
                    min={20}
                    max={350}
                    statusWord={levelWord(inputs.rainfall, spec.optRainfall[0], spec.optRainfall[1])}
                    onChange={(v) => update('rainfall', v)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Harvest Forecast */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0F172A]">{t.whatIfTitle}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{t.whatIfSubtitle}</p>
              </div>
              {Math.abs(simDelta) > 0.05 && (
                <span
                  className={`text-xs font-semibold tabular-nums whitespace-nowrap ${
                    simDelta > 0 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {simDelta > 0 ? `+${simDelta.toFixed(1)}` : simDelta.toFixed(1)} t/ha
                </span>
              )}
            </div>

            <div className="py-5">
              <YieldGauge
                value={prediction.predictedYield}
                maxValue={prediction.potentialMax}
                regionalAvg={prediction.regionalAvg}
                deltaPercent={prediction.deltaPercent}
                label={t.predictedYield}
                avgLabel={t.regionalAvg}
              />
            </div>

            <p className="text-xs text-center text-slate-600 -mt-1">
              {prediction.deltaPercent >= 0
                ? `Higher than nearby farms (about ${quintalsPerAcre} quintals per acre).`
                : 'Lower than nearby farms. Try tapping "Just Right" or "Good" soil to see how harvest improves.'}
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200/80">
            <p className="text-xs font-medium text-slate-600 mb-3">
              Compare {inputs.crop} harvest (tons per hectare)
            </p>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => [`${Number(val).toFixed(2)} t/ha`, 'Harvest']}
                    contentStyle={{
                      backgroundColor: '#0F2A1D',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#F8FAF7',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#86EFAC' }}
                    labelStyle={{ color: '#FFFFFF', fontWeight: 600 }}
                  />
                  <Bar dataKey="yield" radius={[8, 8, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                    {comparisonData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Next Steps */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200/80">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F172A]">{t.advisoryTitle}</h3>
            <span className="text-xs text-slate-500">
              For {inputs.crop} · {inputs.region}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center p-0.5 bg-[#F1F5F2] rounded-full border border-emerald-900/10"
              role="group"
              aria-label="Voice reader language"
            >
              {([
                { code: 'en', label: 'EN' },
                { code: 'kn', label: 'ಕನ್ನಡ' },
                { code: 'hi', label: 'हिन्दी' },
              ] as const).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setVoiceLang(opt.code);
                    setVoiceNote(null);
                    stopAllSpeech();
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    voiceLang === opt.code
                      ? 'bg-[#0D6B2E] text-white'
                      : 'text-slate-600 hover:text-[#0D6B2E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <VoiceReaderButton
              id="advisory-all"
              text={allAdvisorySpeech}
              language={voiceLang}
              listenLabel={listenAllLabel}
              onStatusMessage={setVoiceNote}
            />
          </div>
        </div>

        {voiceNote && (
          <p className="mt-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
            {voiceNote}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
          <div className="space-y-3 pt-1 md:pr-4">
            <div className="flex items-center justify-between gap-2 text-[#0F2A1D]">
              <div className="flex items-center gap-2 min-w-0">
                <Droplets className="w-4 h-4 text-emerald-600 shrink-0" />
                <h4 className="font-display text-sm font-bold truncate">{t.irrigationHeading}</h4>
              </div>
              <VoiceReaderButton
                id="advisory-irrigation"
                text={irrigationSpeech}
                language={voiceLang}
                compact
                onStatusMessage={setVoiceNote}
              />
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              {advisory.irrigation.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-600 font-bold select-none">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 pt-4 md:pt-1 md:px-6">
            <div className="flex items-center justify-between gap-2 text-[#0F2A1D]">
              <div className="flex items-center gap-2 min-w-0">
                <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
                <h4 className="font-display text-sm font-bold truncate">{t.fertilizerHeading}</h4>
              </div>
              <VoiceReaderButton
                id="advisory-fertilizer"
                text={fertilizerSpeech}
                language={voiceLang}
                compact
                onStatusMessage={setVoiceNote}
              />
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              {advisory.fertilizer.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-500 font-bold select-none">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 pt-4 md:pt-1 md:pl-6">
            <div className="flex items-center justify-between gap-2 text-[#0F2A1D]">
              <div className="flex items-center gap-2 min-w-0">
                <Bug className="w-4 h-4 text-emerald-600 shrink-0" />
                <h4 className="font-display text-sm font-bold truncate">{t.pestHeading}</h4>
              </div>
              <VoiceReaderButton
                id="advisory-pest"
                text={pestSpeech}
                language={voiceLang}
                compact
                onStatusMessage={setVoiceNote}
              />
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              {advisory.pestPrevention.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#0F2A1D] font-bold select-none">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Collapsible Good-to-Know Notice */}
      <section className="glass-panel rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setLimitationsOpen((v) => !v)}
          aria-expanded={limitationsOpen}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            {t.limitationsTitle}
          </span>
          {limitationsOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>
        {limitationsOpen && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-200/70 space-y-2 text-xs text-slate-600 leading-relaxed">
            {t.limitationsBody.map((item, idx) => (
              <p key={idx}>• {item}</p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
