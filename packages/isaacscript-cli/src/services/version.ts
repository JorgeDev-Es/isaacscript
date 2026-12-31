import { cwd } from "node:process";
import { setVersionInMetadataXML } from "./metadata.js";
import { publishCommandOptions } from "../interfaces/commandsObjects.js";
import { file } from "bun";

interface PackageJson {
  version?: string;
  [key: string]: unknown;
}

const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;

export function validateVersionFormat(version: string) {
  if (!SEMVER_REGEX.test(version)) {
    throw new Error(`Version doesn\'t have a valid format. It should be in the format "x.y.z" but it is "${version}".`);
  }

  return version;
}

export async function getVersionFromPackageJSON() {
  const file = Bun.file(cwd() + '/package.json');
  const json: PackageJson = await file.json();

  if (typeof json.version !== "string") {
    throw new Error('package.json doesn\'t have a version property.');
  }

  if (!SEMVER_REGEX.test(json.version)) {
    throw new Error(`package.json doesn\'t have a valid version property. It should be in the format "x.y.z" but it is "${json.version}".`);
  }

  const version: string = json.version
  return version
}

export async function setVersionToPackageJSON(version: string, dryRun: boolean = false, verbose: boolean = false) {
  if (typeof version !== "string") {
    throw new Error('Version used to set is not a string.');
  }

  validateVersionFormat(version)

  const file = Bun.file(cwd() + '/package.json');
  const json: PackageJson = await file.json();

  if (typeof json.version !== "string") {
    throw new Error('package.json doesn\'t have a version property.');
  }

  json.version = version;

  if (!dryRun) {
    await Bun.write(file, JSON.stringify(json, null, 2));
  } else {
    console.log(`[Dry Run]: Package.json would be updated to version ${version}`)
  }
}

export async function incrementVersion(major: boolean, minor: boolean, dryRun: boolean = false, verbose: boolean = false) {
  const version = await getVersionFromPackageJSON()
  const [majorNum, minorNum, patchNum] = version.split(".").map(Number) as [number, number, number];

  let newVersion: string;
  if (major) {
    newVersion = `${majorNum + 1}.0.0`;
  } else if (minor) {
    newVersion = `${majorNum}.${minorNum + 1}.0`;
  } else {
    newVersion = `${majorNum}.${minorNum}.${patchNum + 1}`;
  }

  await setVersion(newVersion, dryRun)
}

/**
 * Set the version to the package.json and update the version in the metadata.xml file.
 * @param forceVersion
 */
export async function setVersion(forceVersion: string, dryRun: boolean = false, verbose: boolean = false) {
  await setVersionToPackageJSON(forceVersion, dryRun, verbose)
  await setVersionInMetadataXML(forceVersion, dryRun, verbose)
}
