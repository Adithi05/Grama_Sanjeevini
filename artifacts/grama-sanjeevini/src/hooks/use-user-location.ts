import { useState, useEffect } from "react";

export type LocationState = {
  village: string;
  lat: number;
  lng: number;
  radiusKm: number;
};

export const VILLAGES = [
  { village: "Bidadi", lat: 12.7989, lng: 77.3853 },
  { village: "Magadi", lat: 12.9573, lng: 77.2253 },
  { village: "Kanakapura", lat: 12.5460, lng: 77.4209 },
  { village: "Channapatna", lat: 12.6517, lng: 77.2069 },
  { village: "Ramanagara", lat: 12.7159, lng: 77.2806 },
];

const DEFAULT_LOCATION: LocationState = {
  ...VILLAGES[0],
  radiusKm: 20,
};

export function useUserLocation() {
  const [location, setLocationState] = useState<LocationState>(() => {
    try {
      const stored = localStorage.getItem("gs_location");
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return DEFAULT_LOCATION;
  });

  useEffect(() => {
    localStorage.setItem("gs_location", JSON.stringify(location));
  }, [location]);

  return { location, setLocation: setLocationState };
}
