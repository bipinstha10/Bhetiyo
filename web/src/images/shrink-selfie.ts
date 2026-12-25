const MAX_SIDE = 1600;
const JPEG_TYPE = "image/jpeg";
const JPEG_QUALITY = 0.9;

// Phone photos are large. A smaller copy uploads faster and carries no location.
export async function shrinkSelfie(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")
      ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const smaller = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, JPEG_TYPE, JPEG_QUALITY),
    );

    return smaller ?? file;
  } catch {
    // The server explains it if the photo really can't be read.
    return file;
  }
}
