import type { LiveLocation, LiveWeatherInfo } from '../types/agri';
import { formatVillageDistrictState } from '../data/indiaLocations';

export interface PlaceSearchResult {
  id: string;
  name: string;
  village?: string;
  district?: string;
  state?: string;
  admin1?: string;
  country?: string;
  displayName: string;
  latitude: number;
  longitude: number;
}

export function describeWeatherCode(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Cloudy';
  if (code === 45 || code === 48) return 'Fog / Mist';
  if (code >= 51 && code <= 55) return 'Light Drizzle';
  if (code >= 56 && code <= 57) return 'Freezing Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code >= 66 && code <= 67) return 'Heavy Rain';
  if (code >= 71 && code <= 77) return 'Snow / Hail';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Heavy Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Partly Cloudy';
}

export function isRainyWeatherCode(code: number): boolean {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 99);
}

/**
 * Clean up district/state suffixes like "Mysuru District" -> "Mysuru".
 */
function cleanPlacePart(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\s+district$/i, '')
    .replace(/\s+taluk$/i, '')
    .replace(/\s+tehsil$/i, '')
    .trim();
}

/**
 * Search any Indian village, town, taluk, district, or state.
 * Uses OpenStreetMap Nominatim (great for small Indian villages with full village/district/state)
 * and falls back to Open-Meteo Geocoding if needed.
 */
export async function searchPlaces(
  query: string,
  options?: { district?: string; state?: string }
): Promise<PlaceSearchResult[]> {
  const clean = query.trim();
  const contextDistrict = options?.district?.trim() ?? '';
  const contextState = options?.state?.trim() ?? '';
  const composedQuery = [clean, contextDistrict, contextState].filter(Boolean).join(', ');

  if (composedQuery.length < 2) return [];

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);

  const results: PlaceSearchResult[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (item: PlaceSearchResult) => {
    const k = `${item.displayName.toLowerCase()}|${item.latitude.toFixed(2)}|${item.longitude.toFixed(2)}`;
    if (seenKeys.has(k)) return;
    seenKeys.add(k);
    results.push(item);
  };

  // 1. OpenStreetMap Nominatim — strongest coverage for Indian villages + district + state
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=8&q=${encodeURIComponent(composedQuery)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        for (const item of data) {
          const addr = item?.address ?? {};
          const village = cleanPlacePart(
            addr.village ||
              addr.hamlet ||
              addr.town ||
              addr.suburb ||
              addr.city ||
              addr.municipality ||
              addr.county ||
              item?.name
          );
          const district = cleanPlacePart(
            addr.state_district || addr.district || addr.county || contextDistrict
          );
          const state = cleanPlacePart(addr.state || contextState);
          const displayName =
            formatVillageDistrictState(village, district, state) ||
            String(item?.display_name ?? '').split(',').slice(0, 3).join(', ');

          const lat = Number(item?.lat);
          const lon = Number(item?.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lon) || !displayName) continue;

          pushUnique({
            id: `osm-${item?.place_id ?? `${lat}-${lon}`}`,
            name: village || district || state,
            village: village || undefined,
            district: district || undefined,
            state: state || undefined,
            admin1: state || undefined,
            country: 'India',
            displayName,
            latitude: lat,
            longitude: lon,
          });
        }
      }
    }
  } catch {
    // Fall through to Open-Meteo geocoding
  }

  // 2. Supplement or fallback with Open-Meteo Geocoding
  if (results.length < 4 && clean.length >= 2) {
    try {
      const omUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=8&language=en&format=json`;
      const res = await fetch(omUrl, { signal: controller.signal });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.results)) {
          for (const item of data.results) {
            const village = cleanPlacePart(item.name);
            const district = cleanPlacePart(item.admin2 || contextDistrict);
            const state = cleanPlacePart(item.admin1 || contextState);
            const displayName =
              formatVillageDistrictState(village, district, state) ||
              [item.name, item.country].filter(Boolean).join(', ');

            pushUnique({
              id: `om-${item.id ?? `${item.latitude}-${item.longitude}`}`,
              name: village || String(item.name ?? ''),
              village: village || undefined,
              district: district || undefined,
              state: state || undefined,
              admin1: state || undefined,
              country: item.country,
              displayName,
              latitude: Number(item.latitude),
              longitude: Number(item.longitude),
            });
          }
        }
      }
    } catch {
      // ignore
    }
  }

  window.clearTimeout(timer);
  return results.slice(0, 8);
}

/**
 * Reverse-geocode coordinates into structured Village, District, and State.
 */
export async function reverseGeocodeDetails(
  lat: number,
  lon: number
): Promise<{ name: string; village?: string; district?: string; state?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6500);

  // 1. Try OpenStreetMap Nominatim for exact Indian village/district/state
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&zoom=14&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address ?? {};
      const village = cleanPlacePart(
        addr.village ||
          addr.hamlet ||
          addr.town ||
          addr.suburb ||
          addr.city ||
          addr.municipality
      );
      const district = cleanPlacePart(addr.state_district || addr.district || addr.county);
      const state = cleanPlacePart(addr.state);
      const formatted = formatVillageDistrictState(village, district, state);
      if (formatted) {
        window.clearTimeout(timer);
        return {
          name: formatted,
          village: village || undefined,
          district: district || undefined,
          state: state || undefined,
        };
      }
    }
  } catch {
    // Fall through to BigDataCloud
  }

  // 2. Fallback to BigDataCloud reverse geocoder
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;
    const res = await fetch(url, { signal: controller.signal });
    if (res.ok) {
      const data = await res.json();
      const village = cleanPlacePart(data.locality || data.city);
      const adminList = Array.isArray(data?.localityInfo?.administrative)
        ? data.localityInfo.administrative
        : [];
      const distEntry = adminList.find(
        (entry: { description?: string; name?: string }) =>
          /district/i.test(String(entry?.description ?? '')) ||
          /district/i.test(String(entry?.name ?? ''))
      );
      const district = cleanPlacePart(distEntry?.name || data.city);
      const state = cleanPlacePart(data.principalSubdivision);
      const formatted = formatVillageDistrictState(village, district, state);
      if (formatted) {
        window.clearTimeout(timer);
        return {
          name: formatted,
          village: village || undefined,
          district: district || undefined,
          state: state || undefined,
        };
      }
    }
  } catch {
    // Fall through to coordinate string
  } finally {
    window.clearTimeout(timer);
  }

  return { name: `${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E` };
}

export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  const details = await reverseGeocodeDetails(lat, lon);
  return details.name;
}

/**
 * Fetch real live weather from Open-Meteo (free, no API key required).
 */
export async function fetchLiveWeather(location: LiveLocation): Promise<LiveWeatherInfo | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);
  try {
    const params = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current:
        'temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m,weather_code',
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum',
      forecast_days: '1',
      timezone: 'auto',
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data?.current;
    const daily = data?.daily;
    if (!cur) return null;

    const code = Number(cur.weather_code ?? 0);
    const rainChance = Array.isArray(daily?.precipitation_probability_max)
      ? Math.round(Number(daily.precipitation_probability_max[0] ?? 0))
      : 0;
    const tempMax = Array.isArray(daily?.temperature_2m_max)
      ? Math.round(Number(daily.temperature_2m_max[0] ?? cur.temperature_2m ?? 0))
      : Math.round(Number(cur.temperature_2m ?? 0));
    const tempMin = Array.isArray(daily?.temperature_2m_min)
      ? Math.round(Number(daily.temperature_2m_min[0] ?? cur.temperature_2m ?? 0))
      : Math.round(Number(cur.temperature_2m ?? 0));

    return {
      locationName: location.name,
      temperature: Math.round(Number(cur.temperature_2m ?? 0) * 10) / 10,
      tempMax,
      tempMin,
      humidity: Math.round(Number(cur.relative_humidity_2m ?? 60)),
      rainChancePct: Math.max(0, Math.min(100, rainChance)),
      rainNowMm: Number(cur.rain ?? cur.precipitation ?? 0),
      windKmh: Math.round(Number(cur.wind_speed_10m ?? 0)),
      weatherCode: code,
      conditionLabel: describeWeatherCode(code),
      isLive: true,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Request live device GPS location via browser geolocation API with Village, District, State.
 */
export async function getDeviceLiveLocation(): Promise<LiveLocation> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Location access is not supported on this device. Please select your State, District, and Village below.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const details = await reverseGeocodeDetails(latitude, longitude);
        resolve({
          name: details.name,
          village: details.village,
          district: details.district,
          state: details.state,
          latitude,
          longitude,
          isLiveGps: true,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'Location permission was blocked. Please allow location in your browser or select State, District, and Village below.'
            )
          );
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('GPS took too long. Please try again or pick your village below.'));
        } else {
          reject(new Error('Could not read GPS location. Please select your State, District, and Village below.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}
