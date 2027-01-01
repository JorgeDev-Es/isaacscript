import { build } from "bun";
import { publishCommandOptions } from "../interfaces/commandsObjects.js";
import { runShell } from "./runCommands.js";

export async function updateDependencies(
  dryRun: boolean,
  verbose: boolean,
) {

  if (!dryRun) {
    const result = await runShell("bun", ["update", "--latest"], verbose)
    console.log(result.exitCode === 0 ? result.stderr : result.stdout)
  } else {
    console.log("[Dry-run] `bun update --latest`...")
    const result = await runShell("bun", ["update", "--latest", "--dry-run"], verbose)
  }
}

export async function buildProject(dryRun: boolean, verbose: boolean) {
  if (dryRun) {
    console.log("[Dry-run] `bun run build`...")
    return;
  }

  runShell("bun", ["run", "build"], verbose)
}