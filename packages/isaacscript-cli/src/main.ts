#!/usr/bin/env bun

import { $ } from "bun";
import { parseArgs } from "./parseArgs.js";
import { runShell } from "./services/runCommands.js";
// import { promptInit } from "./prompt.js";
import { validateBunVersion } from "./services/validateTools.js";
import { run } from "@stricli/core";

await main();

async function main() {
  validateBunVersion();
  // // promptInit();
  const app = parseArgs();
  await run(app, process.argv.slice(2), { process })
}
