#!/usr/bin/env bun

import { parseArgs } from "./parseArgs.js";
// import { promptInit } from "./prompt.js";
import { validateBunVersion } from "./services/validateNodeVersion.js";
import { run } from "@stricli/core";
import { setVersionToPackageJSON } from "./services/version.js";
import { validateSteamCMD } from "./services/steamworkshop.js";


await main();

async function main() {
  validateBunVersion();
  // promptInit();
  const app = parseArgs();
  await run(app, process.argv.slice(2), { process })
}
