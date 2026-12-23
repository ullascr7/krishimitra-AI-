export type Language = 'en' | 'kn' | 'hi';

export type NavTab =
  | 'home'
  | 'advisory'
  | 'leaf-doctor'
  | 'clusters'
  | 'metrics'
  | 'rent'
  | 'buy-sell'
  | 'labour'
  | 'experts'
  | 'community'
  | 'market'
  | 'calculator'
  | 'my-ads';

export type CropType =
  | 'Rice'
  | 'Ragi'
  | 'Coconut'
  | 'Maize'
  | 'Wheat'
  | 'Jowar'
  | 'Bajra'
  | 'Sugarcane'
  | 'Cotton'
  | 'Groundnut'
  | 'Coffee'
  | 'Arecanut'
  | 'Banana'
  | 'Tomato'
  | 'Tur Dal';

export interface LiveLocation {
  name: string;
  village?: string;
  district?: string;
  state?: string;
  latitude: number;
  longitude: number;
  isLiveGps?: boolean;
}

export interface LiveWeatherInfo {
  locationName: string;
  temperature: number;
  tempMax: number;
  tempMin: number;
  humidity: number;
  rainChancePct: number;
  rainNowMm: number;
  windKmh: number;
  weatherCode: number;
  conditionLabel: string;
  isLive: boolean;
  updatedAt: string;
}

export type HealthStatus = 'Healthy' | 'At Risk' | 'Diseased';

export type RiskLevel = 'Low' | 'Moderate' | 'High';

export type ClusterId =
  | 'high-moisture-fertile'
  | 'arid-low-nitrogen'
  | 'optimal-monsoon'
  | 'high-heat-stress';

export interface FarmInputs {
  nitrogen: number; // kg/ha (0-180)
  phosphorus: number; // kg/ha (5-120)
  potassium: number; // kg/ha (5-120)
  ph: number; // 4.0-9.0
  temperature: number; // °C (10-46)
  humidity: number; // % (15-98)
  rainfall: number; // mm (20-350)
  crop: CropType;
  region: string;
}

export interface DemoProfile {
  id: string;
  label: string;
  shortDesc: string;
  inputs: FarmInputs;
}

export interface YieldPrediction {
  predictedYield: number; // tons/ha
  regionalAvg: number; // tons/ha
  potentialMax: number; // tons/ha
  deltaPercent: number;
  confidenceInterval: [number, number];
  healthStatus: HealthStatus;
  riskLevel: RiskLevel;
  stressFactors: string[];
  modelVersion: string;
}

export interface ConditionClassMetric {
  condition: string;
  precision: number;
  recall: number;
  f1Score: number;
  support: number;
}

export interface TabularClassificationResult {
  predictedClass: string;
  confidence: number;
  healthStatus: HealthStatus;
  probabilities: Array<{ label: string; probability: number }>;
  metricsTable: ConditionClassMetric[];
}

export interface LeafScanResult {
  diseaseLabel: string;
  confidence: number;
  severity: 'None' | 'Low' | 'Moderate' | 'High';
  isHealthy: boolean;
  cropDetected: string;
  summary: string;
  symptoms: string[];
  organicTreatment: string[];
  chemicalTreatment: string[];
  prevention: string[];
  imageUrl?: string;
  source: 'gemini-vision' | 'sample-preview' | 'local-dataset';
  pixelStats?: {
    greenPct: number;
    yellowPct: number;
    brownPct: number;
    orangePct: number;
    patchiness: number;
  };
}

export interface ClusterProfile {
  id: ClusterId;
  name: string;
  shortName: string;
  color: string;
  tint: string;
  description: string;
  suitedCrops: string[];
  avgRainfall: number;
  avgNitrogen: number;
  avgTemp: number;
  avgPh: number;
  recordCount: number;
}

export interface ScatterRecord {
  id: string;
  clusterId: ClusterId;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  rainfall: number;
  temperature: number;
  humidity: number;
  ph: number;
  yield: number;
  crop: CropType;
  region: string;
}

export interface AdvisoryPlan {
  irrigation: string[];
  fertilizer: string[];
  pestPrevention: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
}

export interface RegressionModelMetric {
  model: string;
  mae: number;
  rmse: number;
  r2: number;
  cvStd: number;
  trainTimeMs: number;
  recommended?: boolean;
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number; // percentage 0-100
  category: 'Soil' | 'Weather' | 'Crop';
}
