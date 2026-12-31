import { parseSemanticVersion } from "complete-common";
import { styleText } from "node:util";

// 1.5.0 is the minimum version that supports bun compile.
const REQUIRED_BUN_MAJOR_VERSION = 1;
const REQUIRED_BUN_MINOR_VERSION = 5;

export function validateBunVersion(): void {
  const { version } = process;

  const semanticVersion = parseSemanticVersion(version);
  if (semanticVersion === undefined) {
    throw new Error(`Failed to parse the Bun version: ${version}`);
  }

  const { majorVersion, minorVersion } = semanticVersion;
  if (majorVersion > REQUIRED_BUN_MAJOR_VERSION) {
    return;
  }

  if (
    majorVersion === REQUIRED_BUN_MAJOR_VERSION
    && minorVersion >= REQUIRED_BUN_MINOR_VERSION
  ) {
    return;
  }

  console.error(`Your Bun version is: ${styleText('red', version)}`);
  console.error(
    `IsaacScript requires a Bun version of ${styleText(
      'red', `${REQUIRED_BUN_MAJOR_VERSION}.${REQUIRED_BUN_MINOR_VERSION}.0`,
    )} or greater.`,
  );
  console.error(
    `Please upgrade your version of Bun before using IsaacScript.`,
  );
  process.exit(1);
}
