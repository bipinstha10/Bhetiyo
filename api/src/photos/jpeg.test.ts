import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isJpeg } from "./jpeg.ts";
import { TINY_JPEG } from "./photos.fixtures.ts";

describe("JPEG check", () => {
  it("accepts a JPEG", () => {
    assert.equal(isJpeg(TINY_JPEG), true);
  });

  it("refuses text renamed to .jpg", () => {
    assert.equal(isJpeg(Buffer.from("this is not a photo")), false);
  });

  it("refuses a PNG", () => {
    assert.equal(isJpeg(Buffer.from("89504e470d0a1a0a0000000d", "hex")), false);
  });

  it("refuses other content behind a JPEG signature", () => {
    const fake = Buffer.concat([
      Buffer.from("ffd8ff", "hex"),
      Buffer.from("<script>alert(1)</script>"),
    ]);

    assert.equal(isJpeg(fake), false);
  });

  it("refuses an empty file and every cut-off header", () => {
    const headerEnd = TINY_JPEG.indexOf(Buffer.from("ffda", "hex"));

    for (let length = 0; length <= headerEnd; length += 1) {
      assert.equal(isJpeg(TINY_JPEG.subarray(0, length)), false);
    }
  });
});
