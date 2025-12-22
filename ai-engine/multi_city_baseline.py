from astar_route_planner import astar

def nearest_neighbor_route(start, targets):
    current = start
    unvisited = set(targets)
    route = [start]
    total_time = 0

    while unvisited:
        best_city = None
        best_cost = float("inf")
        best_path = None

        for city in unvisited:
            path, cost = astar(current, city)
            if cost < best_cost:
                best_cost = cost
                best_city = city
                best_path = path

        total_time += best_cost
        current = best_city
        route.append(best_city)
        unvisited.remove(best_city)

    return route, total_time
