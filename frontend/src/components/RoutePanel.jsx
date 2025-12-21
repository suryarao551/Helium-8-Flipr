export default function RoutePanel({ route, time }) {
  return (
    <div>
      <h3>Optimized Route</h3>
      <ul>
        {route.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      {time && <p>Total Time: {time.toFixed(2)} min</p>}
    </div>
  );
}
