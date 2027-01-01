import { file } from "bun";
import { METADATA_XML_PATH, MOD_SOURCE_PATH } from "../constants.js";
import { getModDescriptionFromMetadataXML, getModIdFromMetadataXML, getModNameFromMetadataXML, setModIdInMetadataXML } from "./metadata.js";
import { runShell } from "./runCommands.js";
import { getSteamUserNameFromConfig } from "./configuration.js";
import { validateSteamCMD } from "./validateTools.js";


async function validateSteamCMDLogin(): Promise<boolean> {
  const NOT_LOGGED_ON_REGEX = /ERROR! Not logged on\./;

  const steamUserName = await getSteamUserNameFromConfig()

  if (steamUserName === null) {
    console.error("You need to be logged in to SteamCMD to publish a mod.")
    console.log("Run 'steamcmd +login' to log in to SteamCMD.")
    return false
  }

  const result = await runShell(`steamcmd`, ["+login", steamUserName, "+workshop_build_item", '"."', "+quit"], true)

  return !NOT_LOGGED_ON_REGEX.test(result.stderr)
}

export async function publishToSteamWorkshop(dryRun: boolean) {
  const steamCMD = validateSteamCMD()

  if (!steamCMD) {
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
  const modName = await getModNameFromMetadataXML()
  const description = await getModDescriptionFromMetadataXML()

  const updatePublishVdf = `"workshopItem"\n{\n\t"appid" "250900"\n\t"publishedfileid" "${modId}"\n\t"contentfolder" "${MOD_SOURCE_PATH}"\n\t"visibility" "0"\n\t"title" "${modName}"\n\t"description" "${description}"\n}`

  if (!dryRun) {
    const steamCMD = validateSteamCMD()

    if (!steamCMD) {
      console.error("SteamCMD is needed to publish to the Steam Workshop.\nIf you don't have it, you need to upload your mod manually with the Isaac Mod Uploader.")
      return
    }

    const isLogged = await validateSteamCMDLogin()

    if (!isLogged) {
      console.error("You need to be logged in to SteamCMD to publish a mod.")
      console.log("Run 'steamcmd +login' to log in to SteamCMD.")
      return
    }

    const steamUserName = await getSteamUserNameFromConfig()

    const publishFile = Bun.file(`/tmp/publish.vdf`)
    await publishFile.write(updatePublishVdf)

    const result = await runShell(`steamcmd`, ["+login", `${steamUserName}`, "+workshop_build_item", `/tmp/publish.vdf`, "+quit"])

    const output = `${result.stdout}\n${result.stderr}`
    const match = /Committing update\.\.\.[\s\S]*?Success\./.test(output)

    if (match) {
      return true
    } else {
      console.error(`Failed to update mod ${modId} on Steam Workshop`)
      return false
    }

  } else {
    console.log(`[Dry run] SteamCMD would be used to update the mod ${modId} on the Steam Workshop.`)
    return false
  }
}


async function firstTimePublishOnSteamWorkshop(dryRun: boolean) {
  const modName = await getModNameFromMetadataXML()
  const description = await getModDescriptionFromMetadataXML()

  const firstTimePublishVdf = `"workshopItem"\n{\n\t"appid" "250900"\n\t"publishedfileid" "0"\n\t"contentfolder" "${MOD_SOURCE_PATH}"\n\t"visibility" "0"\n\t"title" "${modName}"\n\t"description" "${description}"\n}`

  if (!dryRun) {
    const steamCMD = validateSteamCMD()

    if (!steamCMD) {
      console.error("SteamCMD is needed to publish to the Steam Workshop.\nIf you don't have it, you need to upload your mod manually with the Isaac Mod Uploader.")
      return
    }

    const isLogged = await validateSteamCMDLogin()

    if (!isLogged) {
      console.error("You need to be logged in to SteamCMD to publish a mod.")
      console.log("Run 'steamcmd +login' to log in to SteamCMD.")
      return
    }

    const steamUserName = await getSteamUserNameFromConfig()

    const publishFile = Bun.file(`/tmp/publish.vdf`)
    await publishFile.write(firstTimePublishVdf)

    const result = await runShell(`steamcmd`, ["+login", `${steamUserName}`, "+workshop_build_item", `/tmp/publish.vdf`, "+quit"])

    const SUCCESSREGEX = /Create new workshop item \(\s*PublishFileID (\d+)\)[\s\S]*?Committing update\.\.\.[\s\S]*?Success\./

    const output = `${result.stdout}\n${result.stderr}`
    const match = output.match(SUCCESSREGEX)

    if (match && match[1]) {
      const modId = match[1]
      console.log(`Mod created successfully with ID: ${modId}`)
      console.log(`Updating ${METADATA_XML_PATH} file...`)
      await setModIdInMetadataXML(modId, dryRun)
      console.log("Mod created successfully")
    } else {
      console.error("Failed to create mod on Steam Workshop")
    }

  } else {
    console.log("[Dry run] SteamCMD would be used to publish the mod to the Steam Workshop.")
  }
}