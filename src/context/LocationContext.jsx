import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

export const LocationContext = createContext(null);

const DEFAULT_COORDS = { lat: 26.1542, lng: 85.8918 }; // Default city coordinates

export const LocationProvider = ({ children }) => {
  const [coords, setCoords] = useState(() => {
    const saved = localStorage.getItem('shopsilo_customer_coords');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_COORDS;
  });

  const [locationName, setLocationName] = useState(() => {
    const saved = localStorage.getItem('shopsilo_customer_loc_name');
    if (!saved || saved === 'Local Area') return '';
    return saved;
  });

  const [radiusKm, setRadiusKmState] = useState(() => {
    const saved = localStorage.getItem('shopsilo_customer_radius');
    if (saved == null) return 5; // Default 5 km radius
    const parsed = parseFloat(saved);
    if (!Number.isFinite(parsed) || parsed < 0) return 5;
    if (parsed >= 999) return 0; // Normalize legacy "999" to 0 (All India)
    return parsed;
  });

  const setRadiusKm = useCallback((val) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) {
      setRadiusKmState(0); // 0 = Explicit All-India mode
      return;
    }
    const clamped = Math.min(500, Math.max(0.5, Math.round(num * 10) / 10));
    setRadiusKmState(clamped);
  }, []);

  const [isDetecting, setIsDetecting] = useState(false);
  const [gpsError, setGpsError] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('shopsilo_customer_coords', JSON.stringify(coords));
    } catch (e) {}
  }, [coords]);

  useEffect(() => {
    try {
      localStorage.setItem('shopsilo_customer_loc_name', locationName);
    } catch (e) {}
  }, [locationName]);

  useEffect(() => {
    try {
      localStorage.setItem('shopsilo_customer_radius', radiusKm.toString());
    } catch (e) {}
  }, [radiusKm]);

  // Detect location via device GPS
  const detectLocation = useCallback(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setGpsError('GPS requires HTTPS or localhost. Please select your area below.');
      setIsDetecting(false);
      return;
    }
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setIsDetecting(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const newCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoords(newCoords);
        setLocationName('Current GPS');
        setIsDetecting(false);
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newCoords.lat}&lon=${newCoords.lng}&zoom=14`
          );
          if (resp.ok) {
            const data = await resp.json();
            const addr = data?.address || {};
            const label = addr.suburb || addr.village || addr.town || addr.city || addr.state_district;
            if (label) setLocationName(label);
          }
        } catch {
          // Keep 'Current GPS' label if reverse geocode fails
        }
      },
      (error) => {
        console.warn('GPS location access denied or failed:', error);
        setGpsError('Location permission denied or unavailable. Please pick your area below.');
        setIsDetecting(false);
      },
      { timeout: 10000, enableHighAccuracy: false, maximumAge: 60000 }
    );
  }, []);

  const setManualLocation = useCallback((name, lat, lng) => {
    setCoords({ lat, lng });
    setLocationName(name);
  }, []);

  const contextValue = useMemo(
    () => ({
      coords,
      locationName,
      radiusKm,
      isAllIndia: radiusKm === 0,
      setRadiusKm,
      detectLocation,
      setManualLocation,
      isDetecting,
      gpsError,
    }),
    [coords, locationName, radiusKm, detectLocation, setManualLocation, isDetecting, gpsError]
  );

  return (
    <LocationContext.Provider value={contextValue}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
