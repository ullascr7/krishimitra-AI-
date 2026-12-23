import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Headset,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  X,
} from 'lucide-react';
import type { CropType, Language } from '../types/agri';
import { formatCropLabel } from '../data/agriData';
import {
  AGRI_EXPERTS,
  type AgriExpertProfile,
  type UserBooking,
} from '../data/marketplaceData';

interface AgriExpertPageProps {
  crop: CropType;
  language: Language;
  onOpenChat: () => void;
  onCreateBooking: (booking: UserBooking) => void;
}

const LANG_NAME: Record<Language, string> = {
  en: 'English',
  kn: 'ಕನ್ನಡ',
  hi: 'हिन्दी',
};

export function AgriExpertPage({
  crop,
  language,
  onOpenChat,
  onCreateBooking,
}: AgriExpertPageProps) {
  const [langFilter, setLangFilter] = useState<'all' | Language>('all');
  const [selectedExpert, setSelectedExpert] = useState<AgriExpertProfile | null>(null);
  const [callDate, setCallDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slotTime, setSlotTime] = useState('Today, 4:30 PM');
  const [userPhone, setUserPhone] = useState('');
  const [question, setQuestion] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const visibleExperts = useMemo(() => {
    return AGRI_EXPERTS.filter(
      (ex) => langFilter === 'all' || ex.languages.includes(langFilter)
    );
  }, [langFilter]);

  const handleBookCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExpert) return;
    onCreateBooking({
      id: `exp-bk-${Date.now()}`,
      kind: 'expert',
      itemId: selectedExpert.id,
      title: `Call with ${selectedExpert.name}`,
      providerName: selectedExpert.role,
      date: callDate,
      notes: `${slotTime} · Crop: ${formatCropLabel(crop, language)}${userPhone ? ` · Phone: ${userPhone}` : ''}${question ? ` · "${question}"` : ''}`,
      priceSummary: selectedExpert.feeLabel,
      status: 'Confirmed',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setSelectedExpert(null);
    setQuestion('');
    setUserPhone('');
    setToast(`Callback booked with ${selectedExpert.name}! See details in My Ads.`);
    setTimeout(() => setToast(null), 3400);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-xl bg-[#0D6B2E] text-white px-4 py-3 text-sm font-medium flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0F172A]">
          {language === 'kn' ? 'ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ' : language === 'hi' ? 'कृषि विशेषज्ञ से बात करें' : 'Talk to an Agri Expert'}
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Book a callback with a human farming specialist, or get instant free help from KisanMitra AI
        </p>
      </div>

      {/* Instant AI Helper Banner */}
      <div className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#0D6B2E] text-white flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
              Need an answer right now?
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              Ask our AI farm helper anytime in English, ಕನ್ನಡ, or हिन्दी — grounded in your {formatCropLabel(crop, language)} field details.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenChat}
          className="px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold whitespace-nowrap cursor-pointer shrink-0"
        >
          Chat Free Now
        </button>
      </div>

      {/* Language Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['all', 'en', 'kn', 'hi'] as const).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLangFilter(code)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              langFilter === code
                ? 'bg-[#0D6B2E] text-white'
                : 'bg-white border border-emerald-900/12 text-[#0D6B2E] hover:bg-[#EBF7EC]'
            }`}
          >
            {code === 'all' ? 'All Languages' : LANG_NAME[code]}
          </button>
        ))}
      </div>

      {/* Expert Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {visibleExperts.map((expert) => (
          <article key={expert.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-[#EBF7EC] text-[#0D6B2E] flex items-center justify-center shrink-0">
                    <Headset className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F172A]">{expert.name}</h3>
                    <p className="text-xs font-semibold text-[#0D6B2E]">{expert.role}</p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 bg-amber-50 px-2 py-0.5 rounded-full">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {expert.rating.toFixed(1)}
                </div>
              </div>

              <div className="text-sm text-slate-700">
                <strong>Specialty:</strong> {expert.specialty}
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                {expert.crops.map((c) => (
                  <span key={c} className="px-2.5 py-0.5 rounded-full bg-[#F2F7F3] text-slate-700">
                    {c}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0D6B2E]" />
                  {expert.location}
                </span>
                <span>{expert.experienceYears} yrs exp</span>
                <span>{expert.languages.map((l) => LANG_NAME[l]).join(' · ')}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#0D6B2E]">{expert.feeLabel}</div>
                <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {expert.nextSlot}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedExpert(expert);
                  setSlotTime(expert.nextSlot);
                }}
                className="px-4 py-2 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-xs font-bold cursor-pointer"
              >
                Request Call
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Book Call Modal */}
      {selectedExpert && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">Book Callback</h3>
                <p className="text-xs text-emerald-100">{selectedExpert.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExpert(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleBookCall} className="p-5 space-y-4">
              <div className="rounded-xl bg-[#EBF7EC] border border-[#CDE7D0] p-3 text-xs text-slate-700 inline-flex items-center gap-2 w-full">
                <Phone className="w-4 h-4 text-[#0D6B2E] shrink-0" />
                <span>Helpline: <strong>{selectedExpert.phone}</strong> · {selectedExpert.feeLabel}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Preferred Date</span>
                  <input
                    type="date"
                    required
                    value={callDate}
                    onChange={(e) => setCallDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Time Slot</span>
                  <select
                    value={slotTime}
                    onChange={(e) => setSlotTime(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Morning (9:30 AM)">Morning (9:30 AM)</option>
                    <option value="Afternoon (2:00 PM)">Afternoon (2:00 PM)</option>
                    <option value="Today, 4:30 PM">Today, 4:30 PM</option>
                    <option value="Evening (6:00 PM)">Evening (6:00 PM)</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Your Phone Number *</span>
                <input
                  type="tel"
                  required
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>What would you like to ask?</span>
                <textarea
                  rows={2}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`Question about my ${crop} crop...`}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm resize-none"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
              >
                Confirm Callback Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
