import type { LiveLocation, LiveWeatherInfo } from '../types/agri';

export interface PlaceSearchResult {
  id: string;
  name: string;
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
  if (code === 56 || code === 57) return 'Freezing Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code === 66 || code === 67) return 'Heavy Rain';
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
 * Search any village, town, taluk, district, or city using Open-Meteo's free Geocoding API (no key needed).
 */
export async function searchPlaces(query: string): Promise<PlaceSearchResult[]> {
  const clean = query.trim();
  if (clean.length < 2) return [];

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=8&language=en&format=json`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.results)) return [];

    return data.results.map(
      (item: {
        id?: number;
        name: string;
        admin1?: string;
        country?: string;
        latitude: number;
        longitude: number;
      }) => {
        const parts = [item.name];
        if (item.admin1 && item.admin1 !== item.name) parts.push(item.admin1);
        else if (item.country) parts.push(item.country);
        return {
          id: `${item.id ?? `${item.latitude}-${item.longitude}`}`,
          name: item.name,
          admin1: item.admin1,
          country: item.country,
          displayName: parts.join(', '),
          latitude: Number(item.latitude),
          longitude: Number(item.longitude),
        };
      }
    );
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Reverse-geocode live GPS lat/lng to a friendly town/city + state name (free, no key).
 */
export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;
    const res = await fetch(url, { signal: controller.signal });
    if (res.ok) {
      const data = await res.json();
      const city = data.locality || data.city || data.principalSubdivision || '';
      const state = data.principalSubdivision || '';
      if (city && state && city !== state) return `${city}, ${state}`;
      if (city) return city;
      if (state) return state;
    }
  } catch {
    // Fall through to coordinate string
  } finally {
    window.clearTimeout(timer);
  }
  return `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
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
 * Request live device GPS location via browser geolocation API.
 */
export async function getDeviceLiveLocation(): Promise<LiveLocation> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Location access is not supported on this device. Please search your village or city below.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const name = await reverseGeocode(latitude, longitude);
        resolve({
          name,
          latitude,
          longitude,
          isLiveGps: true,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'Location permission was blocked. Please allow location in your browser or search any village/city below.'
            )
          );
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('GPS took too long. Please try again or search your city below.'));
        } else {
          reject(new Error('Could not read GPS location. Please search your village or city below.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}
