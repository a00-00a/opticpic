import fs from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { processImages } from "../src/core";
import type { OpticPicConfig } from "../src/types";

describe("Core Processing Module", () => {
  const testDir = path.resolve(__dirname, ".temp_test");
  const srcDir = path.join(testDir, "raw");
  const destDir = path.join(testDir, "optimized");

  const tinyPngBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

  beforeAll(async () => {
    await fs.mkdir(srcDir, { recursive: true });

    await fs.writeFile(
      path.join(srcDir, "01.png"),
      Buffer.from(tinyPngBase64, "base64"),
    );
    await fs.writeFile(
      path.join(srcDir, "01.jpg"),
      Buffer.from(tinyPngBase64, "base64"),
    );
    await fs.writeFile(
      path.join(srcDir, "hero-banner.png"),
      Buffer.from(tinyPngBase64, "base64"),
    );
  });

  afterAll(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it("should process images, fix octal keys, and add hash for duplicates", async () => {
    const config: OpticPicConfig = {
      src: srcDir,
      dest: destDir,
      format: "webp",
      lossless: true,
      outTs: "./dummy.ts",
    };

    const metadata = await processImages(srcDir, destDir, config);

    expect(metadata.length).toBe(3);

    const octalImages = metadata.filter((m) => m.keyName.startsWith("_01"));

    expect(octalImages.length).toBe(2);
    expect(octalImages[0].keyName).toBe("_01");
    expect(octalImages[1].keyName).toContain("_01_");

    const heroImage = metadata.find((m) => m.keyName === "hero_banner");
    expect(heroImage).toBeDefined();
    expect(heroImage?.width).toBe(1);
    expect(heroImage?.blurDataURL).toContain("data:image/webp;base64");
  });
});
