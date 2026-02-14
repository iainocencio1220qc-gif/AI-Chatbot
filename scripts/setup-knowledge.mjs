/**
 * Optional: Create an OpenAI Vector Store and Assistant using Ivan's profile.
 * Run once, then set OPENAI_ASSISTANT_ID in your env to use Assistants API (RAG) instead of system-message context.
 *
 * Usage: OPENAI_API_KEY=sk-... node scripts/setup-knowledge.mjs
 */

import OpenAI from "openai";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const profilePath = join(root, "Ivan_Inocencio_Personal_Profile.md");

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("Set OPENAI_API_KEY to run this script.");
  process.exit(1);
}

const openai = new OpenAI({ apiKey });

async function main() {
  console.log("Uploading profile file...");
  const file = await openai.files.create({
    file: new File([readFileSync(profilePath, "utf-8")], "Ivan_Inocencio_Personal_Profile.md", {
      type: "text/markdown",
    }),
    purpose: "assistants",
  });

  console.log("Creating vector store...");
  const vectorStore = await openai.beta.vectorStores.create({
    name: "ivan-inocencio-profile",
    file_ids: [file.id],
  });

  console.log("Creating assistant...");
  const assistant = await openai.beta.assistants.create({
    name: "Ivan Inocencio knowledge assistant",
    instructions: `You are a helpful AI. Use the attached knowledge base to answer questions about Ivan Inocencio. For other topics, chat normally.`,
    model: "gpt-4o-mini",
    tools: [{ type: "file_search" }],
    tool_resources: {
      file_search: { vector_store_ids: [vectorStore.id] },
    },
  });

  console.log("\nDone. Add this to your environment:\n");
  console.log("  OPENAI_ASSISTANT_ID=" + assistant.id);
  console.log("\nOptional: Use this Assistant ID in a future Assistants API integration for RAG.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
