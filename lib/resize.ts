// Browser-only: shrink a photo to at most `max` px on its longest side, as JPEG.
export async function resizeImage(file: File, max = 1200): Promise<Blob> {
  // from-image applies the phone's EXIF rotation.
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't process photo"))),
      "image/jpeg",
      0.85,
    ),
  );
}
