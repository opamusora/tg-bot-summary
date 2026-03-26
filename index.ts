import { bot } from "./bot";
import { askOpenRouter } from "./services/ai";

bot.start({ onStart: () => console.log("Bot started...") });

// const res = await askOpenRouter("Hello!");

// console.log(res);
