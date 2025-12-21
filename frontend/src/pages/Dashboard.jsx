import { useState } from "react";
import { optimizeRoute } from "../api/optimize";
import Controls from "../components/Controls";
import MapView from "../components/MapView";

export default function Dashboard() {
  const [route, setRoute] = useState([]);
  const [time, setTime] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function run({ startCity, targets, algorithm }) {
    try {
      setLoading(true);
      setError(null);

      const res = await optimizeRoute({
        startCity,
        targets,
        algorithm
      });

      setRoute(res.route);
      setTime(res.totalTime);
    } catch (e) {
      setError("Backend error. Check server logs.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>🚚 Smart Multi-City Route Optimization</h2>

      {/* HUB + DELIVERY SELECTION */}
      <Controls onRun={run} />

      {/* LOADING / ERROR */}
      {loading && <p>⏳ Optimizing route...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* MAP */}
      {route.length > 0 && (
        <>
          <MapView route={route} />

          {/* ROUTE DETAILS */}
          <h3 style={{ marginTop: 20 }}>Optimized Route</h3>
          <ol>
            {route.map((city) => (
              <li key={city}>{city}</li>
            ))}
          </ol>

          <p>
            <strong>Total Time:</strong>{" "}
            {time ? time.toFixed(2) : "--"} minutes
          </p>
        </>
      )}
    </div>
  );
}
