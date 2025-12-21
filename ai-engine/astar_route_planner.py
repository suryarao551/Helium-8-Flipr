import json
import math
import heapq
from collections import defaultdict

# ==================================================
# Load city coordinates
# ==================================================
with open("LAT_LON_CITIES.json", "r", encoding="utf-8") as f:
    cities = json.load(f)

city_coord = {
    c["Name"]: (c["Latitude"], c["Longitude"])
    for c in cities
}

# ==================================================
# Load weighted edges
# ==================================================
with open("weighted_edges.json", "r", encoding="utf-8") as f:
    edges = json.load(f)

# ==================================================
# Build adjacency list
# ==================================================
graph = defaultdict(list)

for e in edges:
    graph[e["from"]].append((e["to"], e["travel_time_min"]))
    graph[e["to"]].append((e["from"], e["travel_time_min"]))  # bidirectional

# ==================================================
# Haversine distance (heuristic base)
# ==================================================
def haversine(lat1, lon1, lat2, lon2):
    R = 6371
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat / 2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2)**2
    return 2 * R * math.asin(math.sqrt(a))

# ==================================================
# A* heuristic (time in minutes)
# ==================================================
def heuristic(city_a, city_b):
    lat1, lon1 = city_coord[city_a]
    lat2, lon2 = city_coord[city_b]
    air_km = haversine(lat1, lon1, lat2, lon2)
    return air_km  # ≈ minutes at ~60 km/h

# ==================================================
# A* algorithm
# ==================================================
def astar(start, goal):
    pq = []
    heapq.heappush(pq, (0, start))

    g_cost = {start: 0}
    parent = {start: None}

    while pq:
        _, current = heapq.heappop(pq)

        if current == goal:
            break

        for neighbor, travel_time in graph[current]:
            new_g = g_cost[current] + travel_time

            if neighbor not in g_cost or new_g < g_cost[neighbor]:
                g_cost[neighbor] = new_g
                f_cost = new_g + heuristic(neighbor, goal)
                heapq.heappush(pq, (f_cost, neighbor))
                parent[neighbor] = current

    # reconstruct path
    path = []
    node = goal
    while node is not None:
        path.append(node)
        node = parent.get(node)
    path.reverse()

    return path, g_cost.get(goal, float("inf"))

# ==================================================
# TEST
# ==================================================
if __name__ == "__main__":
    start_city = "Abohar"
    end_city = "Visakhapatnam"

    path, total_time = astar(start_city, end_city)

    print("🚚 Best Route:")
    print(" → ".join(path))
    print("⏱ Total Travel Time (min):", round(total_time, 2))
