import { build } from "bun";
import { publishCommandOptions } from "../interfaces/commandsObjects.js";
import { runShell } from "./runCommands.js";

export async function updateDependencies(
  dryRun: boolean,
  verbose: boolean,
) {

  if (dryRun) {
    console.log("Dry-running `bun update --latest`...")
    runShell("bun update --latest --dry-run", false)
    return;
  }

  console.log('Updating dependencies with bun install...');
  runShell("bun update --latest", verbose)
}

export async function buildProject(dryRun: boolean, verbose: boolean) {
  if (dryRun) {
    console.log("Dry-running `bun run build`...")
    await build({
      entrypoints: ["src/main.ts"]
    })
    return;
  }

  runShell("bun run build", verbose)
}