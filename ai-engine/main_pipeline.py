import os
import sys
import json

# 🔥 THIS MUST COME BEFORE ANY OTHER IMPORT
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

    ga_route, _ = genetic_algorithm(start, targets)
    aco_route, _ = ant_colony_optimization(start, targets)
    final_route, final_cost = simulated_annealing(start, aco_route)

    print(json.dumps({
        "final_route": [start] + final_route,
        "final_cost": final_cost
    }))

if __name__ == "__main__":
    main()
