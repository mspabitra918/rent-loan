/** Lists everything that still has to be supplied before the site goes live. */
import { site } from "../src/config/site";

const missing: string[] = [];

function walk(value: unknown, path: string) {
  if (typeof value === "string") {
    if (/\[[^\]]+\]/.test(value)) missing.push(`${path}: ${value}`);
  } else if (value === null) {
    missing.push(`${path}: not set`);
  } else if (Array.isArray(value)) {
    if (value.length === 0) missing.push(`${path}: empty`);
    value.forEach((item, i) => walk(item, `${path}[${i}]`));
  } else if (typeof value === "object") {
    for (const [key, child] of Object.entries(value as object)) walk(child, `${path}.${key}`);
  }
}

async function checkStates() {
  const backend = process.env.BACKEND_URL;
  if (!backend) {
    console.log("Set BACKEND_URL to also check that at least one state is served.\n");
    return;
  }
  try {
    const response = await fetch(`${backend.replace(/\/$/, "")}/api/public/config`);
    const config = (await response.json()) as { states: { served: boolean }[] };
    if (!config.states.some((state) => state.served)) {
      missing.push("States served: none are turned on in the admin panel");
    }
  } catch {
    missing.push(`States served: could not read them from ${backend}`);
  }
}

async function main() {
  walk(site, "site");
  if (!site.legalApproved) missing.push("site.legalApproved: legal has not approved the wording");
  await checkStates();

  if (missing.length === 0) {
    console.log("Nothing is missing. Ready to launch.");
    return;
  }
  console.log(`${missing.length} items still to supply:\n`);
  for (const item of missing) console.log(`  ${item}`);
  process.exitCode = 1;
}

void main();
