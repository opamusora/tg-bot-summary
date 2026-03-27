import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

console.log(process.env.OPENROUTER_API_KEY, "process.env.OPENROUTER_API_KEY");
const system_prompt =
  "Сформуй короткий переказ наступного тексту, врахуючи авторство  відправника.";

export async function askOpenRouter(userMessage: string): Promise<string> {
  console.log("started request");
  const response = await client.chat.completions.create({
    model: "nvidia/nemotron-3-super-120b-a12b:free",
    messages: [
      { role: "system", content: system_prompt },
      { role: "user", content: userMessage },
    ],
  });

  console.log("request successfull");

  return response.choices?.[0]?.message?.content ?? "";
}
