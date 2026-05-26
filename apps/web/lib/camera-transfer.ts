export const CAPTURE_STORAGE_KEY = "fruitcheck:capture";

export async function dataUrlToFile(
  dataUrl: string,
  fileName = "camera-capture.jpg"
): Promise<File> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  return new File([blob], fileName, {
    type: blob.type || "image/jpeg",
  });
}
