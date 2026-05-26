import React from "react";
import Image from "next/image";

interface ImagePreviewProps {
  previewUrl: string;
  onPredict: () => void;
  onReset: () => void;
}

export function ImagePreview({ previewUrl, onPredict, onReset }: ImagePreviewProps) {
  return (
    <div className="mx-auto flex w-full max-w-container-max flex-grow flex-col items-center pb-md pt-xs">
      <div className="mb-md w-full">
        <p className="font-caption text-caption font-semibold text-primary">
          Ảnh đã sẵn sàng
        </p>
        <h2 className="mt-base font-section-title text-[24px] font-bold leading-tight text-text-primary">
          Kiểm tra ảnh này
        </h2>
        <p className="mt-base font-body text-[15px] leading-6 text-text-secondary">
          Nếu ảnh đủ sáng và trái cây nằm rõ trong khung, bắt đầu phân tích.
        </p>
      </div>

      {/* Image Preview Container */}
      <div className="group relative flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-[28px] border border-border bg-surface shadow-sm transition-shadow duration-300 hover:shadow-md">
        <Image
          alt="Fruit preview"
          fill
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={previewUrl}
          unoptimized
        />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />
      </div>

      {/* Action Buttons */}
      <div className="mt-md flex w-full max-w-[420px] flex-col gap-xs">
        <button
          onClick={onPredict}
          className="flex w-full cursor-pointer items-center justify-center gap-xs rounded-xl bg-primary-container px-lg py-sm text-center font-button-label text-button-label text-on-primary shadow-sm transition-all hover:bg-primary active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">analytics</span>
          Phân loại ảnh
        </button>
        <button
          onClick={onReset}
          className="flex w-full cursor-pointer items-center justify-center rounded-xl border border-border bg-surface px-lg py-sm text-center font-button-label text-button-label text-text-secondary transition-all hover:border-outline-variant hover:bg-surface-container-low hover:text-primary active:scale-95"
        >
          Chọn ảnh khác
        </button>
      </div>
    </div>
  );
}

export default ImagePreview;
