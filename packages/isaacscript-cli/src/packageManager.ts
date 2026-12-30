import chalk from "chalk";
import {
  PackageManager,
  commandExists,
  fatalError,
  getPackageManagerLockFileName,
  getPackageManagersForProject,
} from "complete-node";
import { CWD } from "./constants.js";
import type { PackageManagerOptions } from "./interfaces/packageManager.d.ts";

export const PACKAGE_MANAGER_USED_FOR_ISAACSCRIPT = PackageManager.bun;

export async function getPackageManagerUsedForNewProject(
  options: PackageManagerOptions,
): Promise<PackageManager> {
  const packageManagerFromOptions = await getPackageManagerFromOptions(options);
  if (packageManagerFromOptions !== undefined) {
    return packageManagerFromOptions;
  }
}

export async function getPackageManagerUsedForExistingProject(): Promise<PackageManager> {
  const packageManagers = await getPackageManagersForProject(CWD);
  if (packageManagers.length > 1) {
    const packageManagerLockFileNames = packageManagers
      .map((packageManager) => getPackageManagerLockFileName(packageManager))
      .map((packageManagerLockFileName) => `"${packageManagerLockFileName}"`)
      .join(" & ");
    fatalError(
      `Multiple different kinds of package manager lock files were found (${packageManagerLockFileNames}). You should delete the ones that you are not using so that this program can correctly detect your package manager.`,
    );
  }

  const packageManager = packageManagers[0];
  if (packageManager !== undefined) {
    return packageManager;
  }

  return getDefaultPackageManager();
}

async function getPackageManagerFromOptions(options: PackageManagerOptions) {
  if (PackageManager.npm) {
    const npmExists = await commandExists("npm");
    if (!npmExists) {
      fatalError(
        `You specified the "--npm" option, but "${chalk.green(
          "npm",
        )}" does not seem to be a valid command.`,
      );
    }

    return PackageManager.npm;
  }

  if (PackageManager.yarn) {
    const yarnExists = await commandExists("yarn");
    if (!yarnExists) {
      fatalError(
        `You specified the "--yarn" option, but "${chalk.green(
          "yarn",
        )}" does not seem to be a valid command.`,
      );
    }

    return PackageManager.yarn;
  }

  if (PackageManager.pnpm) {
    const pnpmExists = await commandExists("pnpm");
    if (!pnpmExists) {
      fatalError(
        `You specified the "--pnpm" option, but "${chalk.green(
          "pnpm",
        )}" does not seem to be a valid command.`,
      );
    }

    return PackageManager.pnpm;
  }

  if (PackageManager.bun) {
    const bunExists = await commandExists("bun");
    if (!bunExists) {
      fatalError(
        `You specified the "--bun" option, but "${chalk.green(
          "bun",
        )}" does not seem to be a valid command.`,
      );
    }

    return PackageManager.bun;
  }
}
