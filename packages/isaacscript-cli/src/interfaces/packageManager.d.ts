export interface PackageManagerOptions {
  forceName: string;
  skipGit: boolean;
  skipInstall: boolean;
  useCurrentDirectory: boolean;
  customDirectory?: string;
  verbose: boolean;
  vscode: boolean;
  yes: boolean;
}