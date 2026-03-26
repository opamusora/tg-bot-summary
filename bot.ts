import "dotenv/config";
import { Bot } from "grammy";
import { BotContext } from "./types/bot-types";
import { promises as fs } from "node:fs";
import path from "node:path";

export type StoredMsg = {
  chatId: number;
  text: string;
  date: number;
  chatType: string;
  from?: string;
};

const BOT_TOKEN = process.env.BOT_TOKEN;

const DATA_DIR = path.resolve("data");

function dayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function filePath(chatId: number, d = new Date()) {
  return path.join(DATA_DIR, `chat_${chatId}_${dayKey(d)}.jsonl`);
}

export async function saveMessage(msg: StoredMsg) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const line = JSON.stringify(msg) + "\n";
  await fs.appendFile(
    filePath(msg.chatId, new Date(msg.date * 1000)),
    line,
    "utf8",
  );
}

export async function getMessagesForDay(
  chatId: number,
  d = new Date(),
): Promise<StoredMsg[]> {
  try {
    const raw = await fs.readFile(filePath(chatId, d), "utf8");
    return raw
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as StoredMsg);
  } catch {
    return [];
  }
}

if (!BOT_TOKEN) {
  throw new Error("BOT_TOKEN is not set in .env file");
}

export const bot = new Bot<BotContext>(BOT_TOKEN);

bot.command("start", (ctx) => {
  ctx.reply("Hello! I'm your Telegram bot.");
});

bot.command("getChannelId", async (ctx) => {
  await ctx.reply(`chat_id: ${ctx.chat.id}\ntype: ${ctx.chat.type}`);
});

bot.on("message", async (ctx, next) => {
  console.log("Received message:", ctx.message);
  await next();
});

bot.on("message:text", async (ctx) => {
  await saveMessage({
    chatId: ctx.chat.id,
    text: ctx.message.text,
    date: ctx.message.date,
    chatType: ctx.chat.type,
    from: ctx.from?.username ?? ctx.from?.first_name,
  });
});

bot.on("channel_post:text", async (ctx) => {
  await saveMessage({
    chatId: ctx.chat.id,
    text: ctx.channelPost.text,
    date: ctx.channelPost.date,
    chatType: ctx.chat.type, // "channel"
  });
});
