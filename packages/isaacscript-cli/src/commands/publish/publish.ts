/* eslint-disable unicorn/no-unreadable-new-expression */

import type { PackageManager } from "complete-node";
import {
  fatalError,
  getPackageJSONField,
  getPackageJSONVersion,
  getPackageManagerInstallCommand,
  isFile,
  readFile,
  updatePackageJSONDependencies,
  writeFile,
} from "complete-node";
import { execShell, execShellString } from "../../exec.js";
import { getIsaacScriptModMissingFile } from "../../validateMod.js";
import { publishIsaacScriptMod } from "./isaacscriptMod.js";
import { validate } from "./validate.js";
import { publishCommandOptions } from "../../interfaces/commandsObjects.js";
import { runShell } from "../../services/runCommands.js";
import { incrementVersion, setVersion, validateVersionFormat } from "../../services/version.js";
import { buildProject, updateDependencies } from "../../services/packageManager.js";
import { publishToSteamWorkshop } from "../../services/steamworkshop.js";

// export const publishCommand = new Command()
//   .command("publish")
//   .description("Bump the version & publish a new release.")
//   .allowExcessArguments(false) // By default, Commander.js will allow extra positional arguments.
//   .helpOption("-h, --help", "Display the list of options for this command.")
//   .option("--major", "Perform a major version bump.", false)
//   .option("--minor", "Perform a minor version bump.", false)
//   .option("--patch", "Perform a patch version bump.", false)
//   .option("--skip-increment", "Skip incrementing the version number.", false)
//   .option(
//     "--version <version>",
//     "Specify the version number instead of incrementing it.",
//   )
//   .option(
//     "--dry-run",
//     "Skip committing/uploading & perform a Git reset afterward.",
//     false,
//   )
//   .option("--skip-update", "Skip updating the npm dependencies.", false)
//   .option("--skip-lint", "Skip linting before publishing.", false)
//   .option("-v, --verbose", "Enable verbose output.", false)
//   .action(async (options) => {
//     await publish(options);
//   });

/**
 * Bump the version & publish a new release.
 */
export default async function publish(options: publishCommandOptions) {
  const { dryRun, forceVersion, target, gitPush: GitPush, pushAndRelease: githubRelease, verbose } = options

  await prePublish(options);

  if (!target || target.length === 0 && !GitPush && !githubRelease) {
    console.log("Your mod is ready to publish manually.")
    console.log("If you want to upload automatically to the Steam Workshop, npm, GitHub repository, or GitHub release, use the --workshop, --npm, --push,  or --github-release flag respectively.")
    return
  }

  if (target.includes("workshop")) {
    publishToSteamWorkshop(dryRun);
  } else if (target.includes("npm")) {

  }

  if (GitPush) { }

  if (githubRelease) {

  }
}

/**
 * Before uploading the project, we want to update dependencies, increment the version, and perform
 * some other steps.
 */
async function prePublish(options: publishCommandOptions) {
  const { dryRun, verbose, updateDeps, skipIncrement, skipBuild, skipLint, major, minor, forceVersion } = options;

  if (updateDeps) {
    await updateDependencies(dryRun, verbose);
  }

  if (forceVersion) {
    validateVersionFormat(forceVersion)

    await setVersion(forceVersion)
  } else if (!skipIncrement) {
    await incrementVersion(verbose, major, minor);
  }
  if (!skipBuild) {
    await buildProject(dryRun, verbose);
  }

  if (!skipLint) {
    runShell("bun lint", verbose);
  }
}

function tryRunNPMScript(scriptName: string, verbose: boolean) {
  console.log(`Running: ${scriptName}`);
  const { exitStatus, stdout } = execShell(
    "npm",
    ["run", scriptName],
    verbose,
    true,
  );

  if (exitStatus !== 0) {
    execShellString("git reset --hard", verbose); // Revert the version changes.
    fatalError(`Failed to run "${scriptName}":`, stdout);
  }
}

async function publishTypeScriptProject(dryRun: boolean, verbose: boolean) {
  const projectName = await getPackageJSONField(undefined, "name");
  const version = await getPackageJSONVersion(undefined);

  if (dryRun) {
    execShellString("git reset --hard", verbose); // Revert the version changes.
  } else {
    const releaseGitCommitMessage = getReleaseGitCommitMessage(version);
    gitCommitAllAndPush(releaseGitCommitMessage, verbose);

    // - The "--access=public" flag is only technically needed for the first publish (unless the
    //   package is a scoped package), but it is saved here for posterity.
    // - The "--ignore-scripts" flag is needed since the "npm publish" command will run the
    //   "publish" script in the "package.json" file, causing an infinite loop.
    execShellString("npm publish --access=public --ignore-scripts", verbose);
  }

  const dryRunSuffix = dryRun ? " (dry-run)" : "";
  console.log(
    `Published ${projectName} version ${version} successfully${dryRunSuffix}.`,
  );
}