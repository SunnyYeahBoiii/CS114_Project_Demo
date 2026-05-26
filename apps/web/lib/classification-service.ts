import { ClassificationResult } from "./types";

type ApiErrorResponse = {
  error?: string;
};

async function getErrorMessage(response: Response): Promise<string> {
  const errorData = (await response.json().catch(() => ({}))) as ApiErrorResponse;

  return errorData.error || `Lỗi máy chủ (${response.status})`;
}

/**
 * Sends a fruit image to the mock classification API and returns the result.
 * @param file The image file to classify.
 */
export async function classifyImage(file: File): Promise<ClassificationResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/classify", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}
