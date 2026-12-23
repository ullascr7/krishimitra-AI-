import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Loader2,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import type { Language, LiveLocation } from '../types/agri';
import { REGIONS } from '../data/agriData';
import {
  getDeviceLiveLocation,
  searchPlaces,
  type PlaceSearchResult,
} from '../services/weatherApi';

interface LocationPickerModalProps {
  open: boolean;
  currentName: string;
  language: Language;
  onClose: () => void;
  onSelectLocation: (loc: LiveLocation) => void;
}

export function LocationPickerModal({
  open,
  currentName,
  language,
  onClose,
  onSelectLocation,
}: LocationPickerModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const clean = query.trim();
    if (clean.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      const found = await searchPlaces(clean);
      if (!cancelled) {
        setResults(found);
        setSearching(false);
      }
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const handleUseGps = async () => {
    setLocating(true);
    setError(null);
    try {
      const loc = await getDeviceLiveLocation();
      onSelectLocation(loc);
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not detect live GPS location. Please search your village or city below.';
      setError(msg);
    } finally {
      setLocating(false);
    }
  };

  const title =
    language === 'kn'
      ? 'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ'
      : language === 'hi'
      ? 'अपना स्थान चुनें'
      : 'Choose Your Farm Location';
  const gpsBtn =
    language === 'kn'
      ? 'ನನ್ನ ಲೈವ್ GPS ಸ್ಥಳ ಬಳಸಿ'
      : language === 'hi'
      ? 'मेरी लाइव GPS लोकेशन इस्तेमाल करें'
      : 'Use My Live GPS Location';
  const searchPh =
    language === 'kn'
      ? 'ಯಾವುದೇ ಗ್ರಾಮ, ಪಟ್ಟಣ ಅಥವಾ ಜಿಲ್ಲೆ ಹುಡುಕಿ...'
      : language === 'hi'
      ? 'कोई भी गाँव, शहर या जिला खोजें...'
      : 'Search any village, town, taluk or district...';

  return (
    <div className="fixed inset-0 z-50 bg-[#0F2A1D]/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <MapPin className="w-5 h-5 shrink-0" />
            <h3 className="font-display text-base font-bold truncate">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location picker"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Live GPS Button */}
          <button
            type="button"
            disabled={locating}
            onClick={() => void handleUseGps()}
            className="w-full py-3 px-4 rounded-xl bg-[#EBF7EC] hover:bg-[#daf1dd] border border-[#0D6B2E]/25 text-[#0D6B2E] font-bold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-65"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4" />
            )}
            <span>{locating ? 'Detecting live location...' : gpsBtn}</span>
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Any-Place Search */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPh}
                autoFocus
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F5F8F5] border border-emerald-900/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6B2E]/30"
              />
              {searching && (
                <Loader2 className="w-4 h-4 animate-spin text-[#0D6B2E] absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {query.trim().length >= 2 && (
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-white">
                {!searching && results.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-500">
                    No places found for &ldquo;{query.trim()}&rdquo;. Try a nearby town or district name.
                  </div>
                ) : (
                  results.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => {
                        onSelectLocation({
                          name: place.displayName,
                          latitude: place.latitude,
                          longitude: place.longitude,
                          isLiveGps: false,
                        });
                        setQuery('');
                        onClose();
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF7EC]/70 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] truncate">
                          {place.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {[place.admin1, place.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                      <MapPin className="w-4 h-4 text-[#0D6B2E] shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Popular Farming Regions */}
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
              {language === 'kn' ? 'ಪ್ರಮುಖ ಕೃಷಿ ಜಿಲ್ಲೆಗಳು' : language === 'hi' ? 'प्रमुख खेती जिले' : 'Popular Farming Regions'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {REGIONS.map((reg) => {
                const active = currentName === reg.name;
                return (
                  <button
                    key={reg.name}
                    type="button"
                    onClick={() => {
                      onSelectLocation({
                        name: reg.name,
                        latitude: reg.latitude,
                        longitude: reg.longitude,
                        isLiveGps: false,
                      });
                      onClose();
                    }}
                    className={`px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors flex items-center gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#0D6B2E] text-white border-[#0D6B2E]'
                        : 'bg-[#F5F8F5] text-slate-800 border-slate-200/80 hover:bg-[#EBF7EC] hover:border-emerald-300'
                    }`}
                  >
                    <MapPin className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-emerald-200' : 'text-[#0D6B2E]'}`} />
                    <span className="truncate">{reg.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 text-center">
            Weather, humidity, wind, and rain chance update automatically from live weather data for your selected place.
          </p>
        </div>
      </div>
    </div>
  );
}
