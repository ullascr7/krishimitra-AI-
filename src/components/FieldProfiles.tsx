import { useState } from 'react';
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Droplets,
  Flame,
  Leaf,
  MapPin,
  Sprout,
  Sun,
  ThumbsUp,
  AlertTriangle,
} from 'lucide-react';
import type {
  ClusterId,
  ClusterProfile,
  FarmInputs,
  Language,
  ScatterRecord,
} from '../types/agri';
import { CLUSTER_PROFILES, CLUSTER_SCATTER_DATA } from '../data/agriData';
import type { Translations } from '../data/i18n';

interface FieldProfilesProps {
  inputs: FarmInputs;
  assignedCluster: ClusterProfile;
  t: Translations;
  language?: Language;
}

type AxisPairKey = 'rain-n' | 'temp-hum' | 'ph-k';

const AXIS_PAIRS: Record<
  AxisPairKey,
  {
    label: string;
    xKey: keyof ScatterRecord;
    yKey: keyof ScatterRecord;
    xLabel: string;
    yLabel: string;
    xUnit: string;
    yUnit: string;
    farmX: (f: FarmInputs) => number;
    farmY: (f: FarmInputs) => number;
  }
> = {
  'rain-n': {
    label: 'Rain vs Soil Food',
    xKey: 'rainfall',
    yKey: 'nitrogen',
    xLabel: 'Rain',
    yLabel: 'Nitrogen (N)',
    xUnit: 'mm',
    yUnit: 'kg/ha',
    farmX: (f) => f.rainfall,
    farmY: (f) => f.nitrogen,
  },
  'temp-hum': {
    label: 'Heat vs Moisture',
    xKey: 'temperature',
    yKey: 'humidity',
    xLabel: 'Temperature',
    yLabel: 'Humidity',
    xUnit: '°C',
    yUnit: '%',
    farmX: (f) => f.temperature,
    farmY: (f) => f.humidity,
  },
  'ph-k': {
    label: 'Soil pH vs Strength',
    xKey: 'ph',
    yKey: 'potassium',
    xLabel: 'Soil pH',
    yLabel: 'Potassium (K)',
    xUnit: '',
    yUnit: 'kg/ha',
    farmX: (f) => f.ph,
    farmY: (f) => f.potassium,
  },
};

interface FriendlyZoneCopy {
  title: string;
  tagline: string;
  simpleTip: string;
  cropsLabel: string[];
  badgeText: string;
  bgTint: string;
  borderTint: string;
  accentText: string;
  dotColor: string;
  icon: typeof CloudRain;
}

function getFriendlyZones(lang: Language): Record<ClusterId, FriendlyZoneCopy> {
  if (lang === 'kn') {
    return {
      'optimal-monsoon': {
        title: 'ಸಮತೋಲಿತ ಮಳೆ ಭೂಮಿ',
        tagline: 'ಸರಿಯಾದ ಮಳೆ ಮತ್ತು ಉತ್ತಮ ಮಣ್ಣು. ಹೆಚ್ಚಿನ ಬೆಳೆಗಳಿಗೆ ಬಹಳ ಒಳ್ಳೆಯದು.',
        simpleTip: 'ವಾರಕ್ಕೊಮ್ಮೆ ಮಣ್ಣಿನ ತೇವಾಂಶ ನೋಡಿ. ಕಡಿಮೆ ವೆಚ್ಚದಲ್ಲಿ ಉತ್ತಮ ಇಳುವರಿ ಬರುತ್ತದೆ.',
        cropsLabel: ['ಭತ್ತ', 'ಮೆಕ್ಕೆಜೋಳ', 'ಗೋಧಿ', 'ಟೊಮೆಟೊ'],
        badgeText: 'ಬಹಳ ಒಳ್ಳೆಯ ಭೂಮಿ',
        bgTint: 'bg-emerald-50/90',
        borderTint: 'border-emerald-300',
        accentText: 'text-emerald-800',
        dotColor: '#16A34A',
        icon: Sprout,
      },
      'high-moisture-fertile': {
        title: 'ಹೆಚ್ಚು ಮಳೆ & ಫಲವತ್ತಾದ ಭೂಮಿ',
        tagline: 'ತುಂಬಾ ನೀರು ಮತ್ತು ಬಲಿಷ್ಠ ಮಣ್ಣು. ಹೆಚ್ಚು ನೀರು ಬೇಕಾಗುವ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ.',
        simpleTip: 'ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ಎಲೆಗಳ ಮೇಲೆ ಕಲೆಗಳಿವೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
        cropsLabel: ['ಭತ್ತ', 'ಕಬ್ಬು', 'ಬಾಳೆ'],
        badgeText: 'ಹೆಚ್ಚು ತೇವಾಂಶ',
        bgTint: 'bg-[#E9F2EC]',
        borderTint: 'border-emerald-900/25',
        accentText: 'text-[#0F2A1D]',
        dotColor: '#0F2A1D',
        icon: CloudRain,
      },
      'arid-low-nitrogen': {
        title: 'ಒಣ & ಕಡಿಮೆ ಪೋಷಕಾಂಶದ ಮಣ್ಣು',
        tagline: 'ಮಳೆ ಕಡಿಮೆ ಮತ್ತು ಮಣ್ಣಿಗೆ ಹೆಚ್ಚಿನ ಸಾವಯವ ಗೊಬ್ಬರ ಬೇಕು.',
        simpleTip: 'ಕಾಂಪೋಸ್ಟ್/ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಸೇರಿಸಿ ಮತ್ತು ಹನಿ ನೀರಾವರಿ ಬಳಸಿ ನೀರನ್ನು ಉಳಿಸಿ.',
        cropsLabel: ['ಕಡಲೆಕಾಯಿ', 'ಹತ್ತಿ', 'ಸಿರಿಧಾನ್ಯ'],
        badgeText: 'ಗೊಬ್ಬರ ಬೇಕು',
        bgTint: 'bg-amber-50/90',
        borderTint: 'border-amber-300',
        accentText: 'text-amber-900',
        dotColor: '#D97706',
        icon: Sun,
      },
      'high-heat-stress': {
        title: 'ತುಂಬಾ ಬಿಸಿ & ಒಣ ಭೂಮಿ',
        tagline: 'ಬಿಸಿಲು ಹೆಚ್ಚು ಮತ್ತು ತೇವಾಂಶ ಕಡಿಮೆ. ಬಿಸಿಲು ತಡೆಯುವ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಯಿರಿ.',
        simpleTip: 'ಸಂಜೆ ವೇಳೆ ನೀರು ಹಾಯಿಸಿ ಮತ್ತು ಮಣ್ಣು ತಂಪಾಗಿಡಲು ಒಣ ಹುಲ್ಲು ಹರಡಿ.',
        cropsLabel: ['ಹತ್ತಿ', 'ಕಡಲೆಕಾಯಿ', 'ಸಜ್ಜೆ'],
        badgeText: 'ಬಿಸಿಲಿನ ಎಚ್ಚರಿಕೆ',
        bgTint: 'bg-red-50/85',
        borderTint: 'border-red-300',
        accentText: 'text-red-900',
        dotColor: '#DC2626',
        icon: Flame,
      },
    };
  }

  if (lang === 'hi') {
    return {
      'optimal-monsoon': {
        title: 'संतुलित बारिश वाली जमीन',
        tagline: 'सही बारिश और अच्छी मिट्टी। ज्यादातर फसलों के लिए सबसे बढ़िया।',
        simpleTip: 'हफ्ते में एक बार नमी जाँचें। कम खर्च में अच्छी पैदावार मिलती है।',
        cropsLabel: ['धान', 'मक्का', 'गेहूँ', 'टमाटर'],
        badgeText: 'सबसे अच्छी जमीन',
        bgTint: 'bg-emerald-50/90',
        borderTint: 'border-emerald-300',
        accentText: 'text-emerald-800',
        dotColor: '#16A34A',
        icon: Sprout,
      },
      'high-moisture-fertile': {
        title: 'अधिक पानी व उपजाऊ जमीन',
        tagline: 'खूब नमी और ताकतवर मिट्टी। ज़्यादा पानी चाहने वाली फसलों के लिए सही।',
        simpleTip: 'खेत में पानी जमा न होने दें और पत्तियों पर फफूंद के धब्बे देखते रहें।',
        cropsLabel: ['धान', 'गन्ना', 'केला'],
        badgeText: 'ज़्यादा नमी',
        bgTint: 'bg-[#E9F2EC]',
        borderTint: 'border-emerald-900/25',
        accentText: 'text-[#0F2A1D]',
        dotColor: '#0F2A1D',
        icon: CloudRain,
      },
      'arid-low-nitrogen': {
        title: 'सूखी व कम पोषण वाली मिट्टी',
        tagline: 'बारिश कम है और मिट्टी को देसी खाद की ज़रूरत है।',
        simpleTip: 'गोबर या कम्पोस्ट खाद डालें और ड्रिप सिंचाई से पानी बचाएँ।',
        cropsLabel: ['मूँगफली', 'कपास', 'बाजरा'],
        badgeText: 'खाद की ज़रूरत',
        bgTint: 'bg-amber-50/90',
        borderTint: 'border-amber-300',
        accentText: 'text-amber-900',
        dotColor: '#D97706',
        icon: Sun,
      },
      'high-heat-stress': {
        title: 'तेज़ गर्मी व सूखी जमीन',
        tagline: 'ज़्यादा गर्मी और कम पानी। गर्मी सहने वाली फसलें चुनें।',
        simpleTip: 'शाम के समय पानी दें और ज़मीन ठंडी रखने के लिए सूखी घास/पुआल बिछाएँ।',
        cropsLabel: ['कपास', 'मूँगफली', 'बाजरा'],
        badgeText: 'गर्मी से बचाव',
        bgTint: 'bg-red-50/85',
        borderTint: 'border-red-300',
        accentText: 'text-red-900',
        dotColor: '#DC2626',
        icon: Flame,
      },
    };
  }

  return {
    'optimal-monsoon': {
      title: 'Balanced & Good Land',
      tagline: 'Just the right rain and healthy soil. Great for most everyday crops.',
      simpleTip: 'Check soil moisture once a week. Your land gives strong harvest without extra cost.',
      cropsLabel: ['Rice', 'Maize', 'Wheat', 'Tomato'],
      badgeText: 'Best Growing Land',
      bgTint: 'bg-emerald-50/90',
      borderTint: 'border-emerald-300',
      accentText: 'text-emerald-800',
      dotColor: '#16A34A',
      icon: Sprout,
    },
    'high-moisture-fertile': {
      title: 'Wet & Rich Land',
      tagline: 'Plenty of rain and strong soil. Best for crops that love water.',
      simpleTip: 'Make sure extra rainwater drains out so roots stay fresh, and check leaves for spots.',
      cropsLabel: ['Rice', 'Sugarcane', 'Banana'],
      badgeText: 'Lots of Rain',
      bgTint: 'bg-[#E9F2EC]',
      borderTint: 'border-emerald-900/25',
      accentText: 'text-[#0F2A1D]',
      dotColor: '#0F2A1D',
      icon: CloudRain,
    },
    'arid-low-nitrogen': {
      title: 'Dry & Hungry Soil',
      tagline: 'Low rain and weak soil food. Needs compost and smart watering.',
      simpleTip: 'Add cow dung compost or green manure, and use drip watering to save every drop.',
      cropsLabel: ['Groundnut', 'Cotton', 'Millets'],
      badgeText: 'Needs Soil Food',
      bgTint: 'bg-amber-50/90',
      borderTint: 'border-amber-300',
      accentText: 'text-amber-900',
      dotColor: '#D97706',
      icon: Sun,
    },
    'high-heat-stress': {
      title: 'Hot & Dry Land',
      tagline: 'Very warm weather with little moisture. Pick hardy, heat-safe crops.',
      simpleTip: 'Water in the evening after 5 PM and cover soil with dry straw to keep roots cool.',
      cropsLabel: ['Cotton', 'Groundnut', 'Millets'],
      badgeText: 'Heat Care Needed',
      bgTint: 'bg-red-50/85',
      borderTint: 'border-red-300',
      accentText: 'text-red-900',
      dotColor: '#DC2626',
      icon: Flame,
    },
  };
}

function getLevelMeter(val: number, low: number, high: number, labels: [string, string, string]) {
  if (val < low) return { word: labels[0], pct: 24, bar: 'bg-amber-500', text: 'text-amber-800' };
  if (val > high) return { word: labels[2], pct: 88, bar: 'bg-[#0F2A1D]', text: 'text-[#0F2A1D]' };
  return { word: labels[1], pct: 58, bar: 'bg-emerald-500', text: 'text-emerald-800' };
}

interface MarkerProps {
  cx?: number;
  cy?: number;
}

function PulsingFarmMarker({ cx = 0, cy = 0 }: MarkerProps) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={10} fill="#22C55E" opacity={0.35} className="farm-marker-ring" />
      <circle cx={cx} cy={cy} r={8} fill="#0F2A1D" stroke="#FFFFFF" strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={3.2} fill="#22C55E" />
    </g>
  );
}

const ORDERED_ROOM_IDS: ClusterId[] = [
  'arid-low-nitrogen',
  'optimal-monsoon',
  'high-heat-stress',
  'high-moisture-fertile',
];

export function FieldProfiles({
  inputs,
  assignedCluster,
  t,
  language = 'en',
}: FieldProfilesProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<ClusterId>(assignedCluster.id);
  const [showExpertChart, setShowExpertChart] = useState(false);
  const [axisPair, setAxisPair] = useState<AxisPairKey>('rain-n');
  const [focusedCluster, setFocusedCluster] = useState<ClusterId | 'all'>('all');

  const zones = getFriendlyZones(language);
  const myZone = zones[assignedCluster.id];
  const inspectedZone = zones[selectedZoneId] ?? myZone;
  const MyIcon = myZone.icon;

  // Check if farmer's current crop matches their land type nicely
  const isCropGoodMatch = assignedCluster.suitedCrops.some(
    (c) => c.toLowerCase() === inputs.crop.toLowerCase()
  );

  // Friendly 3-bar reading directly from the farmer's active field
  const rainMeter = getLevelMeter(inputs.rainfall, 95, 225, [
    language === 'kn' ? 'ಕಡಿಮೆ ನೀರು' : language === 'hi' ? 'कम पानी' : 'Low',
    language === 'kn' ? 'ಸರಿಯಾಗಿದೆ' : language === 'hi' ? 'सही है' : 'Just Right',
    language === 'kn' ? 'ಹೆಚ್ಚು ಮಳೆ' : language === 'hi' ? 'ज़्यादा पानी' : 'Heavy',
  ]);
  const heatMeter = getLevelMeter(inputs.temperature, 18, 32, [
    language === 'kn' ? 'ತಂಪಾಗಿದೆ' : language === 'hi' ? 'ठंडा' : 'Cool',
    language === 'kn' ? 'ಸರಿಯಾಗಿದೆ' : language === 'hi' ? 'सही है' : 'Comfortable',
    language === 'kn' ? 'ತುಂಬಾ ಬಿಸಿ' : language === 'hi' ? 'तेज़ गर्मी' : 'Very Hot',
  ]);
  const foodMeter = getLevelMeter(inputs.nitrogen, 60, 125, [
    language === 'kn' ? 'ದುರ್ಬಲ' : language === 'hi' ? 'कमज़ोर' : 'Needs Food',
    language === 'kn' ? 'ಉತ್ತಮ' : language === 'hi' ? 'अच्छी' : 'Good',
    language === 'kn' ? 'ತುಂಬಾ ಬಲಿಷ್ಠ' : language === 'hi' ? 'खूब ताकतवर' : 'Very Rich',
  ]);

  const cfg = AXIS_PAIRS[axisPair];
  const groupedByCluster = CLUSTER_PROFILES.map((cluster) => ({
    cluster,
    points: CLUSTER_SCATTER_DATA.filter((r) => r.clusterId === cluster.id).map((r) => ({
      x: Number(r[cfg.xKey]),
      y: Number(r[cfg.yKey]),
      crop: r.crop,
      region: r.region,
      yield: r.yield,
      clusterName: zones[cluster.id].title,
    })),
  }));

  const activeFarmPoint = [
    {
      x: cfg.farmX(inputs),
      y: cfg.farmY(inputs),
      crop: inputs.crop,
      region: inputs.region,
      clusterName: myZone.title,
      isUser: true,
    },
  ];

  const uiText = {
    yourLandIs:
      language === 'kn'
        ? 'ನಿಮ್ಮ ಹೊಲದ ವಿಧ'
        : language === 'hi'
        ? 'आपकी ज़मीन का प्रकार'
        : 'Your Land Type Right Now',
    bestCrops:
      language === 'kn'
        ? 'ಈ ಭೂಮಿಗೆ ಉತ್ತಮ ಬೆಳೆಗಳು'
        : language === 'hi'
        ? 'इस ज़मीन के लिए सबसे अच्छी फसलें'
        : 'Best Crops to Grow Here',
    whatToDo:
      language === 'kn'
        ? 'ಒಂದು ನಿಮಿಷದ ಸಲಹೆ'
        : language === 'hi'
        ? 'आपकी ज़मीन के लिए आसान सलाह'
        : 'Simple Tip for Your Field',
    goodMatchTitle:
      language === 'kn'
        ? `ಹೌದು! ${inputs.crop} ಬೆಳೆಗೆ ಇದು ಒಳ್ಳೆಯ ಭೂಮಿ.`
        : language === 'hi'
        ? `हाँ! ${inputs.crop} के लिए यह ज़मीन बढ़िया है।`
        : `Good choice! ${inputs.crop} grows well on this land.`,
    watchMatchTitle:
      language === 'kn'
        ? `ಗಮನವಿಡಿ: ${inputs.crop} ಬೆಳೆಗೆ ಹೆಚ್ಚಿನ ಆರೈಕೆ ಬೇಕಾಗಬಹುದು. ${myZone.cropsLabel.slice(0, 2).join(' ಅಥವಾ ')} ಉತ್ತಮ.`
        : language === 'hi'
        ? `ध्यान दें: ${inputs.crop} को अतिरिक्त देखभाल चाहिए। ${myZone.cropsLabel.slice(0, 2).join(' या ')} ज़्यादा आसान रहेगा।`
        : `Heads up: ${inputs.crop} may need extra care here. ${myZone.cropsLabel.slice(0, 2).join(' or ')} fits even better.`,
    fourRoomsTitle:
      language === 'kn'
        ? '4 ರೀತಿಯ ಹೊಲಗಳನ್ನು ಹೋಲಿಸಿ ನೋಡಿ'
        : language === 'hi'
        ? '4 तरह की ज़मीनों की तुलना करें'
        : 'Compare All 4 Land Types',
    fourRoomsSub:
      language === 'kn'
        ? 'ಯಾವುದೇ ಬಣ್ಣದ ಬಾಕ್ಸ್ ಒತ್ತಿ ವಿವರಗಳನ್ನು ನೋಡಿ'
        : language === 'hi'
        ? 'किसी भी बॉक्स को दबाकर उसकी जानकारी देखें'
        : 'Tap any box to see what grows best there',
    youAreHere:
      language === 'kn' ? 'ನಿಮ್ಮ ಹೊಲ ಇಲ್ಲಿದೆ' : language === 'hi' ? 'आपका खेत यहाँ है' : 'You are here',
    expertToggle:
      language === 'kn'
        ? 'ತಾಂತ್ರಿಕ ಡೇಟಾ ನಕ್ಷೆ ತೋರಿಸಿ (ನ್ಯಾಯಾಧೀಶರಿಗಾಗಿ)'
        : language === 'hi'
        ? 'तकनीकी डेटा चार्ट दिखाएँ (जज / एक्सपर्ट के लिए)'
        : 'Show data dot chart (for judges & experts)',
  };

  return (
    <div className="space-y-6">
      {/* Simple Friendly Header */}
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0F172A]">{t.clustersTitle}</h2>
        <p className="text-sm text-slate-600 mt-1">{t.clustersSubtitle}</p>
      </div>

      {/* HERO CARD: Clear visual answer for the farmer */}
      <section className={`rounded-2xl border-2 p-6 sm:p-7 ${myZone.bgTint} ${myZone.borderTint}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
              style={{ backgroundColor: myZone.dotColor }}
            >
              <MyIcon className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <div className={`text-xs font-semibold ${myZone.accentText}`}>
                {uiText.yourLandIs} · {inputs.region}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
                {myZone.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {myZone.tagline}
              </p>
            </div>
          </div>

          {/* Crop Fit Instant Answer */}
          <div className="bg-white/95 rounded-xl border border-black/5 p-4 lg:max-w-xs shrink-0 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              {isCropGoodMatch ? (
                <ThumbsUp className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <span>{inputs.crop}</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {isCropGoodMatch ? uiText.goodMatchTitle : uiText.watchMatchTitle}
            </p>
          </div>
        </div>

        {/* 3 Visual Gauges: Rain, Heat, Soil Food */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-black/8">
          <div className="bg-white/90 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-emerald-600" />
                {t.rainfall}
              </span>
              <span className={`font-bold ${rainMeter.text}`}>{rainMeter.word}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${rainMeter.bar}`}
                style={{ width: `${rainMeter.pct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">{inputs.rainfall} mm</div>
          </div>

          <div className="bg-white/90 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-amber-500" />
                {t.temperature}
              </span>
              <span className={`font-bold ${heatMeter.text}`}>{heatMeter.word}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${heatMeter.bar}`}
                style={{ width: `${heatMeter.pct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">{inputs.temperature} °C</div>
          </div>

          <div className="bg-white/90 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-emerald-700" />
                {language === 'kn' ? 'ಮಣ್ಣಿನ ಶಕ್ತಿ' : language === 'hi' ? 'मिट्टी की ताकत' : 'Soil Food'}
              </span>
              <span className={`font-bold ${foodMeter.text}`}>{foodMeter.word}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${foodMeter.bar}`}
                style={{ width: `${foodMeter.pct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">Nitrogen: {inputs.nitrogen}</div>
          </div>
        </div>

        {/* Simple Tip + Best Crops Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="bg-white/90 rounded-xl p-4">
            <div className="text-xs font-semibold text-slate-500 mb-2">{uiText.bestCrops}</div>
            <div className="flex flex-wrap gap-2">
              {myZone.cropsLabel.map((cropName) => (
                <span
                  key={cropName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F2A1D] text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                  {cropName}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white/90 rounded-xl p-4">
            <div className="text-xs font-semibold text-slate-500 mb-1.5">{uiText.whatToDo}</div>
            <p className="text-sm text-[#0F172A] font-medium leading-relaxed">{myZone.simpleTip}</p>
          </div>
        </div>
      </section>

      {/* SIMPLE 4-BOX LAND MAP (Zero confusing scatter dots!) */}
      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F172A]">
              {uiText.fourRoomsTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{uiText.fourRoomsSub}</p>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-3">
            <span>← Less Rain</span>
            <span>More Rain →</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ORDERED_ROOM_IDS.map((id) => {
            const room = zones[id];
            const Icon = room.icon;
            const isHere = assignedCluster.id === id;
            const isSelected = selectedZoneId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedZoneId(id)}
                className={`relative text-left rounded-2xl p-5 border-2 transition-all cursor-pointer ${
                  isHere
                    ? `${room.bgTint} ${room.borderTint} ring-2 ring-emerald-500/30`
                    : isSelected
                    ? 'bg-slate-50 border-slate-400'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: room.dotColor }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-[#0F172A]">
                        {room.title}
                      </h4>
                      <span className={`text-xs font-medium ${room.accentText}`}>
                        {room.badgeText}
                      </span>
                    </div>
                  </div>

                  {isHere && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F2A1D] text-white text-[11px] font-bold shrink-0">
                      <MapPin className="w-3 h-3 text-[#22C55E]" />
                      {uiText.youAreHere}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm text-slate-700 leading-relaxed">{room.tagline}</p>

                <div className="mt-3 pt-3 border-t border-black/6 text-xs text-slate-700">
                  <strong>{uiText.bestCrops}:</strong> {room.cropsLabel.join(', ')}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Room Plain Advice */}
        {selectedZoneId !== assignedCluster.id && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-700">
            <strong>{inspectedZone.title}:</strong> {inspectedZone.simpleTip}
          </div>
        )}
      </section>

      {/* COLLAPSIBLE EXPERT DOT CHART (for hackathon judges only) */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowExpertChart((v) => !v)}
          aria-expanded={showExpertChart}
          className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-[#0F2A1D]">{uiText.expertToggle}</span>
          {showExpertChart ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showExpertChart && (
          <div className="px-6 pb-6 pt-3 border-t border-slate-200/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
                {CLUSTER_PROFILES.map((c) => {
                  const isDim = focusedCluster !== 'all' && focusedCluster !== c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFocusedCluster(focusedCluster === c.id ? 'all' : c.id)}
                      className={`inline-flex items-center gap-1.5 cursor-pointer ${
                        isDim ? 'opacity-35' : 'opacity-100 font-medium'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: c.color }}
                      />
                      {zones[c.id].title}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                {(Object.keys(AXIS_PAIRS) as AxisPairKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAxisPair(key)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                      axisPair === key
                        ? 'bg-[#0F2A1D] text-white'
                        : 'text-slate-700 hover:text-[#0F172A]'
                    }`}
                  >
                    {AXIS_PAIRS[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 16, right: 20, bottom: 26, left: 18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name={cfg.xLabel}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{
                      value: cfg.xUnit ? `${cfg.xLabel} (${cfg.xUnit})` : cfg.xLabel,
                      position: 'insideBottom',
                      offset: -14,
                      fontSize: 12,
                      fill: '#334155',
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name={cfg.yLabel}
                    width={52}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{
                      value: cfg.yUnit ? `${cfg.yLabel} (${cfg.yUnit})` : cfg.yLabel,
                      angle: -90,
                      position: 'insideLeft',
                      offset: -4,
                      fontSize: 12,
                      fill: '#334155',
                    }}
                  />
                  <ZAxis range={[46, 46]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3', stroke: '#94A3B8' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload as {
                        x: number;
                        y: number;
                        crop: string;
                        region: string;
                        yield?: number;
                        clusterName: string;
                        isUser?: boolean;
                      };
                      return (
                        <div className="rounded-xl bg-[#0F2A1D] text-white px-3.5 py-2.5 text-xs shadow-lg space-y-1">
                          <div className="font-semibold text-emerald-300">
                            {data.isUser ? uiText.youAreHere : data.clusterName}
                          </div>
                          <div>
                            {data.crop} · {data.region}
                          </div>
                          <div className="font-mono tabular-nums text-white/80">
                            {cfg.xLabel}: {data.x} {cfg.xUnit} · {cfg.yLabel}: {data.y} {cfg.yUnit}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {groupedByCluster.map(({ cluster, points }) => (
                    <Scatter
                      key={cluster.id}
                      name={cluster.name}
                      data={points}
                      fill={cluster.color}
                      fillOpacity={focusedCluster === 'all' || focusedCluster === cluster.id ? 0.78 : 0.14}
                      isAnimationActive={false}
                    />
                  ))}

                  <Scatter
                    name={t.yourFarmLabel}
                    data={activeFarmPoint}
                    fill="#22C55E"
                    shape={<PulsingFarmMarker />}
                    isAnimationActive={false}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-500">
              Each dot represents a historical farm record from K-Means clustering (4 groups, 160 records). The glowing green ring marks your active field from Farm Check.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
