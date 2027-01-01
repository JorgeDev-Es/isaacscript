/* eslint-disable unicorn/no-unreadable-new-expression */

// Other potential args libraries:
// - util.parseArgs [X]
//   - https://nodejs.org/api/util.html#utilparseargsconfig
//   - Too bare bones; does not support numbers.
// - commander (25.4K stars)
//   - https://github.com/tj/commander.js
//   - Has good TypeScript support with "@commander-js/extra-typings".
// - yargs [X] (10.7K stars)
//   - https://github.com/yargs/yargs
//   - Sucks in TypeScript.
//   - "commander" allows for more module command building.
// - cac (2.7K stars)
//   - https://github.com/cacjs/cac
//   - Last release in 2022.
// - arg [X] (1.2K stars)
//   - https://github.com/vercel/arg
//   - Does not support commands (i.e. positional arguments).
// - clipanion (1.1K stars)
//   - https://github.com/arcanis/clipanion
//   - Written in TypeScript.
//   - Used by Yarn.
//   - Class-based.
// - mri [X] (638 stars)
//   - https://github.com/lukeed/mri
//   - Written in JavaScript, no types.
// - cmd-ts (193 stars)
//   - https://github.com/Schniz/cmd-ts
//   - Written in TypeScript.
//   - Last release in 2023.

import { buildChoiceParser, buildCommand, buildApplication, Application, buildRouteMap, CommandContext, StricliIntegration, version } from "@stricli/core";
// import { checkCommand } from "./commands/check/check.js";
// import { copyCommand } from "./commands/copy/copy.js";
// import { initCommand } from "./commands/init/init.js";
// import { monitorCommand } from "./commands/monitor/monitor.js";
// import { nukeCommand } from "./commands/nuke/nuke.js";
// import { updateCommand } from "./commands/update/update.js";

/**
 * Parses the command line arguments using stricli.
 * @returns The parsed command line arguments.
 */
export function parseArgs(): Application<CommandContext> {
  // const program = new Command()
  //   .name("isaacscript")
  //   .description(`${PROJECT_DESCRIPTION}.`)
  //   .version(PROJECT_VERSION, "-V, --version", "Output the version number.")
  //   .helpOption("-h, --help", "Display the list of commands and options.")
  //   .helpCommand(false)
  //   .allowExcessArguments(false) // By default, Commander.js will allow extra positional arguments.
  //   .addCommand(monitorCommand, { isDefault: true })
  //   .addCommand(checkCommand)
  //   .addCommand(copyCommand)
  //   .addCommand(initCommand)
  //   .addCommand(nukeCommand)
  //   .addCommand(publishCommand)
  //   .addCommand(updateCommand)
  //   .hook("postAction", (_thisCommand, actionCommand) => {
  //     if (actionCommand.name() !== "monitor") {
  //       process.exit();
  //     }
  //   });

  /**
   * Parse and validate the command line arguments for publish command
   */
  const publishCommand = buildCommand({
    loader: async () => import("./commands/publish/publish.js"),
    docs: {
      brief: "Bump the version & publish a new release.",
      fullDescription: "Bump the version & publish a new release.\nThis command handles the entire release process, including version incrementing, Git operations, and publishing to the registry.\nIf --major or --minor are not specified, the version will be incremented by patch in a x.y.z format."
    },
    parameters: {
      flags: {
        forceName: {
          kind: "parsed",
          parse: String,
          brief: "Force a specific project name.",
          default: "",
        },
        updateDeps: {
          kind: "boolean",
          brief: "Update dependencies before publishing.",
          default: false,
        },
        skipIncrement: {
          kind: "boolean",
          brief: "Skip incrementing the version number.",
          default: false,
        },
        skipBuild: {
          kind: "boolean",
          brief: "Skip building the project.",
          default: false,
        },
        skipLint: {
          kind: "boolean",
          brief: "Skip linting the project.",
          default: false,
        },
        verbose: {
          kind: "boolean",
          brief: "Enable verbose output.",
          default: false,
        },
        dryRun: {
          kind: "boolean",
          brief: "Skip committing/uploading & perform a Git reset afterward.",
          default: false,
        },
        major: {
          kind: "boolean",
          brief: "Increment the major version number.",
          default: false,
        },
        minor: {
          kind: "boolean",
          brief: "Increment the minor version number.",
          default: false,
        },
        forceVersion: {
          kind: "parsed",
          parse: String,
          brief: "Force a specific version number.",
          optional: true,
        },
        target: {
          kind: "parsed",
          parse: buildChoiceParser(["workshop", "npm"] as const),
          brief: "Where to publish the project: 'workshop' (Steam Workshop via SteamCMD) or 'npm'.",
          optional: true,
        },
        gitPush: {
          kind: "parsed",
          brief: "Commit/tag changes and push them to the Git remote. Commit message is needed.",
          parse: String,
          default: "",
        },
        pushAndRelease: {
          kind: "boolean",
          brief: "Commit/tag changes, push to the Git remote, and create a GitHub Release.",
          default: false,
        },
      },
      aliases: {
        v: "verbose",
      },
    },
  });

  const rootMap = buildRouteMap({
    routes: {
      publish: publishCommand
    },
    defaultCommand: undefined,
    docs: {
      brief: ''
    }
  })

  const integration: StricliIntegration<CommandContext> = version({ info: { currentVersion: "1.0.0" }, brief: '' })
  const application = buildApplication(rootMap, {
    name: "isaacscript",
  });

  return application
}
