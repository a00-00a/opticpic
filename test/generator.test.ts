import fs from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { generateTypeScriptFile } from "../src/generator";
import type { ImageMetadata } from "../src/types";

vi.mock("fs/promises");

describe("Generator Module", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should generate a valid TypeScript file content", async () => {
    const mockMetadata: ImageMetadata[] = [
      {
        keyName: "_01",
        src: "/optimized/01.webp",
        width: 100,
        height: 100,
        blurDataURL: "data:image/webp;base64,mock...",
      },
    ];

    const outputPath = "./dummy/images.ts";

    await generateTypeScriptFile(mockMetadata, outputPath);

    expect(fs.mkdir).toHaveBeenCalledWith("./dummy", { recursive: true });

    const writeFileCall = vi.mocked(fs.writeFile).mock.calls[0];
    const writtenContent = writeFileCall[1] as string;

    expect(writtenContent).toContain("export const Images = {");
    expect(writtenContent).toContain('"_01": {');
    expect(writtenContent).toContain('src: "/optimized/01.webp"');
    expect(writtenContent).toContain("width: 100");
    expect(writtenContent).toContain(
      'blurDataURL: "data:image/webp;base64,mock..."',
    );
    expect(writtenContent).toContain("} as const;");
  });
});
