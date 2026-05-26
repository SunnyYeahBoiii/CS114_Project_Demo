export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export function getImageValidationError(file: {
  type: string;
  size: number;
}): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Định dạng tệp không hợp lệ. Chỉ hỗ trợ JPG, PNG hoặc WEBP.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Kích thước tệp quá lớn. Vui lòng chọn ảnh nhỏ hơn 10MB.";
  }

  return null;
}
