"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { MockRestaurant } from "@/lib/types";

export default function RestaurantMap({ restaurants }: { restaurants: MockRestaurant[] }) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;

    const list = Array.isArray(restaurants) ? restaurants : [];
    const centerLat = list[0]?.lat ?? 23.077537;
    const centerLng = list[0]?.lng ?? 76.849083;

    import("leaflet").then((L) => {
      if (cancelled || !mapRef.current) return;

      mapInstance = L.map(mapRef.current).setView([centerLat, centerLng], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(mapInstance);

      list.forEach((r) => {
        if (r.lat && r.lng && mapInstance) {
          L.circleMarker([r.lat, r.lng], {
            radius: 7,
            color: "#ea580c",
            fillColor: "#f97316",
            fillOpacity: 0.9,
          })
            .addTo(mapInstance)
            .bindPopup(`<b>${r.name}</b><br/>★ ${r.rating} · Est. ₹${r.avgCostForOne}/person`);
        }
      });
    });

    return () => {
      cancelled = true;
      mapInstance?.remove();
    };
  }, [restaurants]);

  return <div ref={mapRef} className="h-72 w-full rounded-lg border z-0" />;
}