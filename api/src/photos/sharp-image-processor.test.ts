import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";
import { PREVIEW_MAX_PIXELS } from "./photos.constants.ts";
import { createSharpImageProcessor } from "./sharp-image-processor.ts";

const WIDTH = 3000;
const HEIGHT = 2000;
const ROTATED_ORIENTATION = 6;

const images = createSharpImageProcessor();

async function createPhoto(): Promise<Buffer> {
  return sharp({
    create: { width: WIDTH, height: HEIGHT, channels: 3, background: "teal" },
  })
    .withExif({ IFD0: { Make: "TestCam" } })
    .withMetadata({ orientation: ROTATED_ORIENTATION })
    .jpeg()
    .toBuffer();
}

describe("photo previews", () => {
  it("shrinks and turns the photo upright, without its metadata", async () => {
    const original = await createPhoto();
    const preview = await sharp(await images.createPreview(original)).metadata();

    assert.ok((await sharp(original).metadata()).exif);
    assert.equal(preview.height, PREVIEW_MAX_PIXELS);
    assert.ok(preview.width < preview.height);
    assert.equal(preview.exif, undefined);
  });

  it("refuses a photo that is cut off", async () => {
    const original = await createPhoto();

    await assert.rejects(
      images.createPreview(original.subarray(0, original.length / 2)),
    );
  });
});
