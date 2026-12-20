import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '../lib/supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Fix default Leaflet marker icons in Vite
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const recIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export interface MapPlace {
  id?: string;
  name: string;
  category?: string;
  best_time_to_visit?: string;
  reason?: string;
  lat: number;
  lng: number;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) {
      map.setView(points[0], 13);
    } else if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40] });
    }
  }, [points, map]);
  return null;
}

export default function RouteMap({
  destination,
  places,
  onAddPlace,
}: {
  destination: string;
  places: MapPlace[];
  onAddPlace: (place: MapPlace) => Promise<void> | void;
}) {
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [distanceKm, setDistanceKm] = useState<string | null>(null);
  const [durationMin, setDurationMin] = useState<number | null>(null);
  const [recommendations, setRecommendations] = useState<MapPlace[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const validPlaces = places.filter((p) => typeof p.lat === 'number' && !isNaN(p.lat) && typeof p.lng === 'number' && !isNaN(p.lng));
  const defaultCenter: [number, number] =
    validPlaces.length > 0 ? [validPlaces[0].lat, validPlaces[0].lng] : [15.4909, 73.8278]; // Goa default

  // Fetch road route from OSRM whenever places change
  useEffect(() => {
    if (validPlaces.length < 2) {
      setRouteCoords([]);
      setDistanceKm(null);
      setDurationMin(null);
      return;
    }

    const coordsParam = validPlaces.map((p) => `${p.lng},${p.lat}`).join(';');
    fetch(`https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`)
      .then((res) => res.json())
      .then((data) => {
        const route = data?.routes?.[0];
        if (route) {
          const line: [number, number][] = route.geometry.coordinates.map(
            ([lng, lat]: [number, number]) => [lat, lng]
          );
          setRouteCoords(line);
          setDistanceKm((route.distance / 1000).toFixed(1));
          setDurationMin(Math.round(route.duration / 60));
        }
      })
      .catch((err) => console.error('OSRM route error:', err));
  }, [JSON.stringify(validPlaces.map((p) => [p.lat, p.lng]))]);

  async function findAlongRoute() {
    setLoadingRecs(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${API_URL}/api/places/recommend-along-route`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ destination, stops: validPlaces }),
      });
      const data = await res.json();
      setRecommendations(data.recommendations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRecs(false);
    }
  }

  async function handleAdd(rec: MapPlace) {
    await onAddPlace(rec);
    setRecommendations((prev) => prev.filter((r) => r.name !== rec.name));
  }

  const allPoints: [number, number][] = [
    ...validPlaces.map((p) => [p.lat, p.lng] as [number, number]),
    ...recommendations.map((r) => [r.lat, r.lng] as [number, number]),
  ];

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Route Map</h3>
          {distanceKm && durationMin !== null && (
            <small style={{ color: '#2563eb', fontWeight: 600 }}>
              {distanceKm} km • ~{durationMin} min drive
            </small>
          )}
        </div>
        <button
          onClick={findAlongRoute}
          disabled={loadingRecs}
          style={{
            padding: '8px 14px',
            borderRadius: 8,
            background: '#f97316',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          {loadingRecs ? 'Finding stops...' : 'Find Stops Along Route'}
        </button>
      </div>

      <div style={{ height: 380, borderRadius: 10, overflow: 'hidden' }}>
        <MapContainer center={defaultCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds points={allPoints} />

          {/* Driving Route Line */}
          {routeCoords.length > 0 && <Polyline positions={routeCoords} color="#2563eb" weight={4} />}

          {/* Your Added Trip Stops (Blue pins) */}
          {validPlaces.map((p, idx) => (
            <Marker key={p.id || `stop-${idx}`} position={[p.lat, p.lng]} icon={defaultIcon}>
              <Popup>
                <strong>{idx + 1}. {p.name}</strong>
                {p.category && <div>{p.category}</div>}
              </Popup>
            </Marker>
          ))}

          {/* Recommended Along-Route Stops (Orange pins with + Add button) */}
          {recommendations.map((rec, idx) => (
            <Marker key={`rec-${idx}`} position={[rec.lat, rec.lng]} icon={recIcon}>
              <Popup>
                <strong>{rec.name}</strong>
                <div style={{ fontSize: 12, color: '#4b5563', margin: '4px 0' }}>{rec.reason}</div>
                <button
                  onClick={() => handleAdd(rec)}
                  style={{
                    marginTop: 4,
                    padding: '4px 10px',
                    background: '#16a34a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                >
                  + Add to Trip
                </button>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Recommended Stops Cards (One-click Add) */}
      {recommendations.length > 0 && (
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h4 style={{ margin: '0 0 4px', color: '#374151' }}>Recommended Along Your Route</h4>
          {recommendations.map((rec, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                border: '1px solid #fed7aa',
                background: '#fff7ed',
                borderRadius: 8,
              }}
            >
              <div>
                <strong>{rec.name}</strong>{' '}
                <span style={{ fontSize: 12, color: '#6b7280' }}>• {rec.category}</span>
                <div style={{ fontSize: 13, color: '#4b5563' }}>{rec.reason}</div>
              </div>
              <button
                onClick={() => handleAdd(rec)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  background: '#16a34a',
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                + Add
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}