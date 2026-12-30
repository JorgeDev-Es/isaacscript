import { spawn } from "bun";

/**
 * Runs an executable.
 * @param command The command to run.
 * @returns True if the command was run successfully, false otherwise.
 */
export async function runExecutable(command: string, args?: string[], verbose: boolean): Promise<boolean> {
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
