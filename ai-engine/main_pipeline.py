import os
import sys
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)
sys.path.insert(0, BASE_DIR)

from ga_route_optimizer import genetic_algorithm
from aco_route_optimizer import ant_colony_optimization
from sa_refinement import simulated_annealing


def main():
    raw = sys.stdin.read()
    if not raw:
        print(json.dumps({"error": "No input received"}))
        return

    data = json.loads(raw)

    start = data["startCity"]
    targets = data["targets"]
    priority = data.get("priority", [])

    # -----------------------------
    # Sanitize
    # -----------------------------
    targets = [c for c in targets if c != start]
    priority = [c for c in priority if c in targets]
    remaining = [c for c in targets if c not in priority]

    # 🔥 CRITICAL FIX
    current_start = priority[-1] if priority else start

    # -----------------------------
    # Optimize remaining ONLY
    # -----------------------------
    if remaining:
        ga_route, _ = genetic_algorithm(current_start, remaining)
        aco_route, _ = ant_colony_optimization(current_start, ga_route)
        optimized_rest, final_cost = simulated_annealing(current_start, aco_route)
    else:
        optimized_rest = []
        final_cost = 0

    final_route = [start] + priority + optimized_rest

    print(json.dumps({
        "final_route": final_route,
        "final_cost": final_cost
    }))


if __name__ == "__main__":
    main()
