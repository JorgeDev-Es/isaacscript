export interface publishCommandOptions {
  /** Override the project or package name validation. */
  forceName: string;
  /** Update dependencies before publishing. */
  updateDeps: boolean;
  /** Skip incrementing the version number. */
  skipIncrement: boolean;
  /** Skip running the build script. */
  skipBuild: boolean;
  /** Skip running the lint script. */
  skipLint: boolean;
  /** Show detailed output from the CLI and invoked tools. */
  verbose: boolean;
  /** Simulate the command without making permanent or external changes. */
  dryRun: boolean;
  /** Set a specific version instead of incrementing it. */
  forceVersion?: string;
  /** Perform a major version bump (e.g. 1.2.3 -> 2.0.0). */
  major: boolean;
  /** Perform a minor version bump (e.g. 1.2.3 -> 1.3.0). */
  minor: boolean;
  /** Target audience for the mod.*/
  target?: 'workshop' | 'npm';
  /** Commit/tag changes and push them to the Git remote. */
  gitPush: boolean;
  /** Create a GitHub Release using the GitHub CLI (`gh`). */
  pushAndRelease: boolean;
}