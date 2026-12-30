import fs from "node:fs/promises";
import path from "node:path";
import { uploadsDir } from "../lib/storage-paths.js";
import {
  deleteImportJobsByIds,
  findExpiredImportJobs,
} from "../repositories/customer-import.repository.js";

const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

export async function cleanupExpiredImportJobs() {
  const expired = await findExpiredImportJobs(new Date());
  if (expired.length === 0) {
    return { deletedJobCount: 0 };
  }

  const jobIds = expired.map((j) => j.id);
  await deleteImportJobsByIds(jobIds);

  for (const job of expired) {
    if (!job.storedFileName) {
      continue;
    }
    const filePath = path.join(uploadsDir, job.storedFileName);
    await fs.unlink(filePath).catch(() => undefined);
  }

  return { deletedJobCount: jobIds.length };
}

export function scheduleImportJobCleanup() {
  const run = () => {
    void cleanupExpiredImportJobs().catch((e) => {
      console.error("import cleanup failed", e);
    });
  };
  run();
  setInterval(run, CLEANUP_INTERVAL_MS);
}