import { spawn, $ } from "bun";


/**
 * Runs an executable.
 * @param command The command to run.
 * @returns True if the command was run successfully, false otherwise.
 */
export async function runExecutable(command: string, args?: string[], verbose: boolean = false): Promise<boolean> {
  console.log(`Running ${command} ${args?.join(" ")}...`)

  if (verbose) {

  } else {
    const child = spawn({
      cmd: [command, ...(args ?? [])],
      stdout: process.stdout,
      stderr: process.stderr,
    })
  }
  return false
}

/**
 * Runs a shell command.
 * @param command The command to run.
 * @param verbose Whether to run the command in verbose mode.
 * @returns True if the command was run successfully, false otherwise.
 */
export async function runShell(command: string, showError: boolean = true, verbose: boolean = false): Promise<boolean> {
  try {
    const result = verbose ? await $`${command} --verbose` : await $`${command}`
    return result.exitCode === 0;
  } catch (error: any) {
    if (showError) {
      console.error(error.message)
    }
    return false;
  }
}