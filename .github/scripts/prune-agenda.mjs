import { readFile, writeFile } from "node:fs/promises";

const contentPath = new URL("../../src/data/content.json", import.meta.url);
const today = process.env.PRUNE_AS_OF || new Date().toISOString().slice(0, 10);
const dryRun = process.argv.includes("--dry-run");

if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) {
  throw new Error("PRUNE_AS_OF must use YYYY-MM-DD format.");
}

const cutoff = new Date(`${today}T00:00:00.000Z`);
cutoff.setUTCDate(cutoff.getUTCDate() - 7);
const cutoffDate = cutoff.toISOString().slice(0, 10);

const content = JSON.parse(await readFile(contentPath, "utf8"));
const agenda = content.agenda;

if (!agenda || typeof agenda !== "object") {
  throw new Error("The agenda section is missing from content.json.");
}

function pruneList(owner, key, label, dateForItem = (item) => item?.datum) {
  if (!Array.isArray(owner?.[key])) return 0;

  const original = owner[key];
  owner[key] = original.filter((item) => {
    const date = dateForItem(item);
    return typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date >= cutoffDate;
  });

  const removed = original.length - owner[key].length;
  if (removed > 0) console.log(`${label}: removed ${removed} expired item(s).`);
  return removed;
}

const removed =
  pruneList(agenda, "losse_activiteiten", "Losse activiteiten") +
  pruneList(agenda.beweegspreekuur, "afspraken", "Beweegspreekuur-afspraken") +
  pruneList(agenda.gezonde_ontmoeting, "afspraken", "Gezonde Ontmoeting-bijeenkomsten") +
  pruneList(agenda.diabetes_spreekuur, "afspraken", "Diabetes spreekuur-afspraken") +
  pruneList(agenda, "afwijkingen", "Eenmalige wijzigingen", (item) => item?.nieuwe_datum || item?.datum);

if (removed === 0) {
  console.log(`No agenda items to remove (cutoff: ${cutoffDate}).`);
} else if (dryRun) {
  console.log(`Dry run: ${removed} item(s) would be removed.`);
} else {
  await writeFile(contentPath, `${JSON.stringify(content, null, 2)}\n`);
}