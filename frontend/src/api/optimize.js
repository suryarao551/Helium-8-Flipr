export async function optimizeRoute(data) {
  const res = await fetch("http://localhost:5000/api/optimize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!res.ok) {
    throw new Error("Backend error");
  }

  return res.json();
}
