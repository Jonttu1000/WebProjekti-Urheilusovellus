import { mkdir, writeFile, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const uploadDir = fileURLToPath(
  new URL("../../uploads", import.meta.url),
);

const getImageExtension = (buffer) => {
  const pngSignature = "89504e470d0a1a0a";

  if (buffer.subarray(0, 8).toString("hex") === pngSignature) {
    return "png";
  }

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return ".jpg";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return ".webp";
  }

  return null;
};

export const saveProductImage = async (file) => {
    const extension = getImageExtension(file.buffer);

    if (!extension) {
        const error = new Error("Only PNG, JPG, and WEBP formats are allowed.");
        error.status = 400;
        throw error;
    }

    const filename = `${randomUUID()}.${extension}`;
    const absolutePath = join(uploadDir, filename);

    await mkdir(uploadDir, { recursive: true });
    await writeFile(absolutePath, file.buffer, {flags: "wx"});

    return {
        absolutePath,
        imageUrl: `/uploads/${filename}`,
    };
};

export const deleteProductImage = async (absolutePath) => {
    if (absolutePath) {
        try {
            await unlink(absolutePath);
        } catch (error) {
            console.error(`Failed to delete image at ${absolutePath}:`, error);
        }
    }
};