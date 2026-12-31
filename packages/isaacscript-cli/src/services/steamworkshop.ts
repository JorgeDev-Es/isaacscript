import { METADATA_XML_PATH } from "../constants.js";
import { getModIdFromMetadataXML } from "./metadata.js";
import { runShell } from "./runCommands.js";

export function validateSteamCMD(): boolean {
  const steamcmdPath = Bun.which("steamcmd")

  if (!steamcmdPath) {
    console.error("SteamCMD not found")
    return false;
  }

  return true
}

export async function publishToSteamWorkshop(dryRun: boolean) {
  const steamCMDexists = validateSteamCMD()

  if (!steamCMDexists) {
    console.error("SteamCMD is needed to publish to the Steam Workshop.\nIf you don't have it, you need to upload your mod manually with the Isaac Mod Uploader.")
    return
  }

  console.log("Publishing to Steam Workshop...")

  const modId = await getModIdFromMetadataXML()

  if (modId === null) {
    console.log(`Mod ID was not found in ${METADATA_XML_PATH}.\nYou need to add your Mod ID to the ${METADATA_XML_PATH} file to update your mod on the Steam Workshop.\nDo you want to create a new mod on the Steam Workshop?`)
    const answer = prompt("Y/N")

    if (answer?.toLowerCase() === "y") {
      await firstTimePublishOnSteamWorkshop(dryRun)
    } else {
      console.log("You need to add your Mod ID to the file to update your mod on the Steam Workshop.")
    }
    return
  }

  console.log(`Found mod ID: ${modId} in ${METADATA_XML_PATH}.`)
  await updateModOnSteamWorkshop(modId, dryRun)
}

async function updateModOnSteamWorkshop(modId: string, dryRun: boolean) {
  const updatePublishVdf = `"workshopItem"\n{\n\t"appid" "250900"\n\t"publishedfileid" "${modId}"\n}`

  if (!dryRun) {
    await runShell(`steamcmd +login anonymous +workshop_publish "${updatePublishVdf}" +quit`)
  } else {
    console.log(`[Dry run] SteamCMD would be used to update the mod ${modId} on the Steam Workshop.`)
  }
}

async function firstTimePublishOnSteamWorkshop(dryRun: boolean) {
  const firstTimePublishVdf = `"workshopItem"\n{\n\t"appid" "250900"\n\t"publishedfileid" "0"\n\t"visibility" "0"\n}`

  if (!dryRun) {
    await runShell(`steamcmd +login anonymous +workshop_publish "${firstTimePublishVdf}" +quit`)
  } else {
    console.log("[Dry run] SteamCMD would be used to publish the mod to the Steam Workshop.")
  }
}