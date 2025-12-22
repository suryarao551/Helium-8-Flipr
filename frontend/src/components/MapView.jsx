import { useEffect, useRef } from "react";

export default function MapView({ route, cities }) {
  const mapRef = useRef(null);
  const map = useRef(null);
  const overlays = useRef([]);

  useEffect(() => {
    if (!map.current && window.google) {
      map.current = new google.maps.Map(mapRef.current, {
        zoom: 5,
        center: { lat: 22, lng: 78 }
      });
    }

    overlays.current.forEach((o) => o.setMap(null));
    overlays.current = [];

    if (!route.length) return;

    const path = route.map((name) => {
      const city = cities.find((c) => c.name === name);
      return { lat: city.lat, lng: city.lng };
    });

    path.forEach((pos, i) => {
      overlays.current.push(
        new google.maps.Marker({
          position: pos,
          map: map.current,
          label: i === 0 ? "H" : `${i}`
        })
      );
    });

    overlays.current.push(
      new google.maps.Polyline({
        path,
        map: map.current,
        strokeColor: "#2563eb",
        strokeWeight: 4
      })
    );

    map.current.setCenter(path[0]);
  }, [route, cities]);

  return <div ref={mapRef} style={{ height: "450px" }} />;
}
