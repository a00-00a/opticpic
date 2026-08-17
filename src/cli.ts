#!/usr/bin/env node

import { cac } from "cac";
import path from "path";
import { getUserConfig } from "./config";
import { processImages } from "./core";
import { generateTypeScriptFile } from "./generator";
import type { OpticPicConfig } from "./types";

const cli = cac("opticpic");

cli
  .command("[root]", "Scan and optimize images")
  .option(
    "-s, --src <path>",
    "Path to the source directory containing raw images (Default: ./public)",
  )
  .option(
    "-d, --dest <path>",
    "Path to the destination directory for optimized images (Default: ./public/optimized)",
  )
  .option("-f, --format <type>", "Output image format (webp or avif)")
  .option(
    "-o, --out-ts <path>",
    "Path to save the generated TypeScript metadata file",
  )
  .action(async (root, cliOptions) => {
    try {
      console.log("⏳ Reading configuration...");
      const userConfig = await getUserConfig();

      const DEFAULT_OPTIONS: OpticPicConfig = {
        src: "./public",
        dest: "./public/optimized",
        outTs: "./src/assets/images.ts",
        format: "webp",
        lossless: true,
      };

      const config: OpticPicConfig = {
        ...DEFAULT_OPTIONS,
        ...userConfig,
        ...cliOptions,
      };

      const sourceDir = path.resolve(process.cwd(), config.src!);
      const destDir = path.resolve(process.cwd(), config.dest!);
      const tsFilePath = path.resolve(process.cwd(), config.outTs!);

      console.log(
        `🚀 Starting image processing with format: ${config.format}...`,
      );

      const metadata = await processImages(sourceDir, destDir, config);
      await generateTypeScriptFile(metadata, tsFilePath);

      console.log("\n✅ Success!");
      console.log(`📸 Processed ${metadata.length} images.`);
      console.log(`📄 Metadata file generated at:\n   ${tsFilePath}\n`);
    } catch (error: unknown) {
      console.error("\n❌ An error occurred during processing:");

      if (error instanceof Error) {
        console.error(`   Message: ${error.message}`);

        if ("code" in error && error.code === "ENOENT") {
          console.error(
            "   Hint: Please verify that the source directory exists.",
          );
        }
      } else {
        console.error("   Details:", error);
      }

      process.exit(1);
    }
  });

cli.help();
cli.version("1.0.0");
cli.parse();
