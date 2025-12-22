🚚 Smart Multi-City Route Optimization System

An AI-driven logistics route optimization system that computes efficient delivery routes across multiple cities using real road networks, hybrid optimization algorithms, and explainable AI.

This project compares unoptimized vs optimized routes and demonstrates how AI techniques significantly reduce travel time and distance while respecting priorities and constraints.

📌 Problem Statement

Logistics companies often deliver goods to multiple cities using a single truck.
Manual planning becomes inefficient when dealing with:

Multiple destination cities

Delivery priorities

Time constraints

Long-distance routing

Dynamic conditions

The objective is to design a system that automatically determines the optimal visiting order and route, minimizing total travel time and distance while providing clear explanations for its decisions.

🧾 Input Format
Source City
START_CITY = "Agar"

Destination Cities
TARGET_CITIES = [
    "Adilabad",
    "Bharuch",
    "Betul",
    "Basirhat",
    "Baran"
]

Priorities (Optional)
PRIORITY = {
    "Adilabad": "High",
    "Basirhat": "High",
    "Bharuch": "Medium",
    "Baran": "Medium",
    "Betul": "Low"
}

Time Windows (Optional)
TIME_WINDOWS = {
    "Adilabad": (9, 17),
    "Bharuch": (10, 14)
}

📤 Expected Output

Unoptimized route (baseline)

Greedy route (heuristic)

Final optimized route (AI-driven)

Total travel time and distance

Improvement percentage

AI-generated explanation

Example:

Unoptimized Route:
Agar → Adilabad → Bharuch → Betul → Basirhat → Baran
Time: 3890 min

Optimized Route:
Agar → Baran → Betul → Adilabad → Bharuch → Basirhat
Time: 3095 min

Improvement: 20.44%

🧠 AI & Optimization Techniques Used
Layer	Technique
Local routing	A* Search
Baseline routing	Greedy Nearest Neighbor
Global optimization	Genetic Algorithm (GA)
Learning refinement	Ant Colony Optimization (ACO)
Local refinement	Simulated Annealing (SA)
Explainability	Gemini API / Rule-based XAI
