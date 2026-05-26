import React from "react";

export function TipsSection() {
  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-sm shadow-sm">
      <h4 className="mb-xs flex select-none items-center gap-xs font-button-label text-button-label text-text-primary">
        <span
          className="material-symbols-outlined text-secondary-container text-xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          lightbulb
        </span>
        Mẹo chụp ảnh
      </h4>
      <div className="divide-y divide-border text-left">
        <div className="flex items-start gap-xs py-xs">
          <span className="material-symbols-outlined mt-[3px] text-sm text-primary">
            wb_sunny
          </span>
          <span className="font-caption text-caption text-text-secondary">
            Đảm bảo ảnh có <strong>đủ sáng</strong>, tránh chụp ngược sáng.
          </span>
        </div>
        <div className="flex items-start gap-xs py-xs">
          <span className="material-symbols-outlined mt-[3px] text-sm text-primary">
            center_focus_strong
          </span>
          <span className="font-caption text-caption text-text-secondary">
            Đặt trái cây <strong>nằm giữa</strong> khung hình, rõ nét.
          </span>
        </div>
        <div className="flex items-start gap-xs py-xs">
          <span className="material-symbols-outlined mt-[3px] text-sm text-primary">
            wallpaper
          </span>
          <span className="font-caption text-caption text-text-secondary">
            Chọn nền đơn giản, <strong>ít vật thể nền</strong> gây xao nhãng.
          </span>
        </div>
      </div>
    </section>
  );
}

export default TipsSection;
