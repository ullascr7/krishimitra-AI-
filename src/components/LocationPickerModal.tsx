import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import type { Language, LiveLocation } from '../types/agri';
import {
  formatVillageDistrictState,
  getDistrictsForState,
  INDIA_STATES_DISTRICTS,
} from '../data/indiaLocations';
import {
  getDeviceLiveLocation,
  reverseGeocodeDetails,
  searchPlaces,
  type PlaceSearchResult,
} from '../services/weatherApi';
import { LiveFarmMap } from './LiveFarmMap';

interface LocationPickerModalProps {
  open: boolean;
  currentLocation: LiveLocation;
  language: Language;
  onClose: () => void;
  onSelectLocation: (loc: LiveLocation) => void;
}

export function LocationPickerModal({
  open,
  currentLocation,
  language,
  onClose,
  onSelectLocation,
}: LocationPickerModalProps) {
  const [selectedState, setSelectedState] = useState('Karnataka');
  const [selectedDistrict, setSelectedDistrict] = useState('Mandya');
  const [villageQuery, setVillageQuery] = useState('');
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [pinning, setPinning] = useState(false);
  const [previewLoc, setPreviewLoc] = useState<LiveLocation>(currentLocation);
  const [error, setError] = useState<string | null>(null);

  const districts = useMemo(() => getDistrictsForState(selectedState), [selectedState]);

  useEffect(() => {
    if (!open) return;
    setPreviewLoc(currentLocation);
    setError(null);

    if (currentLocation.state) {
      const matchedState = INDIA_STATES_DISTRICTS.find(
        (s) => s.state.toLowerCase() === currentLocation.state?.toLowerCase()
      );
      if (matchedState) {
        setSelectedState(matchedState.state);
        if (currentLocation.district) {
          setSelectedDistrict(currentLocation.district);
        }
      }
    }
    setVillageQuery(currentLocation.village ?? '');
  }, [
    open,
    currentLocation.name,
    currentLocation.village,
    currentLocation.district,
    currentLocation.state,
    currentLocation.latitude,
    currentLocation.longitude,
    currentLocation.isLiveGps,
  ]);

  useEffect(() => {
    if (!open) return;
    const clean = villageQuery.trim();
    if (clean.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      const found = await searchPlaces(clean, {
        district: selectedDistrict,
        state: selectedState,
      });
      if (!cancelled) {
        setResults(found);
        setSearching(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [villageQuery, selectedDistrict, selectedState, open]);

  if (!open) return null;

  const pinDistrictOnMap = async (stateName: string, districtName: string) => {
    if (!districtName) return;
    setPinning(true);
    setError(null);
    try {
      const found = await searchPlaces('', { district: districtName, state: stateName });
      const top = found[0];
      if (top) {
        setPreviewLoc({
          name: formatVillageDistrictState(undefined, districtName, stateName) || top.displayName,
          district: districtName,
          state: stateName,
          latitude: top.latitude,
          longitude: top.longitude,
          isLiveGps: false,
        });
      }
    } finally {
      setPinning(false);
    }
  };

  const handleStateChange = (nextState: string) => {
    setSelectedState(nextState);
    const nextDistricts = getDistrictsForState(nextState);
    const firstDistrict = nextDistricts[0] ?? '';
    setSelectedDistrict(firstDistrict);
    setVillageQuery('');
    setResults([]);
    if (firstDistrict) {
      void pinDistrictOnMap(nextState, firstDistrict);
    }
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setSelectedDistrict(nextDistrict);
    setVillageQuery('');
    setResults([]);
    void pinDistrictOnMap(selectedState, nextDistrict);
  };

  const handleFindVillage = async () => {
    const clean = villageQuery.trim();
    setPinning(true);
    setError(null);
    try {
      const found = await searchPlaces(clean, {
        district: selectedDistrict,
        state: selectedState,
      });
      setResults(found);
      if (found[0]) {
        const top = found[0];
        const chosenVillage = top.village || clean || undefined;
        const chosenDistrict = top.district || selectedDistrict || undefined;
        const chosenState = top.state || selectedState || undefined;
        setPreviewLoc({
          name:
            formatVillageDistrictState(chosenVillage, chosenDistrict, chosenState) ||
            top.displayName,
          village: chosenVillage,
          district: chosenDistrict,
          state: chosenState,
          latitude: top.latitude,
          longitude: top.longitude,
          isLiveGps: false,
        });
      } else {
        setError(
          `Could not locate "${clean}" in ${selectedDistrict}, ${selectedState}. Try another spelling or tap directly on the map.`
        );
      }
    } finally {
      setPinning(false);
    }
  };

  const handleUseGps = async () => {
    setLocating(true);
    setError(null);
    try {
      const loc = await getDeviceLiveLocation();
      setPreviewLoc(loc);
      if (loc.state) {
        const matched = INDIA_STATES_DISTRICTS.find(
          (s) => s.state.toLowerCase() === loc.state?.toLowerCase()
        );
        if (matched) setSelectedState(matched.state);
      }
      if (loc.district) setSelectedDistrict(loc.district);
      if (loc.village) setVillageQuery(loc.village);
      onSelectLocation(loc);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not detect live GPS location. Please pick your State, District, and Village below.';
      setError(msg);
    } finally {
      setLocating(false);
    }
  };

  const handleMapTap = async (lat: number, lng: number) => {
    setPinning(true);
    setError(null);
    setPreviewLoc({
      name: `${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E`,
      latitude: lat,
      longitude: lng,
      isLiveGps: true,
    });
    try {
      const details = await reverseGeocodeDetails(lat, lng);
      setPreviewLoc({
        name: details.name,
        village: details.village,
        district: details.district,
        state: details.state,
        latitude: lat,
        longitude: lng,
        isLiveGps: true,
      });
      if (details.state) {
        const matched = INDIA_STATES_DISTRICTS.find(
          (s) => s.state.toLowerCase() === details.state?.toLowerCase()
        );
        if (matched) setSelectedState(matched.state);
      }
      if (details.district) setSelectedDistrict(details.district);
      if (details.village) setVillageQuery(details.village);
    } finally {
      setPinning(false);
    }
  };

  const handleConfirm = () => {
    onSelectLocation(previewLoc);
    onClose();
  };

  const title =
    language === 'kn'
      ? 'ಗ್ರಾಮ, ಜಿಲ್ಲೆ ಮತ್ತು ರಾಜ್ಯ ಆಯ್ಕೆ ಮಾಡಿ'
      : language === 'hi'
      ? 'गाँव, जिला और राज्य चुनें'
      : 'Select Village, District & State';
  const gpsBtn =
    language === 'kn'
      ? 'ನನ್ನ ಲೈವ್ GPS ಸ್ಥಳ ಬಳಸಿ'
      : language === 'hi'
      ? 'मेरी लाइव GPS लोकेशन इस्तेमाल करें'
      : 'Use My Live GPS Location';

  return (
    <div className="fixed inset-0 z-50 bg-[#0F2A1D]/55 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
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
          {/* Live Interactive Map Preview */}
          <div className="space-y-2">
            <LiveFarmMap
              location={previewLoc}
              heightClass="h-[210px] sm:h-[235px]"
              interactivePin={true}
              onMapClick={(lat, lng) => void handleMapTap(lat, lng)}
            />
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] px-0.5">
              {pinning && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D6B2E] shrink-0" />}
              {previewLoc.village && (
                <span className="px-2 py-0.5 rounded-full bg-[#EBF7EC] text-[#0D6B2E] font-bold">
                  Village: {previewLoc.village}
                </span>
              )}
              {previewLoc.district && (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                  District: {previewLoc.district}
                </span>
              )}
              {previewLoc.state && (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                  State: {previewLoc.state}
                </span>
              )}
              {!previewLoc.village && !previewLoc.district && !previewLoc.state && (
                <span className="text-slate-600 font-medium truncate">{previewLoc.name}</span>
              )}
            </div>
          </div>

          {/* Live GPS Button */}
          <button
            type="button"
            disabled={locating}
            onClick={() => void handleUseGps()}
            className="w-full py-2.5 px-4 rounded-xl bg-[#EBF7EC] hover:bg-[#daf1dd] border border-[#0D6B2E]/25 text-[#0D6B2E] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4" />
            )}
            <span>{locating ? 'Detecting live village & GPS...' : gpsBtn}</span>
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{error}</span>
            </div>
          )}

          {/* State & District Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>{language === 'kn' ? 'ರಾಜ್ಯ (State)' : language === 'hi' ? 'राज्य (State)' : 'State'}</span>
              <select
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-semibold bg-[#F5F8F5] border border-emerald-900/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6B2E]/30"
              >
                {INDIA_STATES_DISTRICTS.map((item) => (
                  <option key={item.state} value={item.state}>
                    {item.state}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>{language === 'kn' ? 'ಜಿಲ್ಲೆ (District)' : language === 'hi' ? 'जिला (District)' : 'District'}</span>
              <select
                value={districts.includes(selectedDistrict) ? selectedDistrict : ''}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-semibold bg-[#F5F8F5] border border-emerald-900/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6B2E]/30"
              >
                {!districts.includes(selectedDistrict) && (
                  <option value="">{selectedDistrict || 'Choose district...'}</option>
                )}
                {districts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Village / Town Input + Pin Button */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              {language === 'kn'
                ? 'ಗ್ರಾಮ / ಪಟ್ಟಣ (Village / Town)'
                : language === 'hi'
                ? 'गाँव / कस्बा (Village / Town)'
                : 'Village / Town'}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={villageQuery}
                  onChange={(e) => setVillageQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleFindVillage();
                    }
                  }}
                  placeholder={`Type village in ${selectedDistrict || selectedState}...`}
                  className="w-full pl-10 pr-8 py-2.5 text-sm bg-[#F5F8F5] border border-emerald-900/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6B2E]/30"
                />
                {searching && (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0D6B2E] absolute right-2.5 top-1/2 -translate-y-1/2" />
                )}
              </div>
              <button
                type="button"
                disabled={pinning || !villageQuery.trim()}
                onClick={() => void handleFindVillage()}
                className="px-3.5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-xs font-bold shrink-0 cursor-pointer disabled:bg-slate-300"
              >
                Find
              </button>
            </div>

            {villageQuery.trim().length >= 2 && (
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden bg-white max-h-48 overflow-y-auto">
                {!searching && results.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-500">
                    No village found for &ldquo;{villageQuery.trim()}&rdquo;. Tap <strong>Find</strong>, check spelling, or tap your village right on the map above.
                  </div>
                ) : (
                  results.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => {
                        const chosen: LiveLocation = {
                          name: place.displayName,
                          village: place.village,
                          district: place.district || selectedDistrict,
                          state: place.state || selectedState,
                          latitude: place.latitude,
                          longitude: place.longitude,
                          isLiveGps: false,
                        };
                        setPreviewLoc(chosen);
                        setVillageQuery(place.village ?? place.name);
                        if (place.state) {
                          const matched = INDIA_STATES_DISTRICTS.find(
                            (s) => s.state.toLowerCase() === place.state?.toLowerCase()
                          );
                          if (matched) setSelectedState(matched.state);
                        }
                        if (place.district) setSelectedDistrict(place.district);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#EBF7EC]/70 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] truncate">
                          {place.village || place.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {[place.district, place.state].filter(Boolean).join(', ')}
                        </div>
                      </div>
                      <MapPin className="w-4 h-4 text-[#0D6B2E] shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Confirm Footer */}
        <div className="px-5 py-3.5 bg-[#F5F8F5] border-t border-emerald-900/10 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Confirm Location</span>
          </button>
        </div>
      </div>
    </div>
  );
}
