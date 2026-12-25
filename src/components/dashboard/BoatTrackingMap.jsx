import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Plus,
  Minus,
  Crosshair,
  Radio,
  Navigation,
  Clock,
  BatteryCharging,
  Signal,
  AlertTriangle,
  Tag,
  Compass,
  Gauge,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';
import { formatCoordinates, formatDateTime } from './ui/formatters';

function getMarkerPalette(boat) {
  const status = String(boat.riskStatus || boat.commStatus || '').toLowerCase();
  if (status.includes('sos') || status === 'alerting') {
    return {
      dot: '#E11D48',
      ring: 'rgba(225, 29, 72, 0.28)',
      border: '#FDA4AF',
      pulse: true,
    };
  }
  if (status === 'delayed' || status === 'watch' || status === 'elevated') {
    return {
      dot: '#D97706',
      ring: 'rgba(217, 119, 6, 0.22)',
      border: '#FCD34D',
      pulse: false,
    };
  }
  return {
    dot: '#0284C7',
    ring: 'rgba(6, 182, 212, 0.22)',
    border: '#67E8F9',
    pulse: false,
  };
}

function createBoatDivIcon(boat, isSelected, showLabels) {
  const palette = getMarkerPalette(boat);
  const ringScale = isSelected ? 'scale(1.25)' : 'scale(1)';
  const labelHtml = showLabels
    ? `<span style="margin-top:4px;padding:1px 6px;border-radius:6px;background:${
        isSelected ? '#06162E' : 'rgba(255,255,255,0.95)'
      };color:${
        isSelected ? '#FFFFFF' : '#0F172A'
      };font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:600;border:1px solid ${
        isSelected ? '#0284C7' : '#CBD5E1'
      };box-shadow:0 2px 6px rgba(15,23,42,0.16);white-space:nowrap;">${boat.id}</span>`
    : '';

  return L.divIcon({
    className: 'bluebeacon-leaflet-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:26px;height:26px;transform:${ringScale};transition:transform 150ms ease;">
          <span style="position:absolute;inset:0;border-radius:9999px;background:${palette.ring};border:1.5px solid ${palette.border};"></span>
          <span style="position:relative;width:11px;height:11px;border-radius:9999px;background:${palette.dot};border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.35);"></span>
        </div>
        ${labelHtml}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function BoatTrackingMap({
  boats = [],
  selectedBoatId,
  onSelectBoat,
  onTriggerSos,
  heightClass = 'min-h-[380px] sm:min-h-[440px]',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [showLabels, setShowLabels] = useState(true);

  const selectedBoat = useMemo(
    () => boats.find((b) => b.id === selectedBoatId) || boats[0] || null,
    [boats, selectedBoatId]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: [12.88, 74.35],
      zoom: 6,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      resizeObserver?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render markers whenever boats, selection, or label visibility changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (boats.length === 0) return;

    boats.forEach((boat) => {
      const isSelected = selectedBoat?.id === boat.id;
      const marker = L.marker([boat.lat, boat.lng], {
        icon: createBoatDivIcon(boat, isSelected, showLabels),
        zIndexOffset: isSelected ? 500 : 0,
      });

      marker.on('click', () => {
        onSelectBoat?.(boat.id);
      });

      marker.addTo(layer);
    });
  }, [boats, selectedBoat, showLabels, onSelectBoat]);

  // Center gently when selectedBoat changes via list click
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedBoat) return;
    map.panTo([selectedBoat.lat, selectedBoat.lng], { animate: true, duration: 0.45 });
  }, [selectedBoat?.id]);

  function handleFitFleet() {
    const map = mapInstanceRef.current;
    if (!map || boats.length === 0) return;
    if (boats.length === 1) {
      map.setView([boats[0].lat, boats[0].lng], 9, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(boats.map((b) => [b.lat, b.lng]));
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 10 });
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Interactive Map Container */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm shadow-sky-950/[0.04] lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-sky-50/40 px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Live Maritime Vessel Map
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              OpenStreetMap coastal overlay • Click any beacon marker for telemetry
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLabels((prev) => !prev)}
              aria-pressed={showLabels}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                showLabels
                  ? 'border-sky-200 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ID Labels</span>
            </button>

            <button
              type="button"
              onClick={handleFitFleet}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fit Fleet</span>
            </button>
          </div>
        </div>

        <div className={`relative isolate z-0 flex-1 w-full bg-slate-100 ${heightClass}`}>
          <div ref={mapContainerRef} className="absolute inset-0 z-0 h-full w-full" />

          {/* Custom Zoom Controls */}
          <div className="absolute top-3 right-3 z-[400] flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white/95 shadow-md backdrop-blur-xs">
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomIn()}
              aria-label="Zoom in map"
              className="flex h-8 w-8 items-center justify-center border-b border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomOut()}
              aria-label="Zoom out map"
              className="flex h-8 w-8 items-center justify-center text-slate-700 hover:bg-slate-50"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Map Legend */}
          <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/90 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
              Normal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
              Watch / Delayed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
              SOS Active
            </span>
          </div>
        </div>
      </div>

      {/* Side Panel: Recently Reporting Boats + Selected Boat Details */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        {/* Selected Boat Details */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm shadow-sky-950/[0.04]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-600 to-cyan-400"
          />
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pt-0.5 pb-3">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Selected Vessel
              </p>
              {selectedBoat ? (
                <>
                  <h4 className="mt-0.5 font-display text-base font-bold text-slate-900">
                    {selectedBoat.name}
                  </h4>
                  <p className="font-mono text-xs text-slate-500">
                    {selectedBoat.id} • {selectedBoat.registrationId}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-sm text-slate-500">No vessels available</p>
              )}
            </div>

            {selectedBoat && (
              <StatusBadge
                value={selectedBoat.dataOrigin === 'live' ? 'Live' : 'Demonstration'}
                size="xs"
              />
            )}
          </div>

          {selectedBoat && (
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Communication</span>
                <StatusBadge value={selectedBoat.commStatus} size="xs" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Navigation className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Last Position
                </span>
                <span className="font-mono font-medium text-slate-800">
                  {formatCoordinates(selectedBoat.lat, selectedBoat.lng)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Last Update
                </span>
                <span className="font-medium text-slate-800">
                  {formatDateTime(selectedBoat.lastReportedAt)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200/60 bg-emerald-50/50 px-2.5 py-2 text-slate-700">
                  <BatteryCharging className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>Battery: <strong>{selectedBoat.batteryPct}%</strong></span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-sky-200/60 bg-sky-50/50 px-2.5 py-2 text-slate-700">
                  <Gauge className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                  <span>Speed: <strong>{selectedBoat.speedKnots} kn</strong></span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-cyan-200/60 bg-cyan-50/45 px-2.5 py-2 text-slate-700">
                  <Compass className="h-4 w-4 shrink-0 text-cyan-700" aria-hidden="true" />
                  <span>Heading: <strong>{selectedBoat.headingDeg ?? 0}°</strong></span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50/70 px-2.5 py-2 text-slate-700">
                  <Signal className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span className="truncate" title={selectedBoat.signalStrength}>
                    <strong>{selectedBoat.signalStrength || 'Nominal'}</strong>
                  </span>
                </div>
              </div>

              {onTriggerSos && (
                <button
                  type="button"
                  onClick={() => onTriggerSos(selectedBoat)}
                  className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log SOS Alert for {selectedBoat.id}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Recently Reporting Boats List */}
        <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm shadow-sky-950/[0.04]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-sky-500"
          />
          <div className="mb-2.5 flex items-center justify-between pt-0.5">
            <h4 className="font-display text-xs font-bold tracking-wider text-slate-500 uppercase">
              Recently Reporting Boats
            </h4>
            <span className="text-xs font-medium text-slate-400">{boats.length} shown</span>
          </div>

          <div className="max-h-[210px] space-y-1.5 overflow-y-auto pr-1">
            {boats.map((boat) => {
              const active = selectedBoat?.id === boat.id;
              return (
                <button
                  key={boat.id}
                  type="button"
                  onClick={() => onSelectBoat?.(boat.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                    active
                      ? 'border-sky-500 bg-sky-50/70 ring-1 ring-sky-500/20'
                      : 'border-slate-100 bg-slate-50/40 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Radio
                        className={`h-3 w-3 shrink-0 ${
                          boat.commStatus === 'Alerting'
                            ? 'text-rose-600'
                            : boat.commStatus === 'Delayed'
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs font-semibold text-slate-900">
                        {boat.name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate pl-4.5 text-[11px] text-slate-500">
                      {boat.id} • {boat.region}
                    </p>
                  </div>
                  <StatusBadge value={boat.commStatus} size="xs" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
