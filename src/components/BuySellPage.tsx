import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { Language } from '../types/agri';
import {
  formatINR,
  MARKETPLACE_CARD_IMAGES,
  type BuySellCategory,
  type MarketListing,
  type UserBooking,
} from '../data/marketplaceData';
import { SendMessageModal, type SendMessagePayload } from './SendMessageModal';

interface BuySellPageProps {
  listings: MarketListing[];
  region: string;
  language: Language;
  onAddListing: (item: MarketListing) => void;
  onCreateBooking: (booking: UserBooking) => void;
}

const CATEGORIES: BuySellCategory[] = ['All', 'Seeds', 'Produce', 'Fertilizer', 'Livestock', 'Tools'];

export function BuySellPage({
  listings,
  region,
  language,
  onAddListing,
  onCreateBooking,
}: BuySellPageProps) {
  const [category, setCategory] = useState<BuySellCategory>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'low' | 'high'>('default');
  const [contactItem, setContactItem] = useState<MarketListing | null>(null);
  const [showSellForm, setShowSellForm] = useState(false);
  const [sendMsgPayload, setSendMsgPayload] = useState<SendMessagePayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Order / Enquiry state
  const [orderQty, setOrderQty] = useState(1);
  const [buyerPhone, setBuyerPhone] = useState('');
  const [orderNote, setOrderNote] = useState('');

  // Sell form state
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState<Exclude<BuySellCategory, 'All'>>('Produce');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('quintal');
  const [qty, setQty] = useState('10 bags');
  const [seller, setSeller] = useState('');
  const [phone, setPhone] = useState('');
  const [desc, setDesc] = useState('');
  const [formErr, setFormErr] = useState<string | null>(null);

  const visibleListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = listings.filter((item) => {
      if (item.status === 'sold') return false;
      const matchCat = category === 'All' || item.category === category;
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
    if (sortBy === 'low') return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === 'high') return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [listings, category, query, sortBy]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactItem) return;
    const safeQty = Math.max(1, orderQty);
    const total = contactItem.price * safeQty;
    const cleanPhone = buyerPhone.trim();
    const cleanNote = orderNote.trim();
    onCreateBooking({
      id: `buy-req-${Date.now()}`,
      kind: 'buy',
      itemId: contactItem.id,
      title: contactItem.title,
      providerName: contactItem.sellerName,
      date: new Date().toISOString().split('T')[0],
      notes: `Qty: ${safeQty} ${contactItem.unit}${cleanPhone ? ` · Phone: ${cleanPhone}` : ''}${cleanNote ? ` · ${cleanNote}` : ''}`,
      priceSummary: `${formatINR(total)} est.`,
      status: 'Requested',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    const messageLines = [
      `Hello ${contactItem.sellerName}, I am interested in buying "${contactItem.title}" listed on KisanMitra.`,
      `Quantity: ${safeQty} ${contactItem.unit}`,
      `Est. Price: ${formatINR(total)} (${formatINR(contactItem.price)}/${contactItem.unit})`,
      `Location: ${contactItem.location}`,
    ];
    if (cleanPhone) messageLines.push(`My Phone: ${cleanPhone}`);
    if (cleanNote) messageLines.push(`Message: ${cleanNote}`);
    messageLines.push('Is this still available?');

    setSendMsgPayload({
      title: 'Order Enquiry Ready',
      recipientName: contactItem.sellerName,
      defaultRecipientPhone: contactItem.phone,
      requesterPhone: cleanPhone,
      message: messageLines.join('\n'),
    });
    setContactItem(null);
    setOrderNote('');
    setBuyerPhone('');
    notify(`Enquiry saved for ${contactItem.sellerName}. Tap WhatsApp or SMS to send it.`);
  };

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    if (!title.trim() || !seller.trim() || !phone.trim() || Number.isNaN(numPrice) || numPrice <= 0) {
      setFormErr('Please enter item name, valid price, seller name, and phone number.');
      return;
    }
    onAddListing({
      id: `buy-user-${Date.now()}`,
      title: title.trim(),
      category: cat,
      price: Math.round(numPrice),
      unit: unit.trim() || 'unit',
      quantity: qty.trim() || 'Available now',
      location: region,
      sellerName: seller.trim(),
      phone: phone.trim(),
      description: desc.trim() || `Direct farm listing near ${region}.`,
      image: MARKETPLACE_CARD_IMAGES.buySell,
      isUserOwned: true,
      status: 'active',
    });
    setShowSellForm(false);
    setTitle('');
    setPrice('');
    setSeller('');
    setPhone('');
    setDesc('');
    setFormErr(null);
    notify('Your ad is live in Buy & Sell and saved in My Ads!');
  };

  const heading =
    language === 'kn' ? 'ಕೊಳ್ಳಿ & ಮಾರಿ' : language === 'hi' ? 'खरीदें और बेचें' : 'Buy & Sell Agri Products';
  const sub =
    language === 'kn'
      ? 'ಬೀಜ, ಗೊಬ್ಬರ, ಬೆಳೆ, ಜಾನುವಾರು ಮತ್ತು ಕೃಷಿ ಸಾಮಗ್ರಿಗಳು'
      : language === 'hi'
      ? 'बीज, खाद, फसल, पशुधन और खेती के औज़ार सीधे खरीदें-बेचें'
      : 'Seeds, fresh harvest, vermicompost, cattle & tools direct from farmers';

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
          onClick={() => setShowSellForm(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-semibold shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Sell Item</span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search seeds, tomatoes, cow, sprayer, or village..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5F8F5] border border-emerald-900/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>
          <select
            aria-label="Sort listings"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'low' | 'high')}
            className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold bg-[#F5F8F5] border border-emerald-900/10 rounded-xl"
          >
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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

      {/* Cards */}
      {visibleListings.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">No items match your search</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visibleListings.map((item) => (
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
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-slate-700 shadow-xs">
                  {item.quantity}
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
                      setContactItem(item);
                      setOrderQty(1);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Buy / Contact
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Contact / Order Modal */}
      {contactItem && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">Contact Seller</h3>
                <p className="text-xs text-emerald-100">{contactItem.sellerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setContactItem(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEnquiry} className="p-5 space-y-4">
              <div className="rounded-xl bg-[#EBF7EC] border border-[#CDE7D0] p-3.5 text-sm">
                <div className="font-bold text-[#0F172A]">{contactItem.title}</div>
                <div className="text-xs text-slate-600 mt-1 inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0D6B2E]" />
                  {contactItem.phone} · {formatINR(contactItem.price)}/{contactItem.unit}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Quantity ({contactItem.unit})</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={orderQty}
                    onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm tabular-nums"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Your Phone</span>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Message to Seller</span>
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="When can I inspect / pick up?"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Estimated Price</div>
                  <div className="font-display text-lg font-extrabold text-[#0D6B2E] tabular-nums">
                    {formatINR(contactItem.price * orderQty)}
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
                >
                  Send Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sell Item Modal */}
      {showSellForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Post an Item for Sale</h3>
              <button
                type="button"
                onClick={() => setShowSellForm(false)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAd} className="p-5 space-y-3.5 overflow-y-auto">
              {formErr && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {formErr}
                </div>
              )}
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Item Name *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fresh Ragi Grain Sacks"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <div className="grid grid-cols-3 gap-2">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Category</span>
                  <select
                    value={cat}
                    onChange={(e) => setCat(e.target.value as Exclude<BuySellCategory, 'All'>)}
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
                  <span>Price (₹) *</span>
                  <input
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="1800"
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Per Unit</span>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="bag / kg"
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Available Stock</span>
                <input
                  type="text"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  placeholder="e.g., 20 bags ready"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Your Name *</span>
                  <input
                    type="text"
                    value={seller}
                    onChange={(e) => setSeller(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Phone *</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Description</span>
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Harvest date, quality grade, pickup details..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm resize-none"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
              >
                Publish Ad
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
