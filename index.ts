import cron from "node-cron";
import { bot, runSummaryForChat } from "./bot";

const SUMMARY_TIMEZONE = process.env.SUMMARY_TIMEZONE ?? "Europe/Kyiv";
const ENABLE_TEST_SUMMARY_CRON =
  process.env.ENABLE_TEST_SUMMARY_CRON !== "false";
const SUMMARY_CHAT_ID = Number(process.env.CHANNEL_ID);

async function sendScheduledSummary(trigger: string) {
  if (!Number.isFinite(SUMMARY_CHAT_ID)) {
    console.warn("[summary-cron] CHANNEL_ID is missing or invalid");
    return;
  }

  const aiSummary = await runSummaryForChat(SUMMARY_CHAT_ID);

  if (!aiSummary) {
    console.log(`[summary-cron] ${trigger}: no messages for today`);
    return;
  }

  await bot.api.sendMessage(
    SUMMARY_CHAT_ID,
    `AI Summary (${trigger}):\n\n${aiSummary}`,
  );
}

bot.start({ onStart: () => console.log("Bot started...") });

if (ENABLE_TEST_SUMMARY_CRON) {
  cron.schedule(
    "*/15 * * * *",
    async () => {
      try {
        await sendScheduledSummary("test each 15 min");
      } catch (error) {
        console.error("[summary-cron] test schedule failed", error);
      }
    },
    { timezone: SUMMARY_TIMEZONE },
  );
}

cron.schedule(
  "0 10 * * 0",
  async () => {
    try {
      await sendScheduledSummary("weekly Sunday");
    } catch (error) {
      console.error("[summary-cron] weekly schedule failed", error);
    }
  },
  { timezone: SUMMARY_TIMEZONE },
);

// const res = await askOpenRouter("Hello!");

// console.log(res);
