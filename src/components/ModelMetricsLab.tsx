import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CONDITION_METRICS_TABLE,
  CONFUSION_MATRIX_LABELS,
  CONFUSION_MATRIX_ROWS,
  FEATURE_IMPORTANCE_DATA,
  REGRESSION_METRICS,
} from '../data/agriData';
import type { Translations } from '../data/i18n';

interface ModelMetricsLabProps {
  t: Translations;
}

export function ModelMetricsLab({ t }: ModelMetricsLabProps) {
  const regressionChartData = REGRESSION_METRICS.map((m) => ({
    name: m.model.replace(' (300 trees)', '').replace(' Regressor', ''),
    MAE: m.mae,
    RMSE: m.rmse,
    R2: Number((m.r2 * 100).toFixed(1)),
  }));

  const classificationChartData = CONDITION_METRICS_TABLE.map((c) => ({
    name: c.condition.replace(' / Water', '').replace(' Deficiency', ''),
    Precision: Number((c.precision * 100).toFixed(1)),
    Recall: Number((c.recall * 100).toFixed(1)),
    F1: Number((c.f1Score * 100).toFixed(1)),
  }));

  const maxCell = Math.max(...CONFUSION_MATRIX_ROWS.flat());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">{t.metricsTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.metricsSubtitle}</p>
        </div>
        <span className="text-xs text-slate-500">Tested on 1,260 farm records</span>
      </div>

      {/* Easy-to-understand Accuracy Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-500">Harvest prediction accuracy</div>
          <div className="font-display text-3xl font-bold text-emerald-700 tabular-nums mt-1">94.4%</div>
          <p className="text-xs text-slate-600 mt-1">Best model: XGBoost (R² 0.944)</p>
        </div>
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-500">Health detection accuracy</div>
          <div className="font-display text-3xl font-bold text-[#0F2A1D] tabular-nums mt-1">90.2%</div>
          <p className="text-xs text-slate-600 mt-1">Correctly spots healthy vs stressed crops</p>
        </div>
        <div className="glass-panel rounded-xl p-5">
          <div className="text-xs text-slate-500">Average prediction gap</div>
          <div className="font-display text-3xl font-bold text-[#0F172A] tabular-nums mt-1">±0.27 t/ha</div>
          <p className="text-xs text-slate-600 mt-1">Very close to real field harvests</p>
        </div>
      </div>

      {/* Regression Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F172A]">
              {t.regressionHeading}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              We tested 3 models and picked the one with the smallest error (lower MAE/RMSE is better).
            </p>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 text-left font-medium">Model</th>
                    <th className="py-2.5 text-right font-medium">Avg Gap (MAE)</th>
                    <th className="py-2.5 text-right font-medium">RMSE</th>
                    <th className="py-2.5 text-right font-medium">Accuracy (R²)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {REGRESSION_METRICS.map((row) => (
                    <tr
                      key={row.model}
                      className={row.recommended ? 'bg-emerald-50/75 font-semibold' : 'hover:bg-slate-50/60'}
                    >
                      <td className="py-3 text-[#0F172A]">
                        {row.model}
                        {row.recommended && (
                          <span className="block text-[11px] font-medium text-emerald-700">
                            Used in KisanMitra
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right font-mono">{row.mae.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono">{row.rmse.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono text-emerald-800">
                        {(row.r2 * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/70 text-xs text-slate-600">
            XGBoost cuts prediction error by <strong className="text-emerald-800">56%</strong> compared to a basic straight-line formula.
          </div>
        </div>

        <div className="lg:col-span-6 glass-panel rounded-2xl p-6">
          <h3 className="font-display text-sm font-bold text-[#0F172A] mb-3">
            Error Comparison (MAE vs RMSE in t/ha)
          </h3>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regressionChartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F2A1D',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAF7',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="MAE" fill="#22C55E" radius={[6, 6, 0, 0]} maxBarSize={42} />
                <Bar dataKey="RMSE" fill="#0F2A1D" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Classification Metrics & Feature Importance */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
          <h3 className="font-display text-lg font-bold text-[#0F172A]">
            {t.classificationHeading}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Precision, Recall, and F1-Score (%) across 5 crop condition classes
          </p>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classificationChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [`${v}%`]}
                  contentStyle={{
                    backgroundColor: '#0F2A1D',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAF7',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Precision" fill="#0F2A1D" radius={[5, 5, 0, 0]} maxBarSize={26} />
                <Bar dataKey="Recall" fill="#22C55E" radius={[5, 5, 0, 0]} maxBarSize={26} />
                <Bar dataKey="F1" fill="#F59E0B" radius={[5, 5, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
          <h3 className="font-display text-lg font-bold text-[#0F172A]">
            {t.featureImportanceHeading}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            SHAP-aligned mean gain contribution (%) in XGBoost yield model
          </p>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={FEATURE_IMPORTANCE_DATA}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" horizontal={false} />
                <XAxis type="number" unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={118}
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Importance']}
                  contentStyle={{
                    backgroundColor: '#0F2A1D',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAF7',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="importance" radius={[0, 6, 6, 0]} barSize={18}>
                  {FEATURE_IMPORTANCE_DATA.map((entry) => (
                    <Cell
                      key={entry.feature}
                      fill={
                        entry.category === 'Weather'
                          ? '#0F2A1D'
                          : entry.category === 'Soil'
                          ? '#22C55E'
                          : '#F59E0B'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Confusion Matrix Heatmap */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F172A]">
              Validation Confusion Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Rows = Actual class · Columns = Predicted class (diagonal represents correct predictions)
            </p>
          </div>
          <span className="text-xs text-slate-600 font-mono tabular-nums">
            Overall Accuracy: <strong>90.2%</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full max-w-3xl border-separate border-spacing-1.5 text-xs tabular-nums">
            <thead>
              <tr>
                <th className="p-2 text-left text-slate-500 font-medium">Actual \ Pred</th>
                {CONFUSION_MATRIX_LABELS.map((label) => (
                  <th key={label} className="p-2 text-center text-slate-700 font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONFUSION_MATRIX_ROWS.map((row, rIdx) => (
                <tr key={CONFUSION_MATRIX_LABELS[rIdx]}>
                  <td className="p-2 font-semibold text-slate-700">
                    {CONFUSION_MATRIX_LABELS[rIdx]}
                  </td>
                  {row.map((val, cIdx) => {
                    const isDiag = rIdx === cIdx;
                    const intensity = Math.max(0.1, val / maxCell);
                    const bg = isDiag
                      ? `rgba(15, 42, 29, ${0.25 + intensity * 0.72})`
                      : `rgba(245, 158, 11, ${Math.min(0.42, (val / 30) * 0.35)})`;
                    const textClass = isDiag && intensity > 0.35 ? 'text-white font-bold' : 'text-slate-800';
                    return (
                      <td
                        key={`${rIdx}-${cIdx}`}
                        className={`p-3 text-center rounded-lg font-mono ${textClass}`}
                        style={{ backgroundColor: bg }}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
