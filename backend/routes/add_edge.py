import json
from flask import request, jsonify

EDGES_FILE = "ai-engine/weighted_edges.json"

@app.route("/api/ai/add-edge", methods=["POST"])
def add_edge():
    data = request.json

    with open(EDGES_FILE, "r+") as f:
        edges = json.load(f)

        if not any(e["from"] == data["from"] and e["to"] == data["to"] for e in edges):
            edges.append(data)
            f.seek(0)
            json.dump(edges, f, indent=2)

    return jsonify({"status": "added"})
