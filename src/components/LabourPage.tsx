import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { Language } from '../types/agri';
import {
  formatINR,
  type LabourCategory,
  type LabourListing,
  type UserBooking,
} from '../data/marketplaceData';

interface LabourPageProps {
  workers: LabourListing[];
  region: string;
  language: Language;
  onAddWorker: (w: LabourListing) => void;
  onCreateBooking: (booking: UserBooking) => void;
}

const CATEGORIES: LabourCategory[] = ['All', 'Harvesting', 'Operator', 'Spraying', 'Weeding', 'Irrigation'];

export function LabourPage({
  workers,
  region,
  language,
  onAddWorker,
  onCreateBooking,
}: LabourPageProps) {
  const [category, setCategory] = useState<LabourCategory>('All');
  const [query, setQuery] = useState('');
  const [hireTarget, setHireTarget] = useState<LabourListing | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Booking state
  const [workDate, setWorkDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [days, setDays] = useState(2);
  const [hirePhone, setHirePhone] = useState('');
  const [hireNote, setHireNote] = useState('');

  // Add service form
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [cat, setCat] = useState<Exclude<LabourCategory, 'All'>>('Harvesting');
  const [rate, setRate] = useState('500');
  const [teamSize, setTeamSize] = useState('1');
  const [phone, setPhone] = useState('');
  const [desc, setDesc] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const visibleWorkers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workers.filter((w) => {
      if (w.status === 'paused') return false;
      const matchCat = category === 'All' || w.category === category;
      const matchQ =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.role.toLowerCase().includes(q) ||
        w.location.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [workers, category, query]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleConfirmHire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hireTarget) return;
    const estTotal = hireTarget.ratePerDay * hireTarget.teamSize * Math.max(1, days);
    onCreateBooking({
      id: `lab-bk-${Date.now()}`,
      kind: 'labour',
      itemId: hireTarget.id,
      title: `${hireTarget.name} (${hireTarget.role})`,
      providerName: hireTarget.name,
      date: workDate,
      notes: `${hireTarget.teamSize} worker(s) × ${days} day(s)${hirePhone ? ` · Phone: ${hirePhone}` : ''}${hireNote ? ` · ${hireNote}` : ''}`,
      priceSummary: `${formatINR(estTotal)} est.`,
      status: 'Requested',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setHireTarget(null);
    setHireNote('');
    setHirePhone('');
    notify(`Hire request sent to ${hireTarget.name}! Track it in My Ads.`);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const rateNum = Number(rate);
    const sizeNum = Math.max(1, Number(teamSize) || 1);
    if (!name.trim() || !phone.trim() || Number.isNaN(rateNum) || rateNum <= 0) {
      setErr('Please enter your name, daily rate, and phone number.');
      return;
    }
    onAddWorker({
      id: `lab-user-${Date.now()}`,
      name: name.trim(),
      role: role.trim() || `${cat} Specialist`,
      category: cat,
      ratePerDay: Math.round(rateNum),
      teamSize: sizeNum,
      experienceYears: 4,
      location: region,
      phone: phone.trim(),
      languages: [language === 'kn' ? 'Kannada' : language === 'hi' ? 'Hindi' : 'English'],
      available: true,
      description: desc.trim() || `Available for ${cat.toLowerCase()} work around ${region}.`,
      isUserOwned: true,
      status: 'active',
    });
    setShowAddForm(false);
    setName('');
    setRole('');
    setPhone('');
    setDesc('');
    setErr(null);
    notify('Your service listing is live and saved in My Ads!');
  };

  const heading =
    language === 'kn' ? 'ಕೂಲಿ & ಸೇವೆಗಳು' : language === 'hi' ? 'मज़दूर व सेवाएँ' : 'Labour & Farm Services';
  const sub =
    language === 'kn'
      ? 'ಕಟಾವು ತಂಡಗಳು, ಟ್ರ್ಯಾಕ್ಟರ್ ಚಾಲಕರು ಮತ್ತು ಸಿಂಪಡಣೆ ಸೇವೆ'
      : language === 'hi'
      ? 'कटाई टीम, मशीन ऑपरेटर, छिड़काव और सिंचाई कारीगर'
      : 'Trusted harvest crews, tractor operators, spraying & drip specialists';

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-xl bg-[#0D6B2E] text-white px-4 py-3 text-sm font-medium flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">{heading}</h2>
          <p className="text-sm text-slate-600 mt-0.5">{sub}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-semibold shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Offer Service</span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search harvesting crew, tractor driver, spraying..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5F8F5] border border-emerald-900/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                category === c
                  ? 'bg-[#0D6B2E] text-white'
                  : 'bg-[#EBF7EC] text-[#0D6B2E] hover:bg-[#d7efd9]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Workers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {visibleWorkers.map((w) => (
          <article key={w.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F1F6F2] text-[11px] font-bold text-[#0D6B2E]">
                  {w.category} · {w.teamSize} {w.teamSize === 1 ? 'person' : 'people'}
                </span>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#0F172A]">{w.name}</h3>
                <p className="text-xs font-semibold text-[#0D6B2E]">{w.role}</p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{w.description}</p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0D6B2E]" />
                  {w.location}
                </span>
                <span>{w.experienceYears} yrs exp</span>
              </div>
              <div className="text-[11px] text-slate-500">Speaks: {w.languages.join(', ')}</div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div>
                <span className="font-display text-lg font-extrabold text-[#0D6B2E] tabular-nums">
                  {formatINR(w.ratePerDay)}
                </span>
                <span className="text-xs text-slate-500"> / worker / day</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHireTarget(w);
                  setDays(2);
                }}
                className="px-4 py-2 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-xs font-bold cursor-pointer"
              >
                Hire Now
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Hire Modal */}
      {hireTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Book Farm Team</h3>
              <button
                type="button"
                onClick={() => setHireTarget(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmHire} className="p-5 space-y-4">
              <div className="rounded-xl bg-[#EBF7EC] border border-[#CDE7D0] p-3.5 text-sm">
                <div className="font-bold text-[#0F172A]">{hireTarget.name}</div>
                <div className="text-xs text-slate-600 mt-1 inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0D6B2E]" />
                  {hireTarget.phone} · {hireTarget.teamSize} worker(s)
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Start Date</span>
                  <input
                    type="date"
                    required
                    value={workDate}
                    onChange={(e) => setWorkDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Number of Days</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    required
                    value={days}
                    onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm tabular-nums"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Your Phone</span>
                <input
                  type="tel"
                  value={hirePhone}
                  onChange={(e) => setHirePhone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Work Details (optional)</span>
                <input
                  type="text"
                  value={hireNote}
                  onChange={(e) => setHireNote(e.target.value)}
                  placeholder="e.g., 3 acres rice harvesting, lunch provided"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Estimated Wage Total</div>
                  <div className="font-display text-lg font-extrabold text-[#0D6B2E] tabular-nums">
                    {formatINR(hireTarget.ratePerDay * hireTarget.teamSize * days)}
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
                >
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Offer Service Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Register Worker / Service Team</h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRegister} className="p-5 space-y-3.5 overflow-y-auto">
              {err && <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{err}</div>}
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Your Name / Team Name *</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Work / Skill Title</span>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., Sugarcane Harvesting Team"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Category</span>
                  <select
                    value={cat}
                    onChange={(e) => setCat(e.target.value as Exclude<LabourCategory, 'All'>)}
                    className="w-full px-2 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Rate/Day ₹ *</span>
                  <input
                    type="number"
                    min={100}
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Workers</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
              </div>
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Phone Number *</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Short Description</span>
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm resize-none"
                />
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
              >
                Publish Service
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
