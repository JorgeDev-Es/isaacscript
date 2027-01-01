import { file } from "bun";

interface IsaacScriptJson {
  steamUserName?: string;
  [key: string]: unknown;
}

export async function getSteamUserNameFromConfig(): Promise<string | null> {
  const configFile = file(`${process.cwd()}/isaacscript.json`)

  if (!configFile.exists()) {
    return null
  }

  const configJson: IsaacScriptJson = await configFile.json()

  if (!configJson.steamUserName) {
    return null
  }

  return configJson.steamUserName
}