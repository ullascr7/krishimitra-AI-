import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Package,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { Language, NavTab } from '../types/agri';
import {
  formatINR,
  type CommunityPost,
  type LabourListing,
  type MarketListing,
  type RentalListing,
  type UserBooking,
} from '../data/marketplaceData';

interface MyAdsPageProps {
  rentals: RentalListing[];
  listings: MarketListing[];
  workers: LabourListing[];
  bookings: UserBooking[];
  communityPosts: CommunityPost[];
  language: Language;
  onNavigate: (tab: NavTab) => void;
  onDeleteRental: (id: string) => void;
  onDeleteListing: (id: string) => void;
  onDeleteWorker: (id: string) => void;
  onCancelBooking: (id: string) => void;
}

export function MyAdsPage({
  rentals,
  listings,
  workers,
  bookings,
  communityPosts,
  language,
  onNavigate,
  onDeleteRental,
  onDeleteListing,
  onDeleteWorker,
  onCancelBooking,
}: MyAdsPageProps) {
  const [tab, setTab] = useState<'bookings' | 'ads'>('bookings');

  const myRentals = rentals.filter((r) => r.isUserOwned);
  const myListings = listings.filter((m) => m.isUserOwned);
  const myWorkers = workers.filter((w) => w.isUserOwned);
  const myPosts = communityPosts.filter((p) => p.isUserOwned);
  const totalAds = myRentals.length + myListings.length + myWorkers.length;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0F172A]">
          {language === 'kn' ? 'ನನ್ನ ಜಾಹೀರಾತು & ಬುಕಿಂಗ್' : language === 'hi' ? 'मेरे विज्ञापन और बुकिंग' : 'My Ads & Bookings'}
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Track all your rental bookings, buy requests, expert calls, and items you posted
        </p>
      </div>

      {/* Quick Counts */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] p-4 text-center">
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D6B2E] tabular-nums">
            {bookings.length}
          </div>
          <div className="text-xs font-semibold text-slate-700 mt-0.5">Bookings</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 text-center">
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums">
            {totalAds}
          </div>
          <div className="text-xs font-semibold text-slate-600 mt-0.5">Posted Ads</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 text-center">
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums">
            {myPosts.length}
          </div>
          <div className="text-xs font-semibold text-slate-600 mt-0.5">Questions</div>
        </div>
      </div>

      {/* Segmented Switch */}
      <div className="inline-flex p-1 bg-white border border-emerald-900/10 rounded-xl shadow-2xs">
        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
            tab === 'bookings' ? 'bg-[#0D6B2E] text-white' : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          My Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('ads')}
          className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
            tab === 'ads' ? 'bg-[#0D6B2E] text-white' : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          My Posted Ads ({totalAds})
        </button>
      </div>

      {tab === 'bookings' ? (
        bookings.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No bookings yet</p>
            <p className="text-xs text-slate-500">
              Rent a tractor, buy seeds, hire workers, or request an expert callback to see it here.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('rent')}
                className="px-4 py-2 rounded-xl bg-[#0D6B2E] text-white text-xs font-bold cursor-pointer"
              >
                Browse Rent
              </button>
              <button
                type="button"
                onClick={() => onNavigate('buy-sell')}
                className="px-4 py-2 rounded-xl bg-[#EBF7EC] text-[#0D6B2E] text-xs font-bold cursor-pointer"
              >
                Browse Buy &amp; Sell
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((bk) => (
              <div
                key={bk.id}
                className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="uppercase font-bold text-[#0D6B2E] bg-[#EBF7EC] px-2 py-0.5 rounded-full">
                      {bk.kind}
                    </span>
                    <span
                      className={`font-bold inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                        bk.status === 'Confirmed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : bk.status === 'Cancelled'
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {bk.status === 'Confirmed' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : bk.status === 'Cancelled' ? (
                        <XCircle className="w-3 h-3" />
                      ) : null}
                      {bk.status}
                    </span>
                    <span className="text-slate-400">· {bk.date}</span>
                  </div>
                  <div className="font-display text-base font-bold text-[#0F172A]">{bk.title}</div>
                  <div className="text-xs text-slate-600">
                    {bk.providerName} · {bk.notes}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <div className="font-display font-extrabold text-[#0D6B2E] text-sm tabular-nums">
                    {bk.priceSummary}
                  </div>
                  {bk.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(bk.id)}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : totalAds === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">You have not posted any ads yet</p>
          <p className="text-xs text-slate-500">
            List your tractor for rent, sell harvested produce, or register a farm crew to manage it here.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('rent')}
              className="px-4 py-2 rounded-xl bg-[#0D6B2E] text-white text-xs font-bold cursor-pointer"
            >
              + List Equipment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('buy-sell')}
              className="px-4 py-2 rounded-xl bg-[#EBF7EC] text-[#0D6B2E] text-xs font-bold cursor-pointer"
            >
              + Sell Item
            </button>
            <button
              type="button"
              onClick={() => onNavigate('labour')}
              className="px-4 py-2 rounded-xl bg-[#EBF7EC] text-[#0D6B2E] text-xs font-bold cursor-pointer"
            >
              + Offer Service
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {myRentals.map((r) => (
            <div key={r.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-[#0D6B2E] uppercase">Rent · {r.category}</div>
                <div className="font-display font-bold text-[#0F172A]">{r.title}</div>
                <div className="text-xs text-slate-600">{formatINR(r.price)}/{r.unit} · {r.location}</div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteRental(r.id)}
                className="p-2 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
                aria-label="Delete rental listing"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {myListings.map((m) => (
            <div key={m.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-[#0D6B2E] uppercase">Buy &amp; Sell · {m.category}</div>
                <div className="font-display font-bold text-[#0F172A]">{m.title}</div>
                <div className="text-xs text-slate-600">{formatINR(m.price)}/{m.unit} · {m.quantity}</div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteListing(m.id)}
                className="p-2 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
                aria-label="Delete ad"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {myWorkers.map((w) => (
            <div key={w.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-[#0D6B2E] uppercase">Service · {w.category}</div>
                <div className="font-display font-bold text-[#0F172A]">{w.name}</div>
                <div className="text-xs text-slate-600">{formatINR(w.ratePerDay)}/day · {w.teamSize} worker(s)</div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteWorker(w.id)}
                className="p-2 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
                aria-label="Delete service listing"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
