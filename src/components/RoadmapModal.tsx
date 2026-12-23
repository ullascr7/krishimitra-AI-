import {
  Cpu,
  IndianRupee,
  Landmark,
  PhoneCall,
  Satellite,
  X,
} from 'lucide-react';
import type { Translations } from '../data/i18n';

interface RoadmapModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
}

const ROADMAP_ITEMS = [
  {
    phase: 'Phase 1 · Q1',
    title: 'IoT Soil & Micro-Climate Sensors',
    icon: Cpu,
    impact: 'Replaces manual slider entry with live LoRaWAN NPK, soil moisture, and EC probes streamed every 15 minutes.',
    outcome: 'Auto-calibrated irrigation triggers & fertigation dosing alerts.',
  },
  {
    phase: 'Phase 2 · Q2',
    title: 'Satellite NDVI Canopy Monitoring',
    icon: Satellite,
    impact: 'Integrates Sentinel-2 multispectral imagery to map chlorosis, water stress, and growth anomalies across entire villages.',
    outcome: 'Early blight and drought detection 7–10 days before visible leaf loss.',
  },
  {
    phase: 'Phase 3 · Q2',
    title: 'Live Mandi Price Profit Optimizer',
    icon: IndianRupee,
    impact: 'Combines predicted harvest tonnage with real-time APMC mandi prices across nearby districts and transport cost.',
    outcome: 'Recommends optimal crop mix and harvest selling window for net profit.',
  },
  {
    phase: 'Phase 4 · Q3',
    title: 'Offline Voice & IVR Helpline',
    icon: PhoneCall,
    impact: 'Low-bandwidth toll-free voice advisory in Kannada, Hindi, Telugu, Marathi, and Tamil for feature-phone farmers.',
    outcome: 'Removes literacy and smartphone barriers at rural last mile.',
  },
  {
    phase: 'Phase 5 · Q4',
    title: 'Government Scheme Matcher (PM-KISAN / PMFBY)',
    icon: Landmark,
    impact: 'Automatically screens farm profile eligibility for crop insurance, soil-health card subsidies, and direct income support.',
    outcome: 'Guides farmers through claim timelines when weather stress flags trigger.',
  },
];

export function RoadmapModal({ open, onClose, t }: RoadmapModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label={t.roadmapTitle}
    >
      <div
        className="absolute inset-0 bg-[#0F2A1D]/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#F8FAF7] text-[#0F172A] rounded-2xl border border-emerald-950/15 shadow-2xl">
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#0F2A1D] text-white flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold">{t.roadmapTitle}</h3>
            <p className="text-xs text-emerald-200/85 mt-0.5">{t.roadmapSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roadmap"
            className="p-1.5 rounded-lg text-emerald-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <ol className="relative space-y-6 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-px before:bg-emerald-900/15">
            {ROADMAP_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="relative pl-12">
                  <span className="absolute left-0 top-0.5 w-10 h-10 rounded-xl bg-white border border-emerald-900/15 flex items-center justify-center text-[#0F2A1D] shadow-xs">
                    <Icon className="w-4.5 h-4.5 text-emerald-700" />
                  </span>
                  <div className="bg-white rounded-xl border border-slate-200/80 p-4">
                    <div className="text-[11px] font-mono font-medium text-emerald-700">
                      {item.phase}
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#0F172A] mt-0.5">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {item.impact}
                    </p>
                    <p className="text-xs font-medium text-[#0F2A1D] mt-2">
                      Expected impact: {item.outcome}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
