import json
import requests
import time

INPUT_FILE = "edge_candidates_with_coords.json"
OUTPUT_FILE = "weighted_edges.json"

OSRM_BASE = "https://router.project-osrm.org/route/v1/driving"

# -----------------------------
# Load enriched edges
# -----------------------------
with open(INPUT_FILE, "r", encoding="utf-8") as f:
    edges = json.load(f)

weighted_edges = []

# -----------------------------
# Call OSRM for each edge
# -----------------------------
for e in edges:
    lon1, lat1 = e["from_lon"], e["from_lat"]
    lon2, lat2 = e["to_lon"], e["to_lat"]

    url = f"{OSRM_BASE}/{lon1},{lat1};{lon2},{lat2}?overview=false"

    try:
        r = requests.get(url, timeout=10)
        data = r.json()

        if data.get("code") != "Ok":
            print(f"❌ No route: {e['from']} → {e['to']}")
            continue

        route = data["routes"][0]

        weighted_edges.append({
            "from": e["from"],
            "to": e["to"],
            "road_distance_km": round(route["distance"] / 1000, 2),
            "travel_time_min": round(route["duration"] / 60, 2)
        })

        print(f"✅ {e['from']} → {e['to']}")

        # polite delay (public server)
        time.sleep(0.25)

    except Exception as ex:
        print(f"⚠️ Error {e['from']} → {e['to']}: {ex}")

# -----------------------------
# Save weighted graph
# -----------------------------
with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(weighted_edges, f, indent=2)

print("🎉 weighted_edges.json created")
