import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  Search,
  Star,
  Tractor,
  X,
} from 'lucide-react';
import type { Language } from '../types/agri';
import {
  formatINR,
  MARKETPLACE_CARD_IMAGES,
  type RentCategory,
  type RentalListing,
  type UserBooking,
} from '../data/marketplaceData';
import { SendMessageModal, type SendMessagePayload } from './SendMessageModal';

interface RentPageProps {
  rentals: RentalListing[];
  region: string;
  language: Language;
  onAddRental: (item: RentalListing) => void;
  onCreateBooking: (booking: UserBooking) => void;
}

const CATEGORIES: RentCategory[] = ['All', 'Tractor', 'Harvester', 'Sprayer', 'Borewell', 'Tiller'];

export function RentPage({
  rentals,
  region,
  language,
  onAddRental,
  onCreateBooking,
}: RentPageProps) {
  const [category, setCategory] = useState<RentCategory>('All');
  const [query, setQuery] = useState('');
  const [bookingItem, setBookingItem] = useState<RentalListing | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [sendMsgPayload, setSendMsgPayload] = useState<SendMessagePayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Booking form state
  const [bookDate, setBookDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(2);
  const [farmerPhone, setFarmerPhone] = useState('');
  const [bookNotes, setBookNotes] = useState('');

  // Add listing form state
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<Exclude<RentCategory, 'All'>>('Tractor');
  const [newPrice, setNewPrice] = useState('700');
  const [newUnit, setNewUnit] = useState<'hour' | 'day' | 'acre'>('hour');
  const [newOwner, setNewOwner] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const visibleRentals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rentals.filter((item) => {
      if (item.status === 'paused') return false;
      const matchCat = category === 'All' || item.category === category;
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.ownerName.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [rentals, category, query]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingItem) return;
    const safeDuration = Math.max(1, duration);
    const total = bookingItem.price * safeDuration;
    const cleanPhone = farmerPhone.trim();
    const cleanNotes = bookNotes.trim();
    onCreateBooking({
      id: `bk-${Date.now()}`,
      kind: 'rent',
      itemId: bookingItem.id,
      title: bookingItem.title,
      providerName: bookingItem.ownerName,
      date: bookDate,
      notes: `${safeDuration} ${bookingItem.unit}(s)${cleanPhone ? ` · Phone: ${cleanPhone}` : ''}${cleanNotes ? ` · ${cleanNotes}` : ''}`,
      priceSummary: `${formatINR(total)} est.`,
      status: 'Requested',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    const messageLines = [
      `Hello ${bookingItem.ownerName}, I would like to book your ${bookingItem.title} on KisanMitra.`,
      `Location: ${bookingItem.location}`,
      `Date: ${bookDate}`,
      `Duration: ${safeDuration} ${bookingItem.unit}(s)`,
      `Est. Total: ${formatINR(total)}`,
    ];
    if (cleanPhone) messageLines.push(`My Phone: ${cleanPhone}`);
    if (cleanNotes) messageLines.push(`Note: ${cleanNotes}`);
    messageLines.push('Please confirm availability.');

    setSendMsgPayload({
      title: 'Rental Request Ready',
      recipientName: bookingItem.ownerName,
      defaultRecipientPhone: bookingItem.phone,
      requesterPhone: cleanPhone,
      message: messageLines.join('\n'),
    });
    setBookingItem(null);
    setBookNotes('');
    setFarmerPhone('');
    showToast(`Booking saved for ${bookingItem.title}. Tap WhatsApp or SMS to notify the owner.`);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(newPrice);
    if (!newTitle.trim() || !newOwner.trim() || !newPhone.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      setFormError('Please fill in machine name, rent price, your name, and phone number.');
      return;
    }
    const created: RentalListing = {
      id: `rent-user-${Date.now()}`,
      title: newTitle.trim(),
      category: newCat,
      price: Math.round(priceNum),
      unit: newUnit,
      location: region,
      ownerName: newOwner.trim(),
      phone: newPhone.trim(),
      rating: 5.0,
      available: true,
      description: newDesc.trim() || `${newCat} available for rent near ${region}.`,
      image: MARKETPLACE_CARD_IMAGES.rent,
      isUserOwned: true,
      status: 'active',
    };
    onAddRental(created);
    setShowAddForm(false);
    setNewTitle('');
    setNewOwner('');
    setNewPhone('');
    setNewDesc('');
    setFormError(null);
    showToast('Your machine is now live on Rent and saved in My Ads!');
  };

  const titleText =
    language === 'kn' ? 'ಯಂತ್ರಗಳ ಬಾಡಿಗೆ' : language === 'hi' ? 'मशीन किराए पर लें' : 'Rent Farm Equipment';
  const subText =
    language === 'kn'
      ? 'ಟ್ರ್ಯಾಕ್ಟರ್, ಹಾರ್ವೆಸ್ಟರ್, ಸ್ಪ್ರೇಯರ್ ಮತ್ತು ಬೋರ್‌ವೆಲ್ ಸೇವೆಗಳು'
      : language === 'hi'
      ? 'ट्रैक्टर, हार्वेस्टर, स्प्रेयर और बोरवेल सेवाएँ बुक करें'
      : 'Tractors, harvesters, drones, borewell rigs & more near you';

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-xl bg-[#0D6B2E] text-white px-4 py-3 text-sm font-medium flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">{titleText}</h2>
          <p className="text-sm text-slate-600 mt-0.5">{subText}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-semibold shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>List Equipment</span>
        </button>
      </div>

      {/* Search + Category Filter */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tractor, drone, borewell, or village..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5F8F5] border border-emerald-900/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#0D6B2E] text-white'
                  : 'bg-[#EBF7EC] text-[#0D6B2E] hover:bg-[#d7efd9]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      {visibleRentals.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
          <Tractor className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">No matching machines found</p>
          <p className="text-xs text-slate-500">Try clearing your search or switch to All categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visibleRentals.map((item) => (
            <article key={item.id} className="glass-panel rounded-2xl overflow-hidden flex flex-col">
              <div className="relative h-40 bg-emerald-50 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-[#0D6B2E] shadow-xs">
                  {item.category}
                </div>
                <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-white/95 text-[11px] font-bold text-slate-800 inline-flex items-center gap-1 shadow-xs">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  {item.rating.toFixed(1)}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#0F172A] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0D6B2E] shrink-0" />
                    <span className="truncate">{item.location}</span>
                    {item.isUserOwned && (
                      <span className="ml-auto text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Yours
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-lg font-extrabold text-[#0D6B2E] tabular-nums">
                      {formatINR(item.price)}
                    </span>
                    <span className="text-xs text-slate-500"> / {item.unit}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingItem(item);
                      setDuration(2);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Book Equipment Modal */}
      {bookingItem && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">Book Rental</h3>
                <p className="text-xs text-emerald-100">{bookingItem.ownerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingItem(null)}
                aria-label="Close booking dialog"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="p-5 space-y-4">
              <div className="rounded-xl bg-[#EBF7EC] border border-[#CDE7D0] p-3.5 text-sm">
                <div className="font-bold text-[#0F172A]">{bookingItem.title}</div>
                <div className="text-xs text-slate-600 mt-1 inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0D6B2E]" />
                  {bookingItem.phone} · {formatINR(bookingItem.price)}/{bookingItem.unit}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0D6B2E]" /> Start Date
                  </span>
                  <input
                    type="date"
                    required
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-medium"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>How many {bookingItem.unit}s?</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    required
                    value={duration}
                    onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-medium tabular-nums"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Your Phone Number</span>
                <input
                  type="tel"
                  value={farmerPhone}
                  onChange={(e) => setFarmerPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Field Note (optional)</span>
                <input
                  type="text"
                  value={bookNotes}
                  onChange={(e) => setBookNotes(e.target.value)}
                  placeholder="e.g., 2 acres flat paddy field near canal"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Estimated Total</div>
                  <div className="font-display text-lg font-extrabold text-[#0D6B2E] tabular-nums">
                    {formatINR(bookingItem.price * duration)}
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
                >
                  Confirm Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List Equipment Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">List Your Machine for Rent</h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label="Close form"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="p-5 space-y-3.5 overflow-y-auto">
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {formError}
                </div>
              )}

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Machine / Service Name *</span>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Swaraj 744 FE Tractor"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <div className="grid grid-cols-3 gap-2.5">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Type</span>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as Exclude<RentCategory, 'All'>)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Rent (₹) *</span>
                  <input
                    type="number"
                    min={50}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Per</span>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value as 'hour' | 'day' | 'acre')}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="hour">Hour</option>
                    <option value="day">Day</option>
                    <option value="acre">Acre</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Your Name *</span>
                  <input
                    type="text"
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Phone *</span>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Short Details</span>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Condition, driver included, nearby villages..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm resize-none"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
              >
                Publish Rental Listing
              </button>
            </form>
          </div>
        </div>
      )}
      <SendMessageModal
        payload={sendMsgPayload}
        onClose={() => setSendMsgPayload(null)}
      />
    </div>
  );
}
