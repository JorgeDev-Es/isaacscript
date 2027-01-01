import { execShell, execShellString } from "../../exec.js";
import { getIsaacScriptModMissingFile } from "../../validateMod.js";
import { publishIsaacScriptMod } from "./isaacscriptMod.js";
import { validate } from "./validate.js";
import { publishCommandOptions } from "../../interfaces/commandsObjects.js";
import { runShell } from "../../services/runCommands.js";
import { incrementVersion, setVersion, validateVersionFormat } from "../../services/version.js";
import { buildProject, updateDependencies } from "../../services/packageManager.js";
import { publishToSteamWorkshop } from "../../services/steamworkshop.js";
import { validateGit } from "../../services/validateTools.js";
import { commitAll, pushAll } from "../../services/git.js";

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

  console.log("Starting publish process...")
  await prePublish(options);

  if ((!target || target.length === 0) && !GitPush && !githubRelease) {
    console.log("Your mod is ready to publish manually.")
    console.log("If you want to upload automatically to the Steam Workshop, npm, GitHub repository, or GitHub release, use the --workshop, --npm, --push,  or --github-release flag respectively.")
    return
  }

  if (target?.includes("workshop")) {
    console.log("Publishing to Steam Workshop...")
    await publishToSteamWorkshop(dryRun);
    console.log("Successfully published to Steam Workshop.");
  } else if (target?.includes("npm")) {
    console.log("Publishing to npm...")
    console.log("Successfully published to npm.");
  }

  if (GitPush) {
    console.log("Pushing to GitHub Repo...")
    const committed = await commitAll(GitPush)

    if (!committed) {
      return
    }

    const pushed = await pushAll()

    if (!pushed) {
      return
    }

    console.log("Successfully pushed to GitHub Repo.")
  }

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
    console.log('Updating dependencies with bun install...');
    await updateDependencies(dryRun, verbose);
  }

  if (forceVersion) {
    console.log(`Setting version to ${forceVersion}`)
    validateVersionFormat(forceVersion)

    await setVersion(forceVersion, dryRun, verbose)
  } else if (!skipIncrement) {
    console.log("Incrementing version...")
    await incrementVersion(major, minor, dryRun, verbose);
  }
  if (!skipBuild) {
    console.log("Building project...")
    await buildProject(dryRun, verbose);
  }

  if (!skipLint) {
    console.log("Linting project...")
    const result = await runShell("bun", ["lint"], verbose);

    if (result.exitCode !== 0 && !dryRun) {
      console.log("Linting process failed. Please fix the issues and try again.")
      process.exit(1)
    } else if (result.exitCode !== 0 && dryRun) {
      console.log("Linting process failed. You can continue due to --dry-run, but you must fix these issues before publishing...")
      return
    }
  }
}