import { NextResponse } from "next/server";
import { ClassificationResult } from "../../../lib/types";
import { getImageValidationError } from "../../../lib/image-validation";

export const runtime = "nodejs";

type UpstreamErrorResponse = {
  detail?: string | unknown[];
  error?: string;
};

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";
const DEFAULT_TIMEOUT_MS = 30_000;

function getApiBaseUrl() {
  return (
    process.env.FRUITCHECK_API_BASE_URL?.replace(/\/$/, "") ||
    DEFAULT_API_BASE_URL
  );
}

function getRequestTimeoutMs() {
  const configuredTimeout = Number(process.env.FRUITCHECK_API_TIMEOUT_MS);

  return Number.isFinite(configuredTimeout) && configuredTimeout > 0
    ? configuredTimeout
    : DEFAULT_TIMEOUT_MS;
}

function getErrorMessage(errorData: UpstreamErrorResponse, fallback: string) {
  if (errorData.error) {
    return errorData.error;
  }

  if (typeof errorData.detail === "string") {
    return errorData.detail;
  }

  if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
    return "Dữ liệu gửi lên không hợp lệ.";
  }

  return fallback;
}

function createMockClassificationResult(): ClassificationResult {
  const confidence = Math.floor(Math.random() * (99 - 85 + 1)) + 85;
  const isHealthy = Math.random() > 0.5;

  if (isHealthy) {
    return {
      status: "healthy",
      confidence,
      fruitName: "Táo đỏ (Red Apple)",
      condition: "Tốt - Không phát hiện hư hỏng",
      suggestion:
        "Có thể sử dụng ngay hoặc bảo quản trong tủ lạnh để giữ độ tươi ngon lâu hơn.",
    };
  }

  return {
    status: "rotten",
    confidence,
    fruitName: "Táo đỏ (Red Apple)",
    condition: "Hỏng - Phát hiện dấu hiệu thối rữa",
    suggestion:
      "Không nên sử dụng để bảo vệ sức khỏe. Hãy loại bỏ để tránh lây lan sang quả khác.",
  };
}

async function proxyToFastApi(file: File) {
  const upstreamFormData = new FormData();
  upstreamFormData.append("file", file, file.name);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), getRequestTimeoutMs());

  try {
    const upstreamResponse = await fetch(`${getApiBaseUrl()}/classify`, {
      method: "POST",
      body: upstreamFormData,
      signal: controller.signal,
    });

    const responseBody = await upstreamResponse.json().catch(() => ({}));

    if (!upstreamResponse.ok) {
      const error = getErrorMessage(
        responseBody as UpstreamErrorResponse,
        `Dịch vụ phân loại ảnh trả về lỗi (${upstreamResponse.status}).`
      );

      return NextResponse.json(
        { error },
        { status: upstreamResponse.status }
      );
    }

    return NextResponse.json(responseBody);
  } catch (error: unknown) {
    const isTimeout =
      error instanceof DOMException && error.name === "AbortError";

    return NextResponse.json(
      {
        error: isTimeout
          ? "Dịch vụ phân loại ảnh phản hồi quá lâu."
          : "Không kết nối được dịch vụ phân loại ảnh.",
      },
      { status: 503 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Không tìm thấy tệp tin ảnh gửi lên." },
        { status: 400 }
      );
    }

    const validationError = getImageValidationError(file);
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }

    if (process.env.FRUITCHECK_USE_MOCK_CLASSIFIER === "true") {
      return NextResponse.json(createMockClassificationResult());
    }

    return proxyToFastApi(file);
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Đã xảy ra lỗi trong quá trình xử lý ảnh.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
