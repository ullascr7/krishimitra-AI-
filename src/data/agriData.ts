import type {
  ClusterId,
  ClusterProfile,
  ConditionClassMetric,
  CropType,
  DemoProfile,
  FeatureImportanceItem,
  LeafScanResult,
  RegressionModelMetric,
  ScatterRecord,
} from '../types/agri';

export interface CropSpec {
  crop: CropType;
  baseYield: number; // regional avg tons/ha
  potentialMax: number;
  optN: number;
  optP: number;
  optK: number;
  optPh: [number, number];
  optTemp: [number, number];
  optHumidity: [number, number];
  optRainfall: [number, number];
}

export interface MainCropMeta {
  value: CropType;
  label: string;
  knLabel: string;
  hiLabel: string;
  leafCropId: string;
}

export const MAIN_CROPS: MainCropMeta[] = [
  { value: 'Rice', label: 'Rice (Paddy)', knLabel: 'ಭತ್ತ (Rice)', hiLabel: 'धान (Rice)', leafCropId: 'rice' },
  { value: 'Ragi', label: 'Ragi (Finger Millet)', knLabel: 'ರಾಗಿ (Ragi)', hiLabel: 'रागी (Ragi)', leafCropId: 'ragi' },
  { value: 'Coconut', label: 'Coconut', knLabel: 'ತೆಂಗಿನಕಾಯಿ (Coconut)', hiLabel: 'नारियल (Coconut)', leafCropId: 'coconut' },
  { value: 'Maize', label: 'Maize (Corn)', knLabel: 'ಮೆಕ್ಕೆಜೋಳ (Maize)', hiLabel: 'मक्का (Maize)', leafCropId: 'maize' },
  { value: 'Wheat', label: 'Wheat', knLabel: 'ಗೋಧಿ (Wheat)', hiLabel: 'गेहूँ (Wheat)', leafCropId: 'wheat' },
  { value: 'Jowar', label: 'Jowar (Sorghum)', knLabel: 'ಜೋಳ (Jowar)', hiLabel: 'ज्वार (Jowar)', leafCropId: 'jowar' },
  { value: 'Bajra', label: 'Bajra (Pearl Millet)', knLabel: 'ಸಜ್ಜೆ (Bajra)', hiLabel: 'बाजरा (Bajra)', leafCropId: 'bajra' },
  { value: 'Sugarcane', label: 'Sugarcane', knLabel: 'ಕಬ್ಬು (Sugarcane)', hiLabel: 'गन्ना (Sugarcane)', leafCropId: 'sugarcane' },
  { value: 'Cotton', label: 'Cotton', knLabel: 'ಹತ್ತಿ (Cotton)', hiLabel: 'कपास (Cotton)', leafCropId: 'cotton' },
  { value: 'Groundnut', label: 'Groundnut (Peanut)', knLabel: 'ಕಡಲೆಕಾಯಿ (Groundnut)', hiLabel: 'मूँगफली (Groundnut)', leafCropId: 'groundnut' },
  { value: 'Coffee', label: 'Coffee', knLabel: 'ಕಾಫಿ (Coffee)', hiLabel: 'कॉफ़ी (Coffee)', leafCropId: 'coffee' },
  { value: 'Arecanut', label: 'Arecanut (Betel Nut)', knLabel: 'ಅಡಿಕೆ (Arecanut)', hiLabel: 'सुपारी (Arecanut)', leafCropId: 'arecanut' },
  { value: 'Banana', label: 'Banana', knLabel: 'ಬಾಳೆ (Banana)', hiLabel: 'केला (Banana)', leafCropId: 'banana' },
  { value: 'Tomato', label: 'Tomato', knLabel: 'ಟೊಮೆಟೊ (Tomato)', hiLabel: 'टमाटर (Tomato)', leafCropId: 'tomato' },
  { value: 'Tur Dal', label: 'Tur Dal (Pigeon Pea)', knLabel: 'ತೊಗರಿ ಬೇಳೆ (Tur Dal)', hiLabel: 'अरहर / तूर दाल (Tur Dal)', leafCropId: 'tur-dal' },
];

export function formatCropLabel(crop: CropType, lang: 'en' | 'kn' | 'hi' = 'en'): string {
  const found = MAIN_CROPS.find((c) => c.value === crop);
  if (!found) return crop;
  if (lang === 'kn') return found.knLabel;
  if (lang === 'hi') return found.hiLabel;
  return found.label;
}

export const CROP_SPECS: Record<CropType, CropSpec> = {
  Rice: {
    crop: 'Rice',
    baseYield: 4.3,
    potentialMax: 7.4,
    optN: 95,
    optP: 45,
    optK: 42,
    optPh: [5.6, 6.9],
    optTemp: [22, 31],
    optHumidity: [68, 88],
    optRainfall: [160, 260],
  },
  Ragi: {
    crop: 'Ragi',
    baseYield: 2.1,
    potentialMax: 3.8,
    optN: 60,
    optP: 35,
    optK: 30,
    optPh: [5.5, 7.2],
    optTemp: [20, 30],
    optHumidity: [50, 76],
    optRainfall: [65, 130],
  },
  Coconut: {
    crop: 'Coconut',
    baseYield: 10.5,
    potentialMax: 16.5,
    optN: 90,
    optP: 45,
    optK: 110,
    optPh: [5.5, 7.2],
    optTemp: [24, 33],
    optHumidity: [65, 90],
    optRainfall: [140, 260],
  },
  Maize: {
    crop: 'Maize',
    baseYield: 5.2,
    potentialMax: 8.6,
    optN: 110,
    optP: 55,
    optK: 45,
    optPh: [5.8, 7.2],
    optTemp: [20, 30],
    optHumidity: [50, 76],
    optRainfall: [90, 175],
  },
  Wheat: {
    crop: 'Wheat',
    baseYield: 4.1,
    potentialMax: 6.8,
    optN: 105,
    optP: 50,
    optK: 40,
    optPh: [6.0, 7.5],
    optTemp: [16, 25],
    optHumidity: [45, 70],
    optRainfall: [65, 130],
  },
  Jowar: {
    crop: 'Jowar',
    baseYield: 2.4,
    potentialMax: 4.6,
    optN: 75,
    optP: 40,
    optK: 35,
    optPh: [6.0, 7.8],
    optTemp: [24, 34],
    optHumidity: [42, 68],
    optRainfall: [55, 120],
  },
  Bajra: {
    crop: 'Bajra',
    baseYield: 2.0,
    potentialMax: 3.9,
    optN: 65,
    optP: 35,
    optK: 30,
    optPh: [6.2, 8.0],
    optTemp: [25, 36],
    optHumidity: [38, 65],
    optRainfall: [45, 100],
  },
  Sugarcane: {
    crop: 'Sugarcane',
    baseYield: 74.5,
    potentialMax: 118.0,
    optN: 140,
    optP: 65,
    optK: 75,
    optPh: [6.0, 7.8],
    optTemp: [24, 34],
    optHumidity: [62, 85],
    optRainfall: [140, 240],
  },
  Cotton: {
    crop: 'Cotton',
    baseYield: 2.3,
    potentialMax: 4.2,
    optN: 80,
    optP: 40,
    optK: 50,
    optPh: [6.0, 8.0],
    optTemp: [24, 34],
    optHumidity: [45, 68],
    optRainfall: [60, 125],
  },
  Groundnut: {
    crop: 'Groundnut',
    baseYield: 1.9,
    potentialMax: 3.4,
    optN: 35,
    optP: 50,
    optK: 45,
    optPh: [5.8, 7.0],
    optTemp: [23, 32],
    optHumidity: [48, 72],
    optRainfall: [70, 145],
  },
  Coffee: {
    crop: 'Coffee',
    baseYield: 1.1,
    potentialMax: 2.0,
    optN: 95,
    optP: 48,
    optK: 85,
    optPh: [5.8, 6.6],
    optTemp: [18, 27],
    optHumidity: [65, 88],
    optRainfall: [150, 260],
  },
  Arecanut: {
    crop: 'Arecanut',
    baseYield: 2.8,
    potentialMax: 4.4,
    optN: 100,
    optP: 45,
    optK: 105,
    optPh: [5.5, 6.8],
    optTemp: [21, 31],
    optHumidity: [68, 92],
    optRainfall: [170, 300],
  },
  Banana: {
    crop: 'Banana',
    baseYield: 36.0,
    potentialMax: 62.0,
    optN: 135,
    optP: 60,
    optK: 115,
    optPh: [6.0, 7.2],
    optTemp: [22, 32],
    optHumidity: [62, 86],
    optRainfall: [120, 220],
  },
  Tomato: {
    crop: 'Tomato',
    baseYield: 26.0,
    potentialMax: 44.0,
    optN: 95,
    optP: 60,
    optK: 85,
    optPh: [6.0, 6.8],
    optTemp: [20, 28],
    optHumidity: [55, 75],
    optRainfall: [70, 140],
  },
  'Tur Dal': {
    crop: 'Tur Dal',
    baseYield: 1.3,
    potentialMax: 2.4,
    optN: 30,
    optP: 50,
    optK: 35,
    optPh: [6.0, 7.6],
    optTemp: [22, 33],
    optHumidity: [45, 70],
    optRainfall: [65, 130],
  },
};

export interface RegionMeta {
  name: string;
  yieldModifier: number;
  latitude: number;
  longitude: number;
}

export const REGIONS: RegionMeta[] = [
  { name: 'Mandya, Karnataka', yieldModifier: 1.06, latitude: 12.5218, longitude: 76.8951 },
  { name: 'Chikkamagaluru, Karnataka', yieldModifier: 1.05, latitude: 13.3161, longitude: 75.7720 },
  { name: 'Kodagu, Karnataka', yieldModifier: 1.04, latitude: 12.3375, longitude: 75.8069 },
  { name: 'Shivamogga, Karnataka', yieldModifier: 1.03, latitude: 13.9299, longitude: 75.5681 },
  { name: 'Mysuru, Karnataka', yieldModifier: 1.03, latitude: 12.2958, longitude: 76.6394 },
  { name: 'Kolar, Karnataka', yieldModifier: 0.98, latitude: 13.1362, longitude: 78.1291 },
  { name: 'Raichur, Karnataka', yieldModifier: 0.94, latitude: 16.2120, longitude: 77.3439 },
  { name: 'Bengaluru Rural, Karnataka', yieldModifier: 1.01, latitude: 13.2257, longitude: 77.5750 },
  { name: 'Ludhiana, Punjab', yieldModifier: 1.11, latitude: 30.9010, longitude: 75.8573 },
  { name: 'Vidarbha, Maharashtra', yieldModifier: 0.91, latitude: 20.9374, longitude: 77.7796 },
  { name: 'Thanjavur, Tamil Nadu', yieldModifier: 1.04, latitude: 10.7870, longitude: 79.1378 },
  { name: 'Indore, Madhya Pradesh', yieldModifier: 0.99, latitude: 22.7196, longitude: 75.8577 },
  { name: 'Anand, Gujarat', yieldModifier: 1.02, latitude: 22.5645, longitude: 72.9289 },
];

export const DEMO_PROFILES: DemoProfile[] = [
  {
    id: 'mandya-rice',
    label: 'Mandya Paddy',
    shortDesc: 'Optimal monsoon rice belt',
    inputs: {
      nitrogen: 92,
      phosphorus: 48,
      potassium: 44,
      ph: 6.4,
      temperature: 26.5,
      humidity: 78,
      rainfall: 198,
      crop: 'Rice',
      region: 'Mandya, Karnataka',
    },
  },
  {
    id: 'vidarbha-cotton',
    label: 'Vidarbha Cotton',
    shortDesc: 'High-heat stress & low moisture',
    inputs: {
      nitrogen: 42,
      phosphorus: 24,
      potassium: 30,
      ph: 7.9,
      temperature: 37.5,
      humidity: 36,
      rainfall: 54,
      crop: 'Cotton',
      region: 'Vidarbha, Maharashtra',
    },
  },
  {
    id: 'kolar-tomato',
    label: 'Kolar Tomato',
    shortDesc: 'High humidity fungal risk',
    inputs: {
      nitrogen: 68,
      phosphorus: 44,
      potassium: 62,
      ph: 5.5,
      temperature: 24.5,
      humidity: 88,
      rainfall: 182,
      crop: 'Tomato',
      region: 'Kolar, Karnataka',
    },
  },
  {
    id: 'ludhiana-wheat',
    label: 'Ludhiana Wheat',
    shortDesc: 'Fertile irrigated winter belt',
    inputs: {
      nitrogen: 112,
      phosphorus: 56,
      potassium: 46,
      ph: 6.9,
      temperature: 20.5,
      humidity: 58,
      rainfall: 96,
      crop: 'Wheat',
      region: 'Ludhiana, Punjab',
    },
  },
];

export const CLUSTER_PROFILES: ClusterProfile[] = [
  {
    id: 'high-moisture-fertile',
    name: 'High-Moisture Fertile Zone',
    shortName: 'High-Moisture',
    color: '#0F2A1D',
    tint: '#E7F1EC',
    description:
      'Rich alluvial or canal-fed soils with abundant nitrogen and heavy rainfall. Strong yield ceiling, though high canopy humidity warrants proactive fungal monitoring.',
    suitedCrops: ['Rice', 'Sugarcane', 'Banana'],
    avgRainfall: 248,
    avgNitrogen: 122,
    avgTemp: 26.8,
    avgPh: 6.2,
    recordCount: 42,
  },
  {
    id: 'optimal-monsoon',
    name: 'Optimal Monsoon Belt',
    shortName: 'Optimal Monsoon',
    color: '#22C55E',
    tint: '#ECFDF3',
    description:
      'Well-balanced NPK profile with moderate monsoon precipitation and near-neutral pH. Represents the lowest disease volatility and highest input efficiency.',
    suitedCrops: ['Rice', 'Maize', 'Wheat', 'Tomato'],
    avgRainfall: 162,
    avgNitrogen: 88,
    avgTemp: 24.5,
    avgPh: 6.6,
    recordCount: 46,
  },
  {
    id: 'arid-low-nitrogen',
    name: 'Arid Low-Nitrogen Soil',
    shortName: 'Arid Low-N',
    color: '#F59E0B',
    tint: '#FFFBEB',
    description:
      'Semi-arid fields showing depleted organic nitrogen and sub-100 mm rainfall. Benefits strongly from split urea dosing, drip fertigation, and green manuring.',
    suitedCrops: ['Groundnut', 'Cotton', 'Millets'],
    avgRainfall: 68,
    avgNitrogen: 38,
    avgTemp: 29.6,
    avgPh: 7.4,
    recordCount: 38,
  },
  {
    id: 'high-heat-stress',
    name: 'High-Heat Stress Zone',
    shortName: 'Heat Stress',
    color: '#DC2626',
    tint: '#FEF2F2',
    description:
      'Elevated ambient temperatures above 33°C paired with low humidity and alkaline soil stress. Prioritizes mulching, evening irrigation, and drought-tolerant hybrids.',
    suitedCrops: ['Cotton', 'Groundnut', 'Pearl Millet'],
    avgRainfall: 52,
    avgNitrogen: 54,
    avgTemp: 36.2,
    avgPh: 7.8,
    recordCount: 34,
  },
];

// Deterministic PRNG for consistent, reproducible cluster scatter records
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateClusterRecords(): ScatterRecord[] {
  const rand = mulberry32(20261222);
  const gauss = () => {
    const u = Math.max(0.0001, rand());
    const v = Math.max(0.0001, rand());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  const definitions: Array<{
    clusterId: ClusterId;
    count: number;
    n: [number, number];
    p: [number, number];
    k: [number, number];
    rain: [number, number];
    temp: [number, number];
    hum: [number, number];
    ph: [number, number];
    yieldRange: [number, number];
    crops: CropType[];
    regions: string[];
  }> = [
    {
      clusterId: 'high-moisture-fertile',
      count: 42,
      n: [122, 18],
      p: [58, 11],
      k: [56, 12],
      rain: [248, 28],
      temp: [26.8, 2.2],
      hum: [83, 6],
      ph: [6.2, 0.38],
      yieldRange: [5.4, 7.2],
      crops: ['Rice', 'Sugarcane'],
      regions: ['Mandya, Karnataka', 'Thanjavur, Tamil Nadu'],
    },
    {
      clusterId: 'optimal-monsoon',
      count: 46,
      n: [88, 16],
      p: [49, 10],
      k: [48, 11],
      rain: [162, 26],
      temp: [24.5, 2.5],
      hum: [68, 8],
      ph: [6.6, 0.36],
      yieldRange: [4.2, 6.1],
      crops: ['Rice', 'Wheat', 'Maize', 'Tomato'],
      regions: ['Ludhiana, Punjab', 'Mandya, Karnataka', 'Indore, Madhya Pradesh'],
    },
    {
      clusterId: 'arid-low-nitrogen',
      count: 38,
      n: [38, 12],
      p: [28, 8],
      k: [32, 9],
      rain: [68, 20],
      temp: [29.6, 2.3],
      hum: [44, 7],
      ph: [7.4, 0.42],
      yieldRange: [1.6, 3.2],
      crops: ['Groundnut', 'Cotton'],
      regions: ['Raichur, Karnataka', 'Anand, Gujarat'],
    },
    {
      clusterId: 'high-heat-stress',
      count: 34,
      n: [54, 15],
      p: [34, 9],
      k: [38, 10],
      rain: [52, 16],
      temp: [36.2, 2.1],
      hum: [33, 6],
      ph: [7.8, 0.35],
      yieldRange: [1.4, 2.9],
      crops: ['Cotton', 'Groundnut'],
      regions: ['Vidarbha, Maharashtra', 'Raichur, Karnataka'],
    },
  ];

  const records: ScatterRecord[] = [];
  let idx = 1;
  for (const d of definitions) {
    for (let i = 0; i < d.count; i++) {
      records.push({
        id: `rec-${idx++}`,
        clusterId: d.clusterId,
        nitrogen: Math.round(clamp(d.n[0] + gauss() * d.n[1], 12, 175)),
        phosphorus: Math.round(clamp(d.p[0] + gauss() * d.p[1], 10, 110)),
        potassium: Math.round(clamp(d.k[0] + gauss() * d.k[1], 12, 115)),
        rainfall: Math.round(clamp(d.rain[0] + gauss() * d.rain[1], 24, 340)),
        temperature: Number(clamp(d.temp[0] + gauss() * d.temp[1], 13, 44).toFixed(1)),
        humidity: Math.round(clamp(d.hum[0] + gauss() * d.hum[1], 18, 96)),
        ph: Number(clamp(d.ph[0] + gauss() * d.ph[1], 4.5, 8.8).toFixed(1)),
        yield: Number(
          clamp(
            d.yieldRange[0] + rand() * (d.yieldRange[1] - d.yieldRange[0]),
            1.1,
            8.5
          ).toFixed(2)
        ),
        crop: d.crops[Math.floor(rand() * d.crops.length)],
        region: d.regions[Math.floor(rand() * d.regions.length)],
      });
    }
  }
  return records;
}

export const CLUSTER_SCATTER_DATA: ScatterRecord[] = generateClusterRecords();

export const CONDITION_METRICS_TABLE: ConditionClassMetric[] = [
  { condition: 'Healthy', precision: 0.94, recall: 0.95, f1Score: 0.94, support: 412 },
  { condition: 'Nutrient Deficiency', precision: 0.89, recall: 0.87, f1Score: 0.88, support: 268 },
  { condition: 'Fungal Blight Risk', precision: 0.91, recall: 0.89, f1Score: 0.90, support: 234 },
  { condition: 'Heat / Water Stress', precision: 0.88, recall: 0.91, f1Score: 0.89, support: 196 },
  { condition: 'pH Imbalance', precision: 0.86, recall: 0.84, f1Score: 0.85, support: 150 },
];

export const REGRESSION_METRICS: RegressionModelMetric[] = [
  {
    model: 'Linear Regression',
    mae: 0.68,
    rmse: 0.89,
    r2: 0.742,
    cvStd: 0.031,
    trainTimeMs: 42,
  },
  {
    model: 'Random Forest (300 trees)',
    mae: 0.34,
    rmse: 0.48,
    r2: 0.918,
    cvStd: 0.014,
    trainTimeMs: 640,
  },
  {
    model: 'XGBoost Regressor',
    mae: 0.27,
    rmse: 0.39,
    r2: 0.944,
    cvStd: 0.011,
    trainTimeMs: 510,
    recommended: true,
  },
];

export const FEATURE_IMPORTANCE_DATA: FeatureImportanceItem[] = [
  { feature: 'Rainfall (mm)', importance: 24.8, category: 'Weather' },
  { feature: 'Nitrogen (N)', importance: 19.6, category: 'Soil' },
  { feature: 'Temperature (°C)', importance: 15.2, category: 'Weather' },
  { feature: 'Crop Type Encoding', importance: 13.4, category: 'Crop' },
  { feature: 'Humidity (%)', importance: 10.9, category: 'Weather' },
  { feature: 'Soil pH', importance: 8.7, category: 'Soil' },
  { feature: 'Potassium (K)', importance: 4.3, category: 'Soil' },
  { feature: 'Phosphorus (P)', importance: 3.1, category: 'Soil' },
];

export const CONFUSION_MATRIX_LABELS = ['Healthy', 'Nutrient', 'Fungal', 'Heat', 'pH'];

export const CONFUSION_MATRIX_ROWS: number[][] = [
  [391, 8, 7, 3, 3],
  [10, 233, 6, 8, 11],
  [8, 5, 208, 7, 6],
  [4, 7, 4, 178, 3],
  [4, 10, 5, 5, 126],
];

export const HERO_BANNER_URL = '/src/assets/images/farm_aerial_banner_1797998356162.jpg';

export const HOME_CARD_IMAGES = {
  farmCheck: '/src/assets/images/card_farm_check_1798002979470.jpg',
  leafDoctor: '/src/assets/images/card_leaf_doctor_1798002978701.jpg',
  farmType: '/src/assets/images/card_farm_type_1798002978878.jpg',
  askExpert: '/src/assets/images/card_ask_expert_1798002979829.jpg',
  soilTips: '/src/assets/images/card_soil_tips_1798002979712.jpg',
  accuracy: '/src/assets/images/card_model_accuracy_1798002981218.jpg',
} as const;

export interface SampleLeafPreset {
  id: string;
  label: string;
  crop: CropType;
  imageUrl: string;
  expectedPreview: LeafScanResult;
}

export const SAMPLE_LEAF_PRESETS: SampleLeafPreset[] = [
  {
    id: 'healthy-rice',
    label: 'Healthy Rice',
    crop: 'Rice',
    imageUrl: '/src/assets/images/leaf_healthy_rice_1797998352714.jpg',
    expectedPreview: {
      diseaseLabel: 'Healthy Green Leaf',
      confidence: 96,
      severity: 'None',
      isHealthy: true,
      cropDetected: 'Rice',
      summary:
        'Great news! This leaf is bright green, strong, and clean. There are no spots, bugs, or sickness.',
      symptoms: [
        'Clean bright green color all over',
        'No brown spots or yellow edges',
      ],
      organicTreatment: [
        'No medicine needed — keep caring for your field normally',
        'Add normal compost during field growth to keep soil rich',
      ],
      chemicalTreatment: [
        'Do NOT spray any chemical medicine right now',
        'Save your money and check leaves again next week',
      ],
      prevention: [
        'Remove weeds from field edges so bugs cannot hide',
        'Keep water light and fresh — do not flood too deep',
      ],
      imageUrl: '/src/assets/images/leaf_healthy_rice_1797998352714.jpg',
      source: 'sample-preview',
    },
  },
  {
    id: 'blight-tomato',
    label: 'Tomato Spots',
    crop: 'Tomato',
    imageUrl: '/src/assets/images/leaf_blight_tomato_1797998355603.jpg',
    expectedPreview: {
      diseaseLabel: 'Brown Leaf Spot Disease',
      confidence: 93,
      severity: 'High',
      isHealthy: false,
      cropDetected: 'Tomato',
      summary:
        'This leaf has round brown spots with yellow rings. It is a common rain sickness that can spread fast to other leaves.',
      symptoms: [
        'Round dark brown spots like rings on the leaf',
        'Yellow color spreading around the brown spots',
      ],
      organicTreatment: [
        'Pick off spotted bottom leaves today and keep them away from the field',
        'Mix 1 spoon of Neem oil in 1 litre water and spray in the evening every 7 days',
      ],
      chemicalTreatment: [
        'Show shopkeeper: "Mancozeb" powder (mix about half a spoon per litre water)',
        'Always check with your local farm officer (KVK) before spraying',
      ],
      prevention: [
        'Water near the roots, NOT on top of the leaves',
        'Keep gap between plants so air dries wet leaves quickly',
        'Next season, plant a different crop like beans or maize here',
      ],
      imageUrl: '/src/assets/images/leaf_blight_tomato_1797998355603.jpg',
      source: 'sample-preview',
    },
  },
  {
    id: 'rust-wheat',
    label: 'Wheat Orange Dust',
    crop: 'Wheat',
    imageUrl: '/src/assets/images/leaf_rust_wheat_1797998353627.jpg',
    expectedPreview: {
      diseaseLabel: 'Orange Leaf Dust (Rust)',
      confidence: 91,
      severity: 'Moderate',
      isHealthy: false,
      cropDetected: 'Wheat',
      summary:
        'Orange-brown powdery dots are growing on the leaf. If left alone, it can make wheat grains smaller.',
      symptoms: [
        'Orange powdery dots scattered across the leaf',
        'Yellowish patches around the orange dots',
      ],
      organicTreatment: [
        'Spray mild sulfur water mix in the cool morning hours',
        'Add wood ash or potash manure to make plants stronger',
      ],
      chemicalTreatment: [
        'Show shopkeeper: "Propiconazole" spray (1 ml per litre water)',
        'Spray once, then check again after 2 weeks — ask KVK officer first',
      ],
      prevention: [
        'Buy disease-safe wheat seeds from your farm store next season',
        'Sow seeds on time and avoid putting too much urea',
      ],
      imageUrl: '/src/assets/images/leaf_rust_wheat_1797998353627.jpg',
      source: 'sample-preview',
    },
  },
];
