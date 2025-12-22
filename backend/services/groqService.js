import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

export async function explainRoute(data) {
  const prompt = `
Explain the optimized logistics route clearly.
Just tell why it's optimised.
also tell the difference between optimased and priortised route.
It should in 2-3 lines.

Start city: ${data.startCity}
Deliveries: ${data.targets.join(", ")}
Priority cities: ${data.priority.join(", ") || "None"}
Final route: ${data.finalRoute.join(" → ")}
Total time: ${Math.round(data.totalTime)} minutes
`;

  const res = await client.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4
  });

  return res.choices[0].message.content;
}
