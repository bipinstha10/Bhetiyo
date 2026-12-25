import type {
  PhotosRepository,
  PhotoStatus,
  PhotoStorage,
  StoredPhoto,
} from "./photos.interface.ts";

// A generated 1x1 grey image, not a real photo.
export const TINY_JPEG = Buffer.from(
  [
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHR",
    "ofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QA",
    "FAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AP/",
    "/Z",
  ].join(""),
  "base64",
);

export function createMemoryStorage() {
  const files = new Map<string, Buffer>();
  const storage: PhotoStorage = {
    async save(key, data) {
      files.set(key, data);
    },
    async read(key) {
      const data = files.get(key);

      if (!data) {
        throw new Error("file not found");
      }

      return data;
    },
    async delete(key) {
      files.delete(key);
    },
    async deleteFolder(key) {
      for (const name of [...files.keys()]) {
        if (name.startsWith(`${key}/`)) {
          files.delete(name);
        }
      }
    },
  };

  return { files, storage };
}

export function createMemoryRepository(stored: StoredPhoto[] = []) {
  const photos = new Map(stored.map((photo) => [photo.id, { ...photo }]));
  const repository: PhotosRepository = {
    async create({ id, eventId, sizeBytes }) {
      const status: PhotoStatus = "processing";
      photos.set(id, { id, eventId, eventDate: "2027-01-01", status });

      return { id, sizeBytes, status };
    },
    async find(id) {
      return photos.get(id) ?? null;
    },
    async listByEvent(eventId) {
      return [...photos.values()]
        .filter((photo) => photo.eventId === eventId)
        .map(({ id, status }) => ({ id, sizeBytes: TINY_JPEG.length, status }));
    },
    async listProcessingIds() {
      return [...photos.values()]
        .filter((photo) => photo.status === "processing")
        .map((photo) => photo.id);
    },
    async setStatus(id, status) {
      const photo = photos.get(id);

      if (photo) {
        photo.status = status;
      }
    },
    async delete(id) {
      photos.delete(id);
    },
  };

  return { photos, repository };
}

export function createMemoryQueue() {
  const queued: string[] = [];

  return {
    queued,
    queue: {
      async add(photoId: string) {
        queued.push(photoId);
      },
    },
  };
}
