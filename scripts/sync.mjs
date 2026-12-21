import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../", import.meta.url));

function git(args, capture = false) {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["inherit", capture ? "pipe" : "inherit", "inherit"],
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`git ${args[0]} is mislukt.`);
  return result.stdout;
}

try {
  if (git(["rev-parse", "--show-prefix"], true).trim()) {
    throw new Error("Open de projectmap als een eigen Git-checkout. Gebruik de Git-bundel als je de losse ZIP hebt.");
  }
  const branch = git(["symbolic-ref", "--quiet", "HEAD"], true).trim();
  if (git(["status", "--porcelain"], true).trim()) {
    throw new Error("Sla je lokale wijzigingen eerst op in een commit of stash en voer npm run sync opnieuw uit.");
  }

  git(["fetch", "origin"]);
  const upstream = git(["for-each-ref", "--format=%(upstream)", branch], true).trim();
  const main = "refs/remotes/origin/main";
  const merge = ["merge", "--no-edit", "--no-autostash", "--no-overwrite-ignore"];
  if (upstream.startsWith("refs/remotes/origin/") && upstream !== main) {
    git([...merge, upstream]);
  }
  git([...merge, main]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
