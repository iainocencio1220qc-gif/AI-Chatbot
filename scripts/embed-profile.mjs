import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const profilePath = join(root, "Ivan_Inocencio_Personal_Profile.md");
const outPath = join(root, "worker", "src", "profile.js");

const content = readFileSync(profilePath, "utf-8");
const escaped = content.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
writeFileSync(outPath, `// Auto-generated from Ivan_Inocencio_Personal_Profile.md - do not edit\nconst PROFILE = \`${escaped}\`;\nexport default PROFILE;\n`, "utf-8");
console.log("Embedded profile into worker/src/profile.js");
