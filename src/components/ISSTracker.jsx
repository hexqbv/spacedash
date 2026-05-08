import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaSatellite } from 'react-icons/fa';
import { formatTimestamp } from '../utils/helpers';
import Skeleton from './Skeleton';
import ErrorCard from './ErrorCard';

// Custom ISS icon for the map marker
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 30],
  iconAnchor: [25, 15],
  popupAnchor: [0, -15],
});

/** Haversine formula – distance between two lat/lon points in km */
function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Helper to smoothly recenter the map when the ISS moves */
function MapUpdater({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView([position.latitude, position.longitude], map.getZoom(), { animate: true });
    }
  }, [position, map]);
  return null;
}

export default function ISSTracker({ 
  issData, 
  astronauts, 
  onRefresh, 
  loading, 
  error, 
  theme,
  onSpeedUpdate,
  locationName,
  onLocationUpdate 
}) {
  const [positions, setPositions] = useState([]); // last 15 positions
  const [speed, setSpeed] = useState(null);

  // Update positions history and calculate speed when issData changes
  useEffect(() => {
    if (issData && !issData.error) {
      // 1. Update location name to fallback (Nominatim removed)
      if (onLocationUpdate) {
        onLocationUpdate("Over Earth / Ocean region");
      }

      let currentSpeed = null;

      setPositions((prev) => {
        // Avoid duplicate entries
        if (prev.length > 0 && prev[prev.length - 1].timestamp === issData.timestamp) return prev;
        
        const updated = [...prev, issData];
        const trimmed = updated.length > 15 ? updated.slice(-15) : updated;

        // Speed calculation logic
        if (prev.length > 0) {
          const last = prev[prev.length - 1];
          const dist = haversine(last.latitude, last.longitude, issData.latitude, issData.longitude);
          const timeDiff = issData.timestamp - last.timestamp; // seconds
          if (timeDiff > 0) {
            const spd = (dist * 3600) / timeDiff;
            currentSpeed = parseFloat(spd.toFixed(2));
          }
        }
        return trimmed;
      });

      // 2. Update speed state and parent state AFTER positions update, in a safe way
      // We use a small timeout or just rely on the fact that this is inside useEffect
      // Actually, since currentSpeed is a local variable calculated during this effect's cycle,
      // it is safe to call other state setters here. The warning usually happens when
      // calling a setter INSIDE another component's render or inside a state updater function.
      
      if (currentSpeed !== null) {
        setSpeed(currentSpeed);
        if (onSpeedUpdate) {
          onSpeedUpdate((prevHistory) => {
            const newEntry = { timestamp: issData.timestamp * 1000, speed: currentSpeed };
            const newHistory = [...prevHistory, newEntry];
            return newHistory.length > 30 ? newHistory.slice(-30) : newHistory;
          });
        }
      }
    }
  }, [issData, onLocationUpdate, onSpeedUpdate]);

  const polylinePoints = positions.map((p) => [p.latitude, p.longitude]);

  if (error) {
    return <ErrorCard error={error} onRetry={onRefresh} />;
  }

  return (
    <div className="card" id="iss">
      <div className="card-header">
        <h3>
          <FaSatellite style={{ color: 'var(--accent)' }} /> ISS Live Tracker
        </h3>
        <button className="refresh-btn" onClick={onRefresh} disabled={loading}>
          <span className={loading ? 'spinning' : ''}>🔄</span> Refresh
        </button>
      </div>

      <div className="card-body">
        {loading && !issData ? (
          <div style={{ height: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton height="300px" />
            <Skeleton height="80px" />
          </div>
        ) : issData ? (
          <>
            <MapContainer
              center={[issData.latitude, issData.longitude]}
              zoom={3}
              className="map-container"
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url={theme === 'dark' 
                  ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                }
              />
              <Marker position={[issData.latitude, issData.longitude]} icon={issIcon}>
                <Popup>
                  <strong>ISS 🛰️</strong><br />
                  Lat: {issData.latitude.toFixed(4)}°<br />
                  Lng: {issData.longitude.toFixed(4)}°<br />
                  <span>Location: {locationName || "Over Earth / Ocean region"}</span>
                </Popup>
              </Marker>
              {polylinePoints.length > 1 && (
                <Polyline positions={polylinePoints} color="var(--accent)" weight={2} />
              )}
              <MapUpdater position={issData} />
            </MapContainer>

            <div className="iss-info-row">
              <div className="iss-info-item">
                <div className="lbl">Latitude</div>
                <div className="val">{issData.latitude.toFixed(4)}°</div>
              </div>
              <div className="iss-info-item">
                <div className="lbl">Longitude</div>
                <div className="val">{issData.longitude.toFixed(4)}°</div>
              </div>
              <div className="iss-info-item">
                <div className="lbl">Speed</div>
                <div className="val">{speed ? `${speed} km/h` : 'Calculating...'}</div>
              </div>
              <div className="iss-info-item">
                <div className="lbl">Location</div>
                <div className="val">{locationName || 'Location lookup unavailable'}</div>
              </div>
              <div className="iss-info-item">
                <div className="lbl">Positions Tracked</div>
                <div className="val">{positions.length}</div>
              </div>
              <div className="iss-info-item">
                <div className="lbl">Last Updated</div>
                <div className="val">{formatTimestamp(issData.timestamp)}</div>
              </div>
              <div className="iss-info-item">
                <div className="lbl">People in Space</div>
                <div className="val">{astronauts ? astronauts.count : '—'}</div>
              </div>
            </div>

            {astronauts && astronauts.people && astronauts.people.length > 0 && (
              <div className="crew-list">
                <strong>Crew on board:</strong>
                <ul>
                  {astronauts.people.map((person, i) => (
                    <li key={i}>
                      {person.name} — <em>{person.craft}</em>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p>Waiting for ISS data...</p>
          </div>
        )}
      </div>
    </div>
  );
}
