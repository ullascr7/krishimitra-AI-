import type {
  AdvisoryPlan,
  ClusterProfile,
  FarmInputs,
  LeafScanResult,
  YieldPrediction,
} from '../types/agri';

interface PrintableReportProps {
  inputs: FarmInputs;
  prediction: YieldPrediction;
  cluster: ClusterProfile;
  advisory: AdvisoryPlan;
  leafResult: LeafScanResult | null;
}

export function PrintableReport({
  inputs,
  prediction,
  cluster,
  advisory,
  leafResult,
}: PrintableReportProps) {
  const generatedAt = new Date().toLocaleString();

  return (
    <div className="print-only p-6 text-[#0F172A] font-sans space-y-6">
      <header className="border-b-2 border-[#0F2A1D] pb-4 flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F2A1D]">
            KisanMitra AI — Farm Advisory Report
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {inputs.region} · {inputs.crop} · Generated {generatedAt}
          </p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <div>Cluster: {cluster.name}</div>
          <div>Model: {prediction.modelVersion}</div>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-3 text-center">
        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-[10px] text-slate-500">Predicted Yield</div>
          <div className="text-xl font-bold font-mono tabular-nums mt-1">
            {prediction.predictedYield.toFixed(2)} t/ha
          </div>
          <div className="text-[10px] text-slate-600">
            Avg: {prediction.regionalAvg.toFixed(2)} t/ha
          </div>
        </div>
        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-[10px] text-slate-500">Crop Health</div>
          <div className="text-xl font-bold mt-1">{prediction.healthStatus}</div>
        </div>
        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-[10px] text-slate-500">Risk Level</div>
          <div className="text-xl font-bold mt-1">{prediction.riskLevel}</div>
        </div>
        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-[10px] text-slate-500">Confidence Band</div>
          <div className="text-sm font-bold font-mono tabular-nums mt-2">
            {prediction.confidenceInterval[0]}–{prediction.confidenceInterval[1]} t/ha
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-sm font-bold border-b border-slate-200 pb-1 mb-2">
          Field Soil &amp; Weather Inputs
        </h2>
        <div className="grid grid-cols-4 gap-2 text-xs tabular-nums">
          <div>Nitrogen (N): <strong>{inputs.nitrogen} kg/ha</strong></div>
          <div>Phosphorus (P): <strong>{inputs.phosphorus} kg/ha</strong></div>
          <div>Potassium (K): <strong>{inputs.potassium} kg/ha</strong></div>
          <div>Soil pH: <strong>{inputs.ph}</strong></div>
          <div>Temperature: <strong>{inputs.temperature} °C</strong></div>
          <div>Humidity: <strong>{inputs.humidity}%</strong></div>
          <div>Rainfall: <strong>{inputs.rainfall} mm</strong></div>
          <div>Cluster Avg Rain: <strong>{cluster.avgRainfall} mm</strong></div>
        </div>
      </section>

      <section className="space-y-3 text-xs">
        <h2 className="font-display text-sm font-bold border-b border-slate-200 pb-1">
          Actionable Advisory Plan
        </h2>
        <div>
          <strong>Irrigation Schedule:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5">
            {advisory.irrigation.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
        <div>
          <strong>Fertilizer &amp; Nutrient Balance:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5">
            {advisory.fertilizer.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
        <div>
          <strong>Pest &amp; Disease Prevention:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5">
            {advisory.pestPrevention.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      </section>

      {leafResult && (
        <section className="border border-slate-300 rounded-lg p-3 text-xs space-y-1">
          <h2 className="font-display text-sm font-bold">Latest Leaf Scan Diagnosis</h2>
          <p>
            Condition: <strong>{leafResult.diseaseLabel}</strong> · Confidence:{' '}
            <strong>{leafResult.confidence}%</strong> · Severity:{' '}
            <strong>{leafResult.severity}</strong>
          </p>
          <p className="text-slate-600">{leafResult.summary}</p>
        </section>
      )}

      <footer className="pt-3 border-t border-slate-200 text-[10px] text-slate-500">
        Disclaimer: Advisory outputs are generated from calibrated agronomic models for educational and decision-support use. Verify fertilizer dosages and regulated chemical treatments with a certified local agronomist or Krishi Vigyan Kendra (KVK).
      </footer>
    </div>
  );
}
