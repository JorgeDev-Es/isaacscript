import { readFile, writeFile } from "node:fs/promises";
import { METADATA_XML_PATH } from
  "../constants.js";
import { file } from "bun";

export async function setVersionInMetadataXML(version: string, dryRun: boolean = false, verbose: boolean = false) {

  const metadataXMLFile = file(METADATA_XML_PATH);

  if (!(await metadataXMLFile.exists())) {
    console.error(`Failed to find ${METADATA_XML_PATH}.`);
    process.exit(1);
  }

  const metadataXMLContent = await metadataXMLFile.text();
  const newMetadataXMLContent = metadataXMLContent.replace(
    /<version>.+<\/version>/v,
    `<version>${version}</version>`,
  );

  if (!dryRun) {
    await metadataXMLFile.write(newMetadataXMLContent);
    console.log(`The version ${version} has been written to ${METADATA_XML_PATH}.`);
  } else {
    console.log(`[Dry Run]: ${METADATA_XML_PATH} would be updated to version ${version}`)
  }

}

export async function getModIdFromMetadataXML(): Promise<string | null> {
  const metadataXML = await readFile(METADATA_XML_PATH, { encoding: "utf-8" });
  const modId = metadataXML.match(/<id>(\d+)<\/id>/v);

  if (!modId || modId.length === 0) {
    return null;
  } else if (modId.length > 2) {
    console.error(`Failed to parse ${METADATA_XML_PATH}. It has more than one ID`);
    return null;
  } else if (typeof modId[1] !== "string") {
    console.error(`Failed to parse ${METADATA_XML_PATH}. The ID is not a string`);
    return null
  }

  return modId[1];
}

export async function getModNameFromMetadataXML(): Promise<string | null> {
  const metadataXML = await readFile(METADATA_XML_PATH, { encoding: "utf-8" });
  const modName = metadataXML.match(/<name>(.+?)<\/name>/v);

  if (!modName || modName.length === 0) {
    return null;
  } else if (modName.length > 2) {
    console.error(`Failed to parse ${METADATA_XML_PATH}. It has more than one name`);
    return null;
  } else if (typeof modName[1] !== "string") {
    console.error(`Failed to parse ${METADATA_XML_PATH}. The name is not a string`);
    return null
  }

  return modName[1];
}

export async function getModDescriptionFromMetadataXML() {
  const metadataXML = await readFile(METADATA_XML_PATH, { encoding: "utf-8" });
  const modDescription = metadataXML.match(/<description>([\s\S]*?)<\/description>/v);

  if (!modDescription || modDescription.length === 0) {
    return null;
  } else if (modDescription.length > 2) {
    console.error(`Failed to parse ${METADATA_XML_PATH}. It has more than one description`);
    return null;
  } else if (typeof modDescription[1] !== "string") {
    console.error(`Failed to parse ${METADATA_XML_PATH}. The description is not a string`);
    return null
  }

  return modDescription[1];
}

export async function setModIdInMetadataXML(modId: string, dryRun: boolean = false) {
  const metadataXMLFile = file(METADATA_XML_PATH);

  if (!(await metadataXMLFile.exists())) {
    console.error(`Failed to find ${METADATA_XML_PATH}.`);
    process.exit(1);
  }

  const metadataXMLContent = await metadataXMLFile.text();
  const hasIdTag = /<id>.*<\/id>/v.test(metadataXMLContent);
  const newMetadataXMLContent = hasIdTag
    ? metadataXMLContent.replace(/<id>.*<\/id>/v, `<id>${modId}</id>`)
    : metadataXMLContent.replace("</metadata>", `  <id>${modId}</id>\n</metadata>`);

  if (!dryRun) {
    await metadataXMLFile.write(newMetadataXMLContent);
    console.log(`The mod ID ${modId} has been written to ${METADATA_XML_PATH}.`);
  } else {
    console.log(`[Dry Run]: ${METADATA_XML_PATH} would be updated to mod ID ${modId}`);
  }
}