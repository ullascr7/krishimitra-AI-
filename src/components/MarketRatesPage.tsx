import { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Search,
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
import type { Language } from '../types/agri';
import { formatINR, MANDI_RATES } from '../data/marketplaceData';

interface MarketRatesPageProps {
  savedAlerts: string[];
  language: Language;
  onToggleAlert: (rateId: string, commodity: string, market: string, modalPrice: number) => void;
}

const STATES = ['All States', ...Array.from(new Set(MANDI_RATES.map((r) => r.state)))];

export function MarketRatesPage({
  savedAlerts,
  language,
  onToggleAlert,
}: MarketRatesPageProps) {
  const [stateFilter, setStateFilter] = useState('All States');
  const [query, setQuery] = useState('');

  const visibleRates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MANDI_RATES.filter((r) => {
      const matchState = stateFilter === 'All States' || r.state === stateFilter;
      const matchQ =
        !q ||
        r.commodity.toLowerCase().includes(q) ||
        r.variety.toLowerCase().includes(q) ||
        r.market.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q);
      return matchState && matchQ;
    });
  }, [stateFilter, query]);

  const topGainer = useMemo(
    () => [...MANDI_RATES].sort((a, b) => b.change - a.change)[0],
    []
  );
  const highestRate = useMemo(
    () => [...MANDI_RATES].sort((a, b) => b.modalPrice - a.modalPrice)[0],
    []
  );

  const chartData = useMemo(
    () =>
      visibleRates.slice(0, 7).map((r) => ({
        name: r.commodity,
        price: r.modalPrice,
        market: r.market,
        up: r.change >= 0,
      })),
    [visibleRates]
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0F172A]">
          {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು' : language === 'hi' ? 'मंडी भाव आज' : 'Live Market Rates (Mandi)'}
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Check daily crop prices per quintal (100 kg) and tap the bell to save price alerts
        </p>
      </div>

      {/* Quick Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-4">
          <div className="text-xs font-medium text-[#0D6B2E]">Top Gainer Today</div>
          <div className="font-display text-xl font-extrabold text-[#0F172A] mt-1">
            {topGainer.commodity}
          </div>
          <div className="text-xs font-bold text-emerald-700 mt-0.5 tabular-nums">
            +{formatINR(topGainer.change)} / qtl · {topGainer.market}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-medium text-slate-500">Highest Modal Price</div>
          <div className="font-display text-xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
            {formatINR(highestRate.modalPrice)}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">
            {highestRate.commodity} · {highestRate.market}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-medium text-slate-500">Active Price Alerts</div>
          <div className="font-display text-xl font-extrabold text-[#0D6B2E] mt-1 tabular-nums">
            {savedAlerts.length}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">
            Saved to your header notification bell
          </div>
        </div>
      </div>

      {/* Search + State Filter */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any of 15 main crops (Rice, Ragi, Coffee, Arecanut, Banana, Tur Dal...) or APMC..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5F8F5] border border-emerald-900/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STATES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStateFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                stateFilter === st
                  ? 'bg-[#0D6B2E] text-white'
                  : 'bg-[#EBF7EC] text-[#0D6B2E] hover:bg-[#d7efd9]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Price Comparison Chart */}
      {chartData.length > 0 && (
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-display text-sm font-bold text-[#0F172A] mb-3">
            Modal Price Comparison (₹ per quintal)
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [formatINR(Number(v)), 'Modal Price / qtl']}
                  contentStyle={{
                    backgroundColor: '#0D6B2E',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="price" radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive={false}>
                  {chartData.map((d, idx) => (
                    <Cell key={`${d.name}-${idx}`} fill={d.up ? '#16A34A' : '#F59E0B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Rates Cards / Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F5F9F5] border-b border-emerald-900/10 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 text-left font-semibold">Crop & Variety</th>
                <th className="py-3 px-4 text-left font-semibold">Market (Mandi)</th>
                <th className="py-3 px-4 text-right font-semibold">Min – Max</th>
                <th className="py-3 px-4 text-right font-semibold">Modal Rate</th>
                <th className="py-3 px-4 text-right font-semibold">Change</th>
                <th className="py-3 px-4 text-center font-semibold">Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {visibleRates.map((rate) => {
                const alerted = savedAlerts.includes(rate.id);
                return (
                  <tr key={rate.id} className="hover:bg-[#F8FBF8]">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0F172A]">{rate.commodity}</div>
                      <div className="text-xs text-slate-500">{rate.variety}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{rate.market}</div>
                      <div className="text-xs text-slate-500">{rate.state}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-slate-600 whitespace-nowrap">
                      {formatINR(rate.minPrice)} – {formatINR(rate.maxPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-display font-extrabold text-[#0D6B2E] whitespace-nowrap">
                      {formatINR(rate.modalPrice)}
                      <span className="text-[11px] font-normal text-slate-500">/qtl</span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {rate.change > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <TrendingUp className="w-3.5 h-3.5" />+{formatINR(rate.change)}
                        </span>
                      ) : rate.change < 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600">
                          <TrendingDown className="w-3.5 h-3.5" />{formatINR(rate.change)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Steady</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleAlert(rate.id, rate.commodity, rate.market, rate.modalPrice)
                        }
                        aria-label={alerted ? 'Remove price alert' : 'Set price alert'}
                        className={`p-2 rounded-full transition-colors cursor-pointer ${
                          alerted
                            ? 'bg-[#0D6B2E] text-white'
                            : 'bg-[#EBF7EC] text-[#0D6B2E] hover:bg-[#d7efd9]'
                        }`}
                      >
                        {alerted ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 text-center">
        Reference mandi rates shown for demonstration (₹ per quintal). Verify final sale prices at your local APMC yard before transport.
      </p>
    </div>
  );
}
