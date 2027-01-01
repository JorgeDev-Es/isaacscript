import { spawn, $ } from "bun";

export interface ShellResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

/**
 * Runs a shell command.
 * @param command The command to run.
 * @param verbose Whether to run the command in verbose mode.
 * @returns True if the command was run successfully, false otherwise.
 */
export async function runShell(command: string, args?: string[], quiet: boolean = false, verbose: boolean = false): Promise<ShellResult> {
  let result: any

  if (verbose && args) {
    args = args.concat("--verbose")
  }

  result = quiet ? await $`${command} ${args ?? []}`.nothrow().quiet() : await $`${command} ${args ?? []}`.nothrow()
  return {
    exitCode: result.exitCode,
    stdout: result.stdout.toString(),
    stderr: result.stderr.toString()
  }
}