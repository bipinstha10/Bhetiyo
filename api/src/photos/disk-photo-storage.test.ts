import assert from "node:assert/strict";
import { access, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";
import { createDiskPhotoStorage } from "./disk-photo-storage.ts";

it("deletes one event's folder and refuses any other path", async () => {
  const rootDir = await mkdtemp(join(tmpdir(), "vetiyo-storage-"));
  const storage = createDiskPhotoStorage(rootDir);
  await storage.save("event-1/a.jpg", Buffer.from("a"));
  await storage.save("event-2/b.jpg", Buffer.from("b"));

  await storage.deleteFolder("event-1");

  await assert.rejects(access(join(rootDir, "event-1")));
  for (const key of ["", ".", "..", "../other", "event-2/nested"]) {
    await assert.rejects(storage.deleteFolder(key), /directly inside/);
  }
  assert.equal(String(await storage.read("event-2/b.jpg")), "b");

  // Deleting an event that never had photos is fine.
  await storage.deleteFolder("event-3");
});
