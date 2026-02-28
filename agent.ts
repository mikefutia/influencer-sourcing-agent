import { query } from "@anthropic-ai/claude-agent-sdk";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadPrompt(name: string): string {
  return readFileSync(resolve(__dirname, "prompts", `${name}.txt`), "utf-8").trim();
}

const leadPrompt = loadPrompt("lead");
const sourcerPrompt = loadPrompt("sourcer");
const analyzerPrompt = loadPrompt("analyzer");
const reporterPrompt = loadPrompt("reporter");

// Get the brand brief from CLI args
const briefArg = process.argv.slice(2).join(" ");
if (!briefArg) {
  console.error("Usage: npx tsx agent.ts <brand brief>");
  console.error('Example: npx tsx agent.ts "Find 20 TikTok creators in clean beauty, 10K-250K followers, 2%+ engagement for GlowVita collagen launch targeting women 25-40"');
  process.exit(1);
}

console.log("\n" + "=".repeat(50));
console.log("  Influencer Sourcing Agent");
console.log("=".repeat(50));
console.log(`\nBrief: ${briefArg}\n`);

for await (const message of query({
  prompt: briefArg,
  options: {
    systemPrompt: leadPrompt,
    allowedTools: ["Task"],
    permissionMode: "bypassPermissions",
    agents: {
      "tiktok-sourcer": {
        description:
          "Finds TikTok creators via Apify scraping and web research. Use for TikTok creator discovery. Saves results to files/raw_creators/tiktok.json",
        tools: ["Bash", "WebSearch", "Write"],
        prompt: sourcerPrompt,
        model: "haiku",
      },
      "instagram-sourcer": {
        description:
          "Finds Instagram creators via Apify hashtag scraping, profile enrichment, and web research. Use for Instagram creator discovery. Saves results to files/raw_creators/instagram.json",
        tools: ["Bash", "WebSearch", "Write"],
        prompt: sourcerPrompt,
        model: "haiku",
      },
      "web-researcher": {
        description:
          "Finds creators through web research — top creator lists, competitor partnerships, niche community recommendations. Saves results to files/raw_creators/web_research.json",
        tools: ["WebSearch", "WebFetch", "Write"],
        prompt: sourcerPrompt,
        model: "haiku",
      },
      "profile-analyzer": {
        description:
          "Deep-analyzes creator profiles by visiting their pages and evaluating content, aesthetic, audience, and brand partnerships. Reads from files/raw_creators/ and writes to files/analyzed_creators/",
        tools: ["Read", "Glob", "WebFetch", "Write"],
        prompt: analyzerPrompt,
        model: "sonnet",
      },
      "report-writer": {
        description:
          "Creates the final scored report with rankings, reasoning, and personalized outreach DMs. Reads from files/analyzed_creators/ and writes to files/reports/",
        tools: ["Read", "Glob", "Write", "Bash"],
        prompt: reporterPrompt,
        model: "sonnet",
      },
    },
  },
})) {
  // Print assistant text messages
  if ("type" in message) {
    const msg = message as Record<string, unknown>;
    if (msg.type === "assistant" && typeof msg.message === "string") {
      process.stdout.write(msg.message);
    }
    if (msg.type === "result" && typeof msg.result === "string") {
      console.log("\n" + msg.result);
    }
  }
}

console.log("\n" + "=".repeat(50));
console.log("  Done. Check files/reports/ for output.");
console.log("=".repeat(50) + "\n");
