/** Shrinks a phone photo in the browser before upload: a 6 MB picture becomes roughly 300 KB. */
export async function shrinkPhoto(file: File, type: "image/jpeg" | "image/png" = "image/jpeg", max = 1600, onSize?: (width: number) => void): Promise<File> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  onSize?.(img.width);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const blob = await new Promise<Blob | null>((done) => c.toBlob(done, type, 0.82));
  if (!blob) throw new Error("Could not read photo");
  return new File([blob], type === "image/png" ? "logo.png" : "photo.jpg", { type });
}
