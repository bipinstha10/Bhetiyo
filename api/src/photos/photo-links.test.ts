import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Fastify from "fastify";
import { HTTP_STATUS } from "../http.constants.ts";
import { createPhotoLinks } from "./photo-links.ts";
import {
  PHOTO_FILE_PATH,
  PHOTO_LINK_LIFETIME_SECONDS,
} from "./photos.constants.ts";
import { createGetPhotoFileHandler } from "./photos.handler.ts";
import {
  photoFileSchema,
  type PhotoFileParams,
  type PhotoFileQuery,
} from "./photos.schema.ts";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PHOTO_ID = "22222222-2222-4222-8222-222222222222";
const MILLISECONDS_PER_SECOND = 1000;

function setUp(file: Buffer | null = Buffer.from("photo")) {
  const clock = { now: Date.UTC(2027, 1, 14) };
  const photoLinks = createPhotoLinks("test-secret", () => clock.now);
  const app = Fastify();
  app.get<{ Params: PhotoFileParams; Querystring: PhotoFileQuery }>(
    PHOTO_FILE_PATH,
    { schema: photoFileSchema },
    createGetPhotoFileHandler({ getFile: async () => file }, photoLinks),
  );

  return {
    link: photoLinks.create(PHOTO_ID, "preview"),
    originalLink: photoLinks.create(PHOTO_ID, "original"),
    open: (url: string) => app.inject(url),
    wait: (seconds: number) => {
      clock.now += seconds * MILLISECONDS_PER_SECOND;
    },
  };
}

describe("signed photo links", () => {
  it("opens the photo", async () => {
    const { link, open, originalLink } = setUp();
    const preview = await open(link);
    const original = await open(originalLink);

    assert.equal(preview.statusCode, HTTP_STATUS.ok);
    assert.equal(preview.body, "photo");
    assert.equal(preview.headers["content-type"], "image/jpeg");
    assert.equal(preview.headers["content-disposition"], undefined);
    assert.match(String(original.headers["content-disposition"]), /^attachment/);
  });

  it("stops working after an hour", async () => {
    const { link, open, wait } = setUp();

    wait(PHOTO_LINK_LIFETIME_SECONDS - 1);
    assert.equal((await open(link)).statusCode, HTTP_STATUS.ok);

    wait(1);
    assert.equal((await open(link)).statusCode, HTTP_STATUS.forbidden);
  });

  it("refuses a link that was changed in any way", async () => {
    const { link, open } = setUp();
    const changed = [
      link.replace(PHOTO_ID, OTHER_PHOTO_ID),
      link.replace("/preview", "/original"),
      link.replace(/expires=(\d+)/, (_, expires) => `expires=${+expires + 60}`),
      link.replace(/signature=.*/, "signature=wrong"),
      link.replace(/signature=./, "signature=~"),
      `${link}x`,
    ];

    for (const url of changed) {
      assert.notEqual(url, link);
      assert.equal((await open(url)).statusCode, HTTP_STATUS.forbidden);
    }
  });

  it("refuses links signed with another secret", async () => {
    const { open } = setUp();
    const forged = createPhotoLinks("other-secret").create(PHOTO_ID, "preview");

    assert.equal((await open(forged)).statusCode, HTTP_STATUS.forbidden);
  });

  it("reports a photo that has been deleted", async () => {
    const { link, open } = setUp(null);

    assert.equal((await open(link)).statusCode, HTTP_STATUS.notFound);
  });
});
