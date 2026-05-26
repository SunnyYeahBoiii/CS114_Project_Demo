import { NextResponse } from "next/server";
import { ClassificationResult } from "../../../lib/types";
import { getImageValidationError } from "../../../lib/image-validation";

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

    // Simulate 1500ms processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Randomize confidence between 85 and 99
    const confidence = Math.floor(Math.random() * (99 - 85 + 1)) + 85;

    // Randomly decide healthy or rotten
    const isHealthy = Math.random() > 0.5;

    let result: ClassificationResult;

    if (isHealthy) {
      result = {
        status: "healthy",
        confidence,
        fruitName: "Táo đỏ (Red Apple)",
        condition: "Tốt - Không phát hiện hư hỏng",
        suggestion: "Có thể sử dụng ngay hoặc bảo quản trong tủ lạnh để giữ độ tươi ngon lâu hơn.",
      };
    } else {
      result = {
        status: "rotten",
        confidence,
        fruitName: "Táo đỏ (Red Apple)",
        condition: "Hỏng - Phát hiện dấu hiệu thối rữa",
        suggestion: "Không nên sử dụng để bảo vệ sức khỏe. Hãy loại bỏ để tránh lây lan sang quả khác.",
      };
    }

    return NextResponse.json(result);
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
