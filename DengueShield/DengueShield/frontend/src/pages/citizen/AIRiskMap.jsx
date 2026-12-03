import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon issue with React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function AIRiskMap() {
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [isSatellite, setIsSatellite] = useState(false);
  const { t } = useTranslation();

  // Simulated AI Engine with Real Geocoding
  const analyzeLocation = async (lat, lng) => {
    setLoading(true);
    
    try {
      // Fetch real address from OpenStreetMap (No API Key required)
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      
      // Determine best address representation
      let realAddress = "Unknown Location";
      if (data && data.address) {
        const addr = data.address;
        realAddress = addr.suburb || addr.neighbourhood || addr.city_district || addr.town || addr.city || addr.county || "Unknown Area";
        if (addr.state || addr.country) {
          realAddress += `, ${addr.state || addr.country}`;
        }
      }

      // Generate deterministic mock weather data based on coordinates
      const seed = Math.abs(lat + lng);
      
      const climates = ['Urban Dense', 'Suburban Residential', 'Vegetation / Forest', 'Near Water Body'];
      const climate = climates[Math.floor(seed * 100) % climates.length];
      
      const temp = 28 + (seed % 10);
      const humidity = 60 + (seed % 35);
      const rainfall = (seed % 2) > 1 ? 'Heavy' : (seed % 2) > 0.5 ? 'Light' : 'None';
      
      let riskLevel = 'Low';
      let riskColor = 'success';
      
      if (humidity > 80 || rainfall === 'Heavy' || climate === 'Near Water Body') {
        riskLevel = 'High';
        riskColor = 'danger';
      } else if (humidity > 70 || climate === 'Urban Dense') {
        riskLevel = 'Medium';
        riskColor = 'warning';
      }
      
      // Artificial delay to simulate AI processing the weather/climate model
      setTimeout(() => {
        setPrediction({
          address: realAddress,
          climate,
          weather: { temp: temp.toFixed(1), humidity: humidity.toFixed(0), rainfall },
          risk: { level: riskLevel, color: riskColor }
        });
        setLoading(false);
      }, 800);

    } catch (error) {
      console.error("Geocoding failed:", error);
      setPrediction({
        address: "Location Data Unavailable",
        climate: "Unknown",
        weather: { temp: "N/A", humidity: "N/A", rainfall: "N/A" },
        risk: { level: "Unknown", color: "secondary" }
      });
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4 animate__animated animate__fadeIn">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 brand-text"><i className="bi bi-geo-alt-fill me-2"></i>{t('ai_risk_map')}</h2>
          <p className="text-muted mb-0">{t('ai_risk_map_desc')}</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 rounded-4 overflow-hidden position-relative" style={{ height: '500px' }}>
            <button 
              type="button"
              onClick={(e) => { e.preventDefault(); setIsSatellite(!isSatellite); }} 
              style={{ position: 'absolute', top: 10, right: 10, zIndex: 1000 }}
              className="btn btn-sm btn-light shadow-sm"
              title={isSatellite ? "Switch to Map View" : "Switch to Satellite View"}
            >
              {isSatellite ? <i className="bi bi-map text-primary"></i> : <i className="bi bi-globe text-success"></i>}
            </button>
            <MapContainer center={[13.0827, 80.2707]} zoom={12} style={{ height: '100%', width: '100%' }} attributionControl={false}>
              <TileLayer
                url={isSatellite 
                  ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" 
                  : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"} 
                attribution={isSatellite 
                  ? 'Tiles &copy; Esri' 
                  : '&copy; OpenStreetMap contributors'}
              />
              {isSatellite && (
                <TileLayer 
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" 
                />
              )}
              <LocationMarker 
                position={position} 
                setPosition={setPosition} 
                setPrediction={setPrediction} 
                analyzeLocation={analyzeLocation} 
              />
            </MapContainer>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 rounded-4 p-4 h-100 bg-light">
            <h5 className="fw-bold mb-4"><i className="bi bi-robot text-primary me-2"></i>{t('ai_analysis')}</h5>
            
            {!position && !loading && (
              <div className="text-center text-muted my-auto py-5">
                <i className="bi bi-hand-index-thumb fs-1 mb-3 d-block"></i>
                <p>Click anywhere on the map to drop a pin and scan the location.</p>
              </div>
            )}

            {loading && (
              <div className="text-center my-auto py-5">
                <div className="spinner-border text-primary mb-3" role="status"></div>
                <h6 className="fw-bold animate__animated animate__pulse animate__infinite">Extracting Climate Data...</h6>
                <p className="small text-muted">Running AI risk model</p>
              </div>
            )}

            {prediction && !loading && (
              <div className="animate__animated animate__fadeInUp">
                <div className="mb-4">
                  <p className="text-muted small text-uppercase fw-bold mb-1">{t('detected_location')}</p>
                  <h6 className="fw-bold"><i className="bi bi-geo-alt-fill text-danger me-2"></i>{prediction.address}</h6>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-6">
                    <div className="p-3 bg-white border rounded-3 text-center h-100">
                      <i className="bi bi-thermometer-half text-warning fs-4 mb-2 d-block"></i>
                      <div className="small text-muted">{t('temp')}</div>
                      <div className="fw-bold">{prediction.weather.temp}°C</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white border rounded-3 text-center h-100">
                      <i className="bi bi-droplet-fill text-info fs-4 mb-2 d-block"></i>
                      <div className="small text-muted">{t('humidity')}</div>
                      <div className="fw-bold">{prediction.weather.humidity}%</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white border rounded-3 text-center h-100">
                      <i className="bi bi-cloud-rain-fill text-primary fs-4 mb-2 d-block"></i>
                      <div className="small text-muted">{t('rainfall')}</div>
                      <div className="fw-bold">{prediction.weather.rainfall}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white border rounded-3 text-center h-100">
                      <i className="bi bi-tree-fill text-success fs-4 mb-2 d-block"></i>
                      <div className="small text-muted">{t('terrain')}</div>
                      <div className="fw-bold" style={{ fontSize: '0.8rem' }}>{prediction.climate}</div>
                    </div>
                  </div>
                </div>

                <div className={`alert bg-${prediction.risk.color} bg-opacity-10 border border-${prediction.risk.color} border-opacity-25 rounded-3 p-3`}>
                  <div className="d-flex align-items-center">
                    <i className={`bi bi-shield-exclamation text-${prediction.risk.color} fs-2 me-3`}></i>
                    <div>
                      <h6 className={`fw-bold text-${prediction.risk.color} mb-1`}>{t('dengue_threat')}: {prediction.risk.level}</h6>
                      <p className="small text-muted mb-0">Based on local climate and weather patterns, the risk of mosquito breeding is {prediction.risk.level.toLowerCase()}.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Moved outside to prevent re-rendering bugs
function LocationMarker({ position, setPosition, setPrediction, analyzeLocation }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      setPrediction(null);
      analyzeLocation(e.latlng.lat, e.latlng.lng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}
