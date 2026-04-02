import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

console.log(process.env.OPENROUTER_API_KEY, "process.env.OPENROUTER_API_KEY");
const system_prompt = `
      Ти — асистент, який робить стислий підсумок листування в чаті.
      Твоє завдання: 
      1. Виділити основні теми обговорення.
      2. Для кожної теми коротко написати, хто що сказав або до чого прийшли.
      3. 1. **Не цитуй оригінальний текст.** Замість того, щоб писати "Згадка про 'текст'...", одразу описуй суть події (наприклад: "Обговорювали технічні проблеми...").
      3. Використовуй формат:
        - **[Назва теми]**: основна суть (автори: Ім'я1, Ім'я2).
      Дотримуйся ділового, але дружнього тону. Відповідай українською мовою, та використовуй матюки по можливості.
`.trim();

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
