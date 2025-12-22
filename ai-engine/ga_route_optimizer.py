import random
from astar_route_planner import astar

# --------------------------------------------------
# Fitness function
# --------------------------------------------------
def route_cost(start, order):
    total = 0
    current = start

    for city in order:
        _, cost = astar(current, city)
        total += cost
        current = city

    return total

# --------------------------------------------------
# Initial population
# --------------------------------------------------
def initial_population(targets, size):
    population = []
    for _ in range(size):
        perm = targets[:]
        random.shuffle(perm)
        population.append(perm)
    return population

# --------------------------------------------------
# Selection (Tournament)
# --------------------------------------------------
def tournament_selection(pop, start, k=3):
    selected = random.sample(pop, k)
    selected.sort(key=lambda x: route_cost(start, x))
    return selected[0]

# --------------------------------------------------
# Crossover (Order Crossover - OX)
# --------------------------------------------------
def crossover(p1, p2):
    a, b = sorted(random.sample(range(len(p1)), 2))
    child = [None] * len(p1)
    child[a:b] = p1[a:b]

    fill = [c for c in p2 if c not in child]
    idx = 0
    for i in range(len(child)):
        if child[i] is None:
            child[i] = fill[idx]
            idx += 1

    return child

# --------------------------------------------------
# Mutation (swap)
# --------------------------------------------------
def mutate(route, rate=0.2):
    if random.random() < rate:
        i, j = random.sample(range(len(route)), 2)
        route[i], route[j] = route[j], route[i]

# --------------------------------------------------
# Genetic Algorithm
# --------------------------------------------------
def genetic_algorithm(start, targets,
                      pop_size=30,
                      generations=50):

    population = initial_population(targets, pop_size)

    for _ in range(generations):
        new_population = []

        # elitism
        population.sort(key=lambda x: route_cost(start, x))
        new_population.extend(population[:2])

        while len(new_population) < pop_size:
            p1 = tournament_selection(population, start)
            p2 = tournament_selection(population, start)
            child = crossover(p1, p2)
            mutate(child)
            new_population.append(child)

        population = new_population

    best = min(population, key=lambda x: route_cost(start, x))
    best_cost = route_cost(start, best)

    return best, best_cost
