export async function fetchAICities() {
  const res = await fetch("http://localhost:5000/api/ai/cities");
  if (!res.ok) throw new Error("Failed to load AI cities");
  return res.json();
}
