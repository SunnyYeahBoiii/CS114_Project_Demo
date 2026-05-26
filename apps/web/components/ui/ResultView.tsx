import React from "react";
import Image from "next/image";
import { ClassificationResult } from "../../lib/types";

interface ResultViewProps {
  result: ClassificationResult;
  previewUrl: string;
  onReset: () => void;
}

export function ResultView({ result, previewUrl, onReset }: ResultViewProps) {
  const { status, confidence, fruitName, condition, suggestion } = result;
  const isHealthy = status === "healthy";

  const handleSaveToHistory = () => {
    alert("Tính năng 'Lưu vào lịch sử' đang được phát triển.");
  };

  return (
    <div className="flex w-full flex-col gap-md pb-md">
      {/* Page Title */}
      <div>
        <p className="font-caption text-caption font-semibold text-primary">
          Kết quả
        </p>
        <h2 className="mt-base font-section-title text-[24px] font-bold leading-tight text-text-primary">
          Kết quả phân tích
        </h2>
        <p className="mt-base font-body text-[15px] leading-6 text-text-secondary">
          Dùng thông tin này để quyết định sử dụng hoặc loại bỏ trái cây.
        </p>
      </div>

      {/* Result Hero Card */}
      <div className="relative w-full overflow-hidden rounded-[28px] border border-border bg-surface shadow-sm">
        {/* Analyzed Image */}
        <div className="relative h-[280px] w-full bg-surface-container-high">
          <Image
            alt={fruitName}
            fill
            className="w-full h-full object-cover"
            src={previewUrl}
            unoptimized
          />
          {/* Overlay Badge */}
          {isHealthy ? (
            <div className="absolute right-sm top-sm flex select-none items-center gap-2 rounded-full border border-success-border bg-success-subtle px-4 py-2 shadow-sm">
              <span
                className="material-symbols-outlined text-[#166534] text-xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
              <span className="font-button-label text-button-label text-[#166534]">
                TƯƠI (HEALTHY)
              </span>
            </div>
          ) : (
            <div className="absolute right-sm top-sm flex select-none items-center gap-2 rounded-full border border-danger-border bg-danger-subtle px-4 py-2 shadow-sm">
              <span
                className="material-symbols-outlined text-[#B91C1C] text-xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                cancel
              </span>
              <span className="font-button-label text-button-label text-[#B91C1C]">
                HỎNG (ROTTEN)
              </span>
            </div>
          )}
        </div>

        {/* Confidence Section inside card */}
        <div className="flex flex-col gap-sm p-sm md:p-md">
          <div className="flex flex-col gap-xs">
            <div className="flex justify-between items-center">
              <span className="font-body text-body font-semibold text-text-primary">
                Độ tin cậy
              </span>
              <span
                className={`font-body text-body font-bold ${
                  isHealthy ? "text-primary" : "text-danger"
                }`}
              >
                {confidence}%
              </span>
            </div>
            {/* Custom Progress Bar */}
            <div className="h-3 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isHealthy ? "bg-primary-container" : "bg-danger"
                }`}
                style={{ width: `${confidence}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Info List */}
      <div className="flex w-full flex-col gap-sm rounded-2xl border border-border bg-surface p-sm shadow-sm">
        <h3 className="border-b border-border pb-xs font-section-title text-section-title text-text-primary">
          Thông tin chi tiết
        </h3>
        <div className="flex flex-col gap-sm">
          {/* Fruit Name */}
          <div className="flex items-start gap-xs">
            <span
              className="material-symbols-outlined mt-[3px] text-xl text-primary"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              category
            </span>
            <div>
              <span className="font-caption text-caption text-text-secondary block">
                Loại trái cây
              </span>
              <span className="font-body text-body font-semibold text-text-primary">
                {fruitName}
              </span>
            </div>
          </div>

          {/* Condition */}
          <div className="flex items-start gap-xs">
            <span
              className="material-symbols-outlined mt-[3px] text-xl text-primary"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              monitor_heart
            </span>
            <div>
              <span className="font-caption text-caption text-text-secondary block">
                Tình trạng
              </span>
              <span
                className={`font-body text-body font-semibold ${
                  isHealthy ? "text-[#166534]" : "text-[#B91C1C]"
                }`}
              >
                {condition}
              </span>
            </div>
          </div>

          {/* Suggestion */}
          <div className="flex items-start gap-xs">
            <span
              className="material-symbols-outlined mt-[3px] text-xl text-primary"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              tips_and_updates
            </span>
            <div>
              <span className="font-caption text-caption text-text-secondary block">
                Gợi ý
              </span>
              <span className="font-body text-body text-text-primary leading-relaxed">
                {suggestion}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-base flex w-full flex-col gap-xs md:flex-row">
        <button
          onClick={onReset}
          className="flex flex-1 cursor-pointer items-center justify-center gap-xs rounded-xl bg-primary-container px-6 py-4 font-button-label text-button-label text-on-primary shadow-sm transition-all hover:bg-primary hover:shadow-md active:scale-95"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 0" }}
          >
            photo_camera
          </span>
          Kiểm tra ảnh mới
        </button>
        <button
          onClick={handleSaveToHistory}
          className="flex flex-1 cursor-pointer items-center justify-center gap-xs rounded-xl border border-border bg-surface px-6 py-4 font-button-label text-button-label text-text-primary transition-all hover:bg-surface-container-low active:scale-95"
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 0" }}
          >
            bookmark
          </span>
          Lưu vào lịch sử
        </button>
      </div>
    </div>
  );
}

export default ResultView;
