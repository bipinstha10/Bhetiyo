import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import type { PhotoStorage } from "./photos.interface.ts";

export function createDiskPhotoStorage(rootDir: string): PhotoStorage {
  return {
    async save(key, data) {
      const path = join(rootDir, key);
      const temporaryPath = `${path}.tmp`;

      await mkdir(dirname(path), { recursive: true });

      // Renaming at the end means a crash never leaves a half-written photo.
      try {
        await writeFile(temporaryPath, data);
        await rename(temporaryPath, path);
      } finally {
        await rm(temporaryPath, { force: true });
      }
    },

    async read(key) {
      return readFile(join(rootDir, key));
    },

    async delete(key) {
      await rm(join(rootDir, key), { force: true });
    },

    async deleteFolder(key) {
      const path = resolve(rootDir, key);

      // A wrong key must never delete the photos of every event.
      if (dirname(path) !== resolve(rootDir)) {
        throw new Error("Only a folder directly inside the storage can be deleted");
      }

      await rm(path, { recursive: true, force: true });
    },
  };
}
