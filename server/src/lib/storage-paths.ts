import path from "node:path";
import { fileURLToPath } from "node:url";

const serverRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

export const uploadsDir = path.join(serverRoot, "storage", "uploads");
export const downloadsDir = path.join(serverRoot, "storage", "downloads");