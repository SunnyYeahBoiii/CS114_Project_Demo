import { ClassificationResult } from "./types";

type ApiErrorResponse = {
  error?: string;
  detail?: string | unknown[];
};

async function getErrorMessage(response: Response): Promise<string> {
  const errorData = (await response.json().catch(() => ({}))) as ApiErrorResponse;

  if (errorData.error) {
    return errorData.error;
  }

  if (typeof errorData.detail === "string") {
    return errorData.detail;
  }

  if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
    return "Dữ liệu gửi lên không hợp lệ.";
  }

  return `Lỗi máy chủ (${response.status})`;
}

/**
 * Sends a fruit image to the classification API and returns the result.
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
