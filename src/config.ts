import { loadConfig } from "unconfig";
import type { OpticPicConfig } from "./types";

export async function getUserConfig(): Promise<OpticPicConfig> {
  const { config } = await loadConfig<OpticPicConfig>({
    sources: [
      {
        files: "opticpic.config",
        extensions: ["ts", "js", "json", "mjs", "cjs"],
      },
    ],
  });

  return config || {};
}
