"use client";

import {
  AdvancedMarker,
  Map,
  useMap,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import { useEffect } from "react";

const DEFAULT_CENTER = { lat: 19.4326, lng: -99.1332 }; // Ciudad de México
// Los marcadores avanzados exigen un Map ID; DEMO_MAP_ID es solo para pruebas.
const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID ?? "DEMO_MAP_ID";

type LocationMapProps = {
  position: google.maps.LatLngLiteral | null;
  onClick: (event: MapMouseEvent) => void;
};

export function LocationMap({ position, onClick }: LocationMapProps) {
  return (
    <div className="h-72 overflow-hidden rounded-md border border-gray-300">
      <Map
        mapId={MAP_ID}
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12}
        gestureHandling="cooperative"
        streetViewControl={false}
        onClick={onClick}
      >
        {position && <AdvancedMarker position={position} />}
        <FollowPosition position={position} />
      </Map>
    </div>
  );
}

/** Centra el mapa cuando el lugar viene del buscador. */
function FollowPosition({ position }: Pick<LocationMapProps, "position">) {
  const map = useMap();
  useEffect(() => {
    if (!map || !position) return;
    map.panTo(position);
    if ((map.getZoom() ?? 0) < 16) map.setZoom(16);
  }, [map, position]);
  return null;
}
