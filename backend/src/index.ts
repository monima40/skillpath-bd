import "dotenv/config";
import { createApp } from "./app";

const port = Number(process.env.PORT) || 4000;
createApp().listen(port, () => {
  console.log(`SkillPath BD API listening on :${port} (AI ${process.env.ANTHROPIC_API_KEY ? "enabled" : "disabled, rule-based fallback"})`);
});
