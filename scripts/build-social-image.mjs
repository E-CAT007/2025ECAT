import sharp from "sharp";
import { stat } from "node:fs/promises";
import path from "node:path";

const input = path.resolve("assets/ecat-advertisement.webp");
const output = path.resolve("assets/ecat-advertisement.jpg");

const sourceMetadata = await sharp(input).metadata();
if (sourceMetadata.format !== "webp" || sourceMetadata.width !== 960 || sourceMetadata.height !== 640) {
  throw new Error("The ECAT source advertisement must be the approved 960×640 WebP asset.");
}

await sharp(input)
  .flatten({ background: "#ffffff" })
  .jpeg({ quality: 90, progressive: true, mozjpeg: true, chromaSubsampling: "4:2:0" })
  .toFile(output);

const [outputMetadata, outputStats] = await Promise.all([
  sharp(output).metadata(),
  stat(output)
]);
if (outputMetadata.format !== "jpeg" || outputMetadata.width !== 960 || outputMetadata.height !== 640 || outputStats.size < 10_000) {
  throw new Error("The generated social preview JPEG failed format, dimensions or file-size validation.");
}

console.log("PASS: generated assets/ecat-advertisement.jpg (960×640 JPEG) from the approved WebP source.");
