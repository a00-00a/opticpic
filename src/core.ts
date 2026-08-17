import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import type { ImageMetadata, OpticPicConfig } from "./types";

export async function processImages(
  sourceDir: string,
  destDir: string,
  options: OpticPicConfig,
): Promise<ImageMetadata[]> {
  await fs.mkdir(destDir, { recursive: true });

  let files: string[];
  try {
    files = await fs.readdir(sourceDir);
  } catch (error) {
    throw new Error(`Source directory not found: ${sourceDir}`);
  }

  const imageFiles = files.filter((f) => /\.(png|jpe?g)$/i.test(f));
  const metadataList: ImageMetadata[] = [];

  const usedFileNames = new Set<string>();
  const usedKeyNames = new Set<string>();

  const format = options.format || "webp";
  const isLossless = options.lossless ?? true;

  for (const file of imageFiles) {
    const filePath = path.join(sourceDir, file);
    const buffer = await fs.readFile(filePath);

    const hash = crypto
      .createHash("md5")
      .update(buffer)
      .digest("hex")
      .slice(0, 8);
    const parsed = path.parse(file);

    let newFileName = `${parsed.name}.${format}`;

    if (usedFileNames.has(newFileName)) {
      newFileName = `${parsed.name}-${hash}.${format}`;
    }
    usedFileNames.add(newFileName);

    let safeKeyName = parsed.name.replace(/[^a-zA-Z0-9]/g, "_");

    if (/^[0-9]/.test(safeKeyName)) {
      safeKeyName = `_${safeKeyName}`;
    }

    if (usedKeyNames.has(safeKeyName)) {
      safeKeyName = `${safeKeyName}_${hash.slice(0, 4)}`;
    }
    usedKeyNames.add(safeKeyName);

    const destPath = path.join(destDir, newFileName);
    const sharpInstance = sharp(buffer);
    const metadata = await sharpInstance.metadata();

    if (format === "avif") {
      await sharpInstance.avif({ lossless: isLossless }).toFile(destPath);
    } else {
      await sharpInstance.webp({ lossless: isLossless }).toFile(destPath);
    }

    const blurBuffer = await sharp(buffer).resize(10).blur(5).toBuffer();
    const blurBase64 = `data:image/${format};base64,${blurBuffer.toString("base64")}`;

    const publicDirName = path.basename(destDir);

    metadataList.push({
      keyName: safeKeyName,
      src: `/${publicDirName}/${newFileName}`,
      width: metadata.width || 0,
      height: metadata.height || 0,
      blurDataURL: blurBase64,
    });
  }

  return metadataList;
}
