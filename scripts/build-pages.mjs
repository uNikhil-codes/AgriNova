import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
if (!process.env.VITE_API_ORIGIN) {
  throw new Error(
    "Set VITE_API_ORIGIN to your public HTTPS FastAPI server. GitHub Pages cannot run the backend.",
  );
}
const origin = new URL(process.env.VITE_API_ORIGIN);
if (
  origin.protocol !== "https:" ||
  ["localhost", "127.0.0.1"].includes(origin.hostname)
)
  throw new Error("The public website needs an HTTPS backend, not localhost.");
execFileSync("npm", ["run", "build"], {
  cwd: root + "frontend",
  stdio: "inherit",
  env: { ...process.env, VITE_BASE_PATH: "/AgriNova/" },
});
mkdirSync(root + "docs", { recursive: true });
// Only replace generated site files; retain project documentation.
for (const name of ["assets", "images", "fonts"])
  rmSync(root + "docs/" + name, { recursive: true, force: true });
cpSync(root + "frontend/dist", root + "docs", { recursive: true });
writeFileSync(root + "docs/.nojekyll", "");
console.log(
  "Pages artifact ready in docs/. Enable Pages in GitHub settings for the current branch, /docs.",
);
