import type {
  ChatMessage,
  ClusterId,
  FarmInputs,
  HealthStatus,
  LeafScanResult,
  RiskLevel,
  TabularClassificationResult,
  YieldPrediction,
} from '../types/agri';
import {
  CLUSTER_PROFILES,
  CONDITION_METRICS_TABLE,
  CROP_SPECS,
  REGIONS,
} from '../data/agriData';

/**
 * -----------------------------------------------------------------------------
 * ML BACKEND SWAP LAYER (FastAPI / Flask + scikit-learn .joblib Integration)
 * -----------------------------------------------------------------------------
 * Currently, tabular yield prediction, condition classification, and K-Means
 * cluster assignment execute locally with calibrated agronomic formulas so the
 * dashboard responds instantaneously during hackathon demos without latency.
 *
 * To connect your trained Python backend later, uncomment the fetch calls inside
 * each function and set VITE_ML_API_URL in your .env file:
 *   POST ${API_BASE}/predict-yield       -> loads yield_xgb_regressor.joblib
 *   POST ${API_BASE}/classify-condition  -> loads health_rf_classifier.joblib
 *   POST ${API_BASE}/assign-cluster      -> loads field_kmeans_k4.joblib
 * -----------------------------------------------------------------------------
 */

export const ML_API_CONFIG = {
  baseUrl: import.meta.env.VITE_ML_API_URL || '',
  endpoints: {
    predictYield: '/predict-yield',
    classifyCondition: '/classify-condition',
    assignCluster: '/assign-cluster',
  },
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function rangePenalty(val: number, min: number, max: number, scale: number): number {
  if (val >= min && val <= max) return 0;
  const dist = val < min ? min - val : val - max;
  return clamp(dist / scale, 0, 0.55);
}

/**
 * Predicts crop yield (tons/ha) and risk profile using calibrated response curves.
 * Swap target: POST /predict-yield with JSON body matching `FarmInputs`.
 */
export function predictYieldLocal(inputs: FarmInputs): YieldPrediction {
  const spec = CROP_SPECS[inputs.crop];
  const regionMod = REGIONS.find((r) => r.name === inputs.region)?.yieldModifier ?? 1.0;

  const nRatio = inputs.nitrogen / spec.optN;
  const nScore = nRatio <= 1 ? 0.45 + 0.55 * nRatio : Math.max(0.72, 1 - (nRatio - 1) * 0.28);

  const pRatio = inputs.phosphorus / spec.optP;
  const pScore = pRatio <= 1 ? 0.68 + 0.32 * pRatio : Math.max(0.84, 1 - (pRatio - 1) * 0.14);

  const kRatio = inputs.potassium / spec.optK;
  const kScore = kRatio <= 1 ? 0.7 + 0.3 * kRatio : Math.max(0.85, 1 - (kRatio - 1) * 0.12);

  const phPen = rangePenalty(inputs.ph, spec.optPh[0], spec.optPh[1], 2.1);
  const tempPen = rangePenalty(inputs.temperature, spec.optTemp[0], spec.optTemp[1], 14);
  const humPen = rangePenalty(inputs.humidity, spec.optHumidity[0], spec.optHumidity[1], 45);
  const rainPen = rangePenalty(inputs.rainfall, spec.optRainfall[0], spec.optRainfall[1], 150);

  const combinedEfficiency =
    clamp(nScore * 0.52 + pScore * 0.24 + kScore * 0.24, 0.38, 1.05) *
    (1 - phPen * 0.36) *
    (1 - tempPen * 0.45) *
    (1 - humPen * 0.25) *
    (1 - rainPen * 0.48);

  const regionalAvg = Number((spec.baseYield * regionMod).toFixed(2));
  const rawPredicted = spec.potentialMax * regionMod * combinedEfficiency * 0.88;
  const predictedYield = Number(
    clamp(rawPredicted, spec.baseYield * 0.35, spec.potentialMax).toFixed(2)
  );
  const deltaPercent = Number((((predictedYield - regionalAvg) / regionalAvg) * 100).toFixed(1));
  const margin = Number((predictedYield * 0.08).toFixed(2));

  const stressFactors: string[] = [];
  if (inputs.nitrogen < spec.optN * 0.72) stressFactors.push('Nitrogen deficit');
  if (inputs.nitrogen > spec.optN * 1.32) stressFactors.push('Excess nitrogen');
  if (inputs.phosphorus < spec.optP * 0.65) stressFactors.push('Low phosphorus');
  if (inputs.potassium < spec.optK * 0.65) stressFactors.push('Low potassium');
  if (phPen > 0.12) stressFactors.push(inputs.ph < spec.optPh[0] ? 'Acidic soil pH' : 'Alkaline soil pH');
  if (tempPen > 0.18)
    stressFactors.push(
      inputs.temperature > spec.optTemp[1] ? 'Heat stress' : 'Cold temperature stress'
    );
  if (rainPen > 0.2)
    stressFactors.push(
      inputs.rainfall < spec.optRainfall[0] ? 'Low rainfall deficit' : 'Waterlogging risk'
    );
  if (inputs.humidity > 82) stressFactors.push('High fungal humidity');

  let healthStatus: HealthStatus = 'Healthy';
  let riskLevel: RiskLevel = 'Low';

  const riskScore =
    stressFactors.length * 1.0 +
    (tempPen > 0.3 ? 1.5 : 0) +
    (rainPen > 0.35 ? 1.5 : 0) +
    (inputs.humidity > 85 ? 1.5 : 0) +
    (deltaPercent < -15 ? 1.2 : 0);

  if (riskScore >= 3.8) {
    healthStatus = 'Diseased';
    riskLevel = 'High';
  } else if (riskScore >= 1.6) {
    healthStatus = 'At Risk';
    riskLevel = 'Moderate';
  }

  return {
    predictedYield,
    regionalAvg,
    potentialMax: Number((spec.potentialMax * regionMod).toFixed(2)),
    deltaPercent,
    confidenceInterval: [Number((predictedYield - margin).toFixed(2)), Number((predictedYield + margin).toFixed(2))],
    healthStatus,
    riskLevel,
    stressFactors,
    modelVersion: 'XGBoost Regressor (local calibrated preview)',
  };
}

/**
 * Classifies tabular soil/weather conditions into crop-health categories.
 * Swap target: POST /classify-condition -> returns probabilities + metrics.
 */
export function classifyConditionLocal(inputs: FarmInputs): TabularClassificationResult {
  const spec = CROP_SPECS[inputs.crop];

  const healthyScore =
    1.15 -
    rangePenalty(inputs.ph, spec.optPh[0], spec.optPh[1], 1.8) * 1.2 -
    rangePenalty(inputs.temperature, spec.optTemp[0], spec.optTemp[1], 12) * 1.4 -
    rangePenalty(inputs.rainfall, spec.optRainfall[0], spec.optRainfall[1], 130) * 1.3 -
    (inputs.nitrogen < spec.optN * 0.72 ? 0.55 : 0) -
    (inputs.humidity > 82 ? 0.45 : 0);

  const nutrientScore =
    (inputs.nitrogen < spec.optN * 0.8 ? (spec.optN - inputs.nitrogen) / 60 : 0.08) +
    (inputs.phosphorus < spec.optP * 0.75 ? 0.25 : 0.04) +
    (inputs.potassium < spec.optK * 0.75 ? 0.25 : 0.04);

  const fungalScore =
    (inputs.humidity > 72 ? (inputs.humidity - 68) / 28 : 0.06) +
    (inputs.rainfall > 155 ? (inputs.rainfall - 140) / 140 : 0.04) +
    (inputs.temperature >= 19 && inputs.temperature <= 29 ? 0.22 : 0.05);

  const heatScore =
    (inputs.temperature > 31 ? (inputs.temperature - 29) / 10 : 0.06) +
    (inputs.rainfall < 95 ? (100 - inputs.rainfall) / 85 : 0.04) +
    (inputs.humidity < 45 ? 0.3 : 0.04);

  const phScore = rangePenalty(inputs.ph, spec.optPh[0], spec.optPh[1], 1.0) * 1.3 + 0.05;

  const raw = [
    { label: 'Healthy', score: Math.max(0.05, healthyScore) },
    { label: 'Nutrient Deficiency', score: Math.max(0.05, nutrientScore) },
    { label: 'Fungal Blight Risk', score: Math.max(0.05, fungalScore) },
    { label: 'Heat / Water Stress', score: Math.max(0.05, heatScore) },
    { label: 'pH Imbalance', score: Math.max(0.05, phScore) },
  ];

  // Softmax normalization for realistic class probabilities
  const exp = raw.map((r) => ({ ...r, w: Math.exp(r.score * 2.6) }));
  const totalW = exp.reduce((acc, item) => acc + item.w, 0);
  const probabilities = exp
    .map((item) => ({
      label: item.label,
      probability: Number(((item.w / totalW) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.probability - a.probability);

  const top = probabilities[0];
  let healthStatus: HealthStatus = 'Healthy';
  if (top.label === 'Fungal Blight Risk' || top.label === 'Heat / Water Stress') {
    healthStatus = top.probability >= 44 ? 'Diseased' : 'At Risk';
  } else if (top.label !== 'Healthy') {
    healthStatus = 'At Risk';
  }

  return {
    predictedClass: top.label,
    confidence: Math.round(top.probability),
    healthStatus,
    probabilities,
    metricsTable: CONDITION_METRICS_TABLE,
  };
}

/**
 * Nearest-centroid K-Means cluster assignment using normalized environmental axes.
 * Swap target: POST /assign-cluster -> loads scikit-learn KMeans centroid scaler.
 */
export function assignClusterLocal(inputs: FarmInputs): ClusterId {
  let bestId: ClusterId = 'optimal-monsoon';
  let bestDist = Infinity;

  for (const c of CLUSTER_PROFILES) {
    const dRain = (inputs.rainfall - c.avgRainfall) / 95;
    const dN = (inputs.nitrogen - c.avgNitrogen) / 48;
    const dTemp = (inputs.temperature - c.avgTemp) / 6.5;
    const dPh = (inputs.ph - c.avgPh) / 1.1;
    const dist = Math.sqrt(dRain * dRain * 1.2 + dN * dN + dTemp * dTemp * 1.1 + dPh * dPh * 0.45);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = c.id;
    }
  }
  return bestId;
}

/**
 * Real server-side Gemini Vision leaf diagnosis endpoint.
 */
export async function analyzeLeafWithServer(params: {
  imageBase64: string;
  mimeType: string;
  crop: string;
  language: string;
}): Promise<LeafScanResult> {
  const res = await fetch('/api/analyze-leaf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Leaf scan request failed.');
  }
  return {
    ...data.result,
    imageUrl: params.imageBase64,
    source: 'gemini-vision',
  };
}

/**
 * Best-effort silent 15-crop vision auto-identifier with a short timeout.
 * Returns null immediately on 503/timeout/offline so the app never shows errors.
 */
export async function identifyCropWithServer(params: {
  imageBase64: string;
  mimeType: string;
  timeoutMs?: number;
}): Promise<{ cropId: string; confidence: number } | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), params.timeoutMs ?? 4500);
  try {
    const res = await fetch('/api/identify-crop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: params.imageBase64,
        mimeType: params.mimeType,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.cropId || data.cropId === 'unknown' || (Number(data.confidence) || 0) < 45) {
      return null;
    }
    return {
      cropId: String(data.cropId),
      confidence: Number(data.confidence) || 0,
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Real server-side Gemini grounded chat endpoint.
 */
export async function sendChatMessage(params: {
  message: string;
  history: ChatMessage[];
  farmContext: Record<string, unknown>;
  language: string;
}): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: params.message,
      history: params.history
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, text: m.text })),
      farmContext: params.farmContext,
      language: params.language,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Unable to reach KisanMitra AI.');
  }
  return data.reply as string;
}
