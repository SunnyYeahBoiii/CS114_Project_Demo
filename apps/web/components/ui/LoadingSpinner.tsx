import React from "react";

export function LoadingSpinner() {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-xl bg-background/90">
      <div className="flex max-w-[320px] flex-col items-center gap-md rounded-2xl border border-border bg-surface p-md text-center shadow-sm">
        {/* Aesthetic Spinner */}
        <div className="relative w-16 h-16">
          {/* Inner ring */}
          <div className="absolute inset-0 rounded-full border-4 border-primary/10"></div>
          {/* Rotating segment */}
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          {/* Core glow */}
          <div className="absolute inset-2 bg-primary/5 rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-xl animate-pulse">
              analytics
            </span>
          </div>
        </div>
        
        <div>
          <p className="font-section-title text-body font-semibold text-primary animate-pulse">
            Đang phân tích ảnh
          </p>
          <p className="font-caption text-caption text-text-secondary mt-xs max-w-[280px] mx-auto">
            Hệ thống AI đang nhận dạng và đánh giá chất lượng quả
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoadingSpinner;
