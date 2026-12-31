import type { Config } from "../classes/Config.js";
import { CURRENT_DIRECTORY_NAME } from "../constants.js";

const dateFormat = Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

export function getModTargetDirectoryName(config: Config): string {
  return config.customTargetModDirectoryName ?? CURRENT_DIRECTORY_NAME;
}

export function getTime(): string {
  return dateFormat.format(new Date());
}
