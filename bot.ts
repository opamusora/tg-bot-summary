import "dotenv/config";
import { Bot } from "grammy";
import { BotContext } from "./types/bot-types";
import { promises as fs } from "node:fs";
import path from "node:path";
import { askOpenRouter } from "./services/ai";

export type StoredMsg = {
  replySource?: string;
  messageOwner: string;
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

function getMessageSender(msg: StoredMsg) {
  return msg.replySource ?? msg.from ?? msg.messageOwner;
}

function formatSummaryLine(msg: StoredMsg) {
  const sender = getMessageSender(msg);
  return sender ? `- ${sender}: ${msg.text}` : `- ${msg.text}`;
}

function buildDailySummary(messages: StoredMsg[], d = new Date()) {
  return `Summary for ${dayKey(d)}:\n\n${messages.map(formatSummaryLine).join("\n")}`;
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
      .map((line: any) => JSON.parse(line) as StoredMsg);
  } catch {
    return [];
  }
}

export async function runSummaryForChat(chatId: number, d = new Date()) {
  const messages = await getMessagesForDay(chatId, d);

  if (messages.length === 0) {
    return null;
  }

  const summary = buildDailySummary(messages, d);
  return askOpenRouter(summary);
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

bot.command("summarize", async (ctx) => {
  console.log("started summarizing");
  const aiSummary = await runSummaryForChat(ctx.chat.id);

  if (!aiSummary) {
    await ctx.reply("No messages found for today.");
    return;
  }

  await ctx.reply(`AI Summary:\n\n${aiSummary}`);
});

bot.on("message", async (ctx, next) => {
  await next();
});

bot.on("message:text", async (ctx) => {
  const origin = ctx.message.forward_origin;
  const replySource =
    origin?.type === "user" ? origin.sender_user?.username : undefined;

  await saveMessage({
    messageOwner: ctx.message.from?.username ?? ctx.message.from?.first_name,
    replySource,
    chatId: ctx.chat.id,
    text: ctx.message.text,
    date: ctx.message.date,
    chatType: ctx.chat.type,
    from: ctx.from?.username ?? ctx.from?.first_name,
  });
});
