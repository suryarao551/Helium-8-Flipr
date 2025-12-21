import { useEffect, useState } from "react";
import { fetchAICities } from "../api/aiData";
import SearchableSelect from "./SearchableSelect";
import SearchableMultiSelect from "./SearchableMultiSelect";

export default function Controls({ onRun }) {
  const [cities, setCities] = useState([]);
  const [hub, setHub] = useState(null);
  const [deliveries, setDeliveries] = useState([]);

  useEffect(() => {
    fetchAICities().then(setCities);
  }, []);

  return (
    <div>
      <h3>Hub City</h3>
      <SearchableSelect
        options={cities}
        placeholder="Select hub city"
        onSelect={setHub}
      />

      <h3>Delivery Cities</h3>
      <SearchableMultiSelect
        options={cities.filter((c) => c.name !== hub?.name)}
        placeholder="Select delivery cities"
        onChange={setDeliveries}
      />

      <button
        disabled={!hub || deliveries.length === 0}
        style={{ marginTop: 16 }}
        onClick={() =>
          onRun({
            startCity: hub.name,
            targets: deliveries.map((d) => d.name),
            algorithm: "GA_ACO_SA"
          })
        }
      >
        🚀 Optimize Route
      </button>
    </div>
  );
}
