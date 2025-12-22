import random
import math
from ga_route_optimizer import route_cost

def simulated_annealing(start, route,
                        T=1000.0,
                        cooling=0.995,
                        steps=500):
    """
    start  : starting city
    route  : list of cities (output from GA / ACO)
    returns: (best_route, best_cost)
    """

    current = route[:]
    current_cost = route_cost(start, current)

    best = current[:]
    best_cost = current_cost

    for _ in range(steps):
        # small local change (swap two cities)
        i, j = random.sample(range(len(current)), 2)
        new_route = current[:]
        new_route[i], new_route[j] = new_route[j], new_route[i]

        new_cost = route_cost(start, new_route)
        delta = new_cost - current_cost

        # acceptance condition
        if delta < 0 or random.random() < math.exp(-delta / T):
            current = new_route
            current_cost = new_cost

            if new_cost < best_cost:
                best = new_route
                best_cost = new_cost

        # cool down
        T *= cooling

    return best, best_cost