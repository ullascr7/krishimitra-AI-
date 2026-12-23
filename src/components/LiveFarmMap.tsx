import { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Crosshair, Layers, MapPin } from 'lucide-react';
import type { LiveLocation, LiveWeatherInfo } from '../types/agri';

interface LiveFarmMapProps {
  location: LiveLocation;
  weather?: LiveWeatherInfo | null;
  heightClass?: string;
  interactivePin?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
  compactHeader?: boolean;
}

function MapCameraSync({
  lat,
  lng,
  zoom,
}: {
  lat: number;
  lng: number;
  zoom: number;
}) {
  const map = useMap();
  const lastCoordKey = useRef<string>('');
  const coordKey = `${lat.toFixed(5)},${lng.toFixed(5)},${zoom}`;

  useEffect(() => {
    if (!map) return;
    if (lastCoordKey.current === coordKey) return;
    lastCoordKey.current = coordKey;
    map.panTo({ lat, lng });
    if ((map.getZoom() ?? 0) < zoom - 2 || (map.getZoom() ?? 0) > zoom + 4) {
      map.setZoom(zoom);
    }
  }, [map, lat, lng, zoom, coordKey]);

  return null;
}

function FarmLocationMarker({
  location,
  weather,
}: {
  location: LiveLocation;
  weather?: LiveWeatherInfo | null;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: location.latitude, lng: location.longitude }}
        title={location.name}
        onClick={() => setInfoOpen((v) => !v)}
      >
        <Pin
          background="#0D6B2E"
          borderColor="#0A4D22"
          glyphColor="#FFFFFF"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={220}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="text-[#0F172A] space-y-1 p-0.5">
            <div className="font-bold text-xs leading-snug">{location.name}</div>
            {location.isLiveGps && (
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0D6B2E]">
                <Crosshair className="w-3 h-3" />
                Live GPS Pin
              </div>
            )}
            <div className="text-[11px] text-slate-600 tabular-nums">
              {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E
            </div>
            {weather && (
              <div className="text-[11px] font-semibold text-[#0D6B2E] pt-0.5 border-t border-slate-100">
                {Math.round(weather.temperature)}°C · {weather.conditionLabel} · Rain {weather.rainChancePct}%
              </div>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function LiveFarmMap({
  location,
  weather,
  heightClass = 'h-[230px] sm:h-[260px]',
  interactivePin = false,
  onMapClick,
  compactHeader = false,
}: LiveFarmMapProps) {
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('hybrid');
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

  if (!apiKey) {
    return (
      <div
        className={`${heightClass} w-full rounded-2xl bg-[#EBF7EC] border border-[#CDE7D0] flex flex-col items-center justify-center p-4 text-center gap-1.5`}
      >
        <MapPin className="w-6 h-6 text-[#0D6B2E]" />
        <p className="text-xs font-bold text-[#0F172A]">{location.name}</p>
        <p className="text-[11px] text-slate-600 tabular-nums">
          {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E
        </p>
        <p className="text-[11px] text-slate-500">
          Google Maps key is not configured yet.
        </p>
      </div>
    );
  }

  const targetZoom = location.isLiveGps ? 14 : 12;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-emerald-900/15 bg-emerald-50">
      <div className={`${heightClass} w-full`}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={{ lat: location.latitude, lng: location.longitude }}
          defaultZoom={targetZoom}
          mapTypeId={mapTypeId}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          zoomControl={true}
          onClick={(ev) => {
            if (!interactivePin || !onMapClick) return;
            const latLng = ev.detail.latLng;
            if (latLng) {
              onMapClick(latLng.lat, latLng.lng);
            }
          }}
        >
          <MapCameraSync
            lat={location.latitude}
            lng={location.longitude}
            zoom={targetZoom}
          />
          <FarmLocationMarker location={location} weather={weather} />
        </GoogleMap>
      </div>

      {/* Top overlay label */}
      {!compactHeader && (
        <div className="pointer-events-none absolute top-2.5 left-2.5 max-w-[68%] rounded-full bg-white/95 backdrop-blur-xs shadow-sm border border-emerald-900/10 px-3 py-1 flex items-center gap-1.5">
          {location.isLiveGps ? (
            <Crosshair className="w-3.5 h-3.5 text-[#0D6B2E] shrink-0" />
          ) : (
            <MapPin className="w-3.5 h-3.5 text-[#0D6B2E] shrink-0" />
          )}
          <span className="text-[11px] font-bold text-[#0F172A] truncate">
            {location.name}
          </span>
        </div>
      )}

      {/* Map / Satellite switch */}
      <button
        type="button"
        onClick={() => setMapTypeId((m) => (m === 'hybrid' ? 'roadmap' : 'hybrid'))}
        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 hover:bg-white shadow-sm border border-emerald-900/10 px-2.5 py-1 text-[11px] font-bold text-[#0D6B2E] cursor-pointer"
      >
        <Layers className="w-3.5 h-3.5" />
        <span>{mapTypeId === 'hybrid' ? 'Map View' : 'Satellite'}</span>
      </button>

      {interactivePin && (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-[#0F2A1D]/80 text-white px-2.5 py-1 text-[10px] font-semibold">
          Tap anywhere on the map to pin your farm
        </div>
      )}
    </div>
  );
}
