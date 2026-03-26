import dotenv from "dotenv";
import TelegramBot from "node-telegram-bot-api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import cron from "node-cron";
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });
const CHAT_ID = process.env.CHAT_ID;
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

console.log(GEMINI_API_KEY, "GEMINNINIININISANDNISANDI  =");
async function main() {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const response = await model.generateContent(
    "Explain how AI works in a few words"
  );
  console.log(response.response.text());
}

await main();

// async function generateSummary(prompt) {
//   const response = await openai.chat.completions.create({
//     model: "gpt-4.1-mini",
//     messages: [{ role: "user", content: prompt }],
//   });

//   return response.choices[0].message.content;
// }

async function sendWeeklySummary() {
  const messages = getLastWeekMessages();
  if (messages.length === 0) return;

  const prompt = buildPrompt(messages);
  const summary = await generateSummary(prompt);

  await bot.sendMessage(CHAT_ID, `📊 Weekly summary:\n\n${summary}`);
}

// bot.on("message", (msg) => {
//   if (!msg.text) return;
//   if (msg.chat.id.toString() !== CHAT_ID) return;

//   const data = {
//     user: msg.from.username || msg.from.first_name,
//     text: msg.text,
//     date: msg.date,
//   };

//   const messages = JSON.parse(fs.readFileSync("messages.json", "utf8"));
//   messages.push(data);

//   fs.writeFileSync("messages.json", JSON.stringify(messages, null, 2));
// });
