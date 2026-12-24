import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { PhotoStorage } from "./photos.interface.ts";

export function createDiskPhotoStorage(rootDir: string): PhotoStorage {
  return {
    async save(key, data) {
      const path = join(rootDir, key);

      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, data, { flag: "wx" });
    },

    async delete(key) {
      await rm(join(rootDir, key), { force: true });
    },
  };
}
