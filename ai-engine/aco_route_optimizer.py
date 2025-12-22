import random
import math
from astar_route_planner import astar

# --------------------------------------------------
# Compute cost matrix using A*
# --------------------------------------------------
def build_cost_matrix(start, targets):
    nodes = [start] + targets
    cost = {}

    for i in nodes:
        cost[i] = {}
        for j in nodes:
            if i == j:
                cost[i][j] = 0
            else:
                _, c = astar(i, j)
                cost[i][j] = c
    return cost

# --------------------------------------------------
# Ant Colony Optimization
# --------------------------------------------------
def ant_colony_optimization(start, targets,
                            ants=20,
                            iterations=40,
                            alpha=1.0,
                            beta=2.0,
                            evaporation=0.5):

    cost = build_cost_matrix(start, targets)
    cities = targets[:]

    # initialize pheromone
    pheromone = {
        i: {j: 1.0 for j in cities}
        for i in [start] + cities
    }

    best_route = None
    best_cost = float("inf")

    for _ in range(iterations):
        all_routes = []

        for _ in range(ants):
            unvisited = set(cities)
            current = start
            route = []
            total_cost = 0

            while unvisited:
                probs = []
                denom = 0

                for city in unvisited:
                    tau = pheromone[current][city] ** alpha
                    eta = (1 / cost[current][city]) ** beta
                    val = tau * eta
                    probs.append((city, val))
                    denom += val

                r = random.random()
                cumulative = 0
                for city, val in probs:
                    cumulative += val / denom
                    if r <= cumulative:
                        next_city = city
                        break

                route.append(next_city)
                total_cost += cost[current][next_city]
                current = next_city
                unvisited.remove(next_city)

            all_routes.append((route, total_cost))

            if total_cost < best_cost:
                best_cost = total_cost
                best_route = route

        # Evaporation
        for i in pheromone:
            for j in pheromone[i]:
                pheromone[i][j] *= (1 - evaporation)

        # Deposit pheromone
        for route, c in all_routes:
            strength = 1 / c
            current = start
            for city in route:
                pheromone[current][city] += strength
                current = city

    return best_route, best_cost
