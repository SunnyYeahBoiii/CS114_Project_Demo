import React, { useRef, useState } from "react";

interface UploadCardProps {
  error?: string | null;
  onFileSelect: (file: File) => void | boolean;
}

export function UploadCard({ error, onFileSelect }: UploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file) {
        onFileSelect(file);
      }

      e.target.value = "";
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      onFileSelect(file);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`group flex min-h-[220px] w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed bg-surface p-md text-center shadow-sm transition-all duration-200 ${
        isDragActive
          ? "scale-[1.01] border-primary bg-success-subtle shadow-md"
          : error
            ? "border-danger-border bg-danger-subtle"
            : "border-outline-variant hover:border-primary/60 hover:bg-success-subtle"
      }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
      />
      <div
        className={`mb-sm flex h-16 w-16 items-center justify-center rounded-2xl transition-colors ${
          isDragActive
            ? "bg-primary-container/20"
            : "bg-surface-container-low group-hover:bg-primary-container/15"
        }`}
      >
        <span className="material-symbols-outlined text-4xl text-primary">
          cloud_upload
        </span>
      </div>
      <h3 className="mb-base font-section-title text-[22px] font-bold leading-tight text-text-primary">
        Tải ảnh trái cây
      </h3>
      <p className="font-body text-[15px] leading-6 text-text-secondary">
        Kéo thả hoặc chọn ảnh từ thiết bị
      </p>
      <p className="mt-base font-caption text-[12px] leading-none text-text-secondary">
        Hỗ trợ định dạng: JPG, PNG, WEBP, tối đa 10MB
      </p>
      {error && (
        <p className="mt-sm rounded-lg border border-danger-border bg-surface px-xs py-xs font-caption text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
export default UploadCard;
