"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import UploadCard from "../../components/ui/UploadCard";
import TipsSection from "../../components/ui/TipsSection";
import ImagePreview from "../../components/ui/ImagePreview";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import ResultView from "../../components/ui/ResultView";
import { useClassification } from "../../hooks/use-classification";
import {
  CAPTURE_STORAGE_KEY,
  dataUrlToFile,
} from "../../lib/camera-transfer";

export default function Home() {
  const router = useRouter();
  const hasLoadedCapture = useRef(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const {
    appState,
    previewUrl,
    result,
    error,
    selectFile,
    predict,
    reset,
    retry,
  } = useClassification();

  useEffect(() => {
    if (hasLoadedCapture.current) {
      return;
    }

    const capturedImage = sessionStorage.getItem(CAPTURE_STORAGE_KEY);
    if (!capturedImage) {
      return;
    }

    hasLoadedCapture.current = true;
    sessionStorage.removeItem(CAPTURE_STORAGE_KEY);

    dataUrlToFile(capturedImage)
      .then((file) => {
        selectFile(file);
      })
      .catch(() => {
        setCameraError("Không thể tải ảnh vừa chụp. Vui lòng thử lại.");
      });
  }, [selectFile]);

  const handleCameraClick = () => {
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Trình duyệt hoặc thiết bị hiện tại không hỗ trợ camera."
      );
      return;
    }

    router.push("/camera");
  };

  return (
    <div className="relative mx-auto flex w-full max-w-container-max flex-grow flex-col items-center px-sm pb-md pt-sm">
      {appState === "idle" && (
        <>
          <section className="mb-md w-full select-none">
            <p className="mb-base inline-flex items-center rounded-full bg-success-subtle px-xs py-base font-caption text-[12px] font-semibold leading-none text-primary">
              <span className="material-symbols-outlined mr-base text-sm">
                verified
              </span>
              Phân tích ảnh trái cây
            </p>
            <h2 className="max-w-[14ch] font-section-title text-[28px] font-bold leading-tight text-text-primary">
              Chọn ảnh rõ, nhận kết quả nhanh
            </h2>
            <p className="mt-xs max-w-[36ch] font-body text-[15px] leading-6 text-text-secondary">
              Tải ảnh hoặc chụp trực tiếp để kiểm tra trái cây tươi hay hỏng.
            </p>
          </section>

          <section className="mb-md w-full animate-fade-in">
            <UploadCard error={error} onFileSelect={selectFile} />
          </section>

          <section className="mb-md w-full">
            <button
              onClick={handleCameraClick}
              className="flex w-full cursor-pointer items-center justify-between gap-xs rounded-xl border border-border bg-surface px-sm py-xs shadow-sm transition-all duration-200 hover:bg-surface-container-low active:scale-[0.99]"
            >
              <span className="flex items-center gap-xs">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-primary">
                  <span className="material-symbols-outlined text-xl">
                    photo_camera
                  </span>
                </span>
                <span className="text-left">
                  <span className="block font-button-label text-button-label text-text-primary">
                    Chụp ảnh bằng camera
                  </span>
                  <span className="font-caption text-caption text-text-secondary">
                    Mở viewfinder toàn màn hình
                  </span>
                </span>
              </span>
              <span className="material-symbols-outlined text-text-secondary">
                chevron_right
              </span>
            </button>
            {cameraError && (
              <p className="mt-xs rounded-md border border-danger-border bg-danger-subtle px-xs py-xs font-caption text-caption text-danger">
                {cameraError}
              </p>
            )}
          </section>

          <section className="mb-md w-full">
            <button
              className="flex w-full cursor-not-allowed select-none items-center justify-center rounded-xl bg-surface-container px-md py-sm font-button-label text-button-label text-text-secondary"
              disabled
            >
              Chọn ảnh để phân tích
            </button>
          </section>

          <section className="w-full">
            <TipsSection />
          </section>
        </>
      )}

      {appState === "selected" && previewUrl && (
        <ImagePreview
          previewUrl={previewUrl}
          onPredict={predict}
          onReset={reset}
        />
      )}

      {appState === "analyzing" && (
        <div className="flex min-h-[400px] w-full flex-grow items-center justify-center">
          <LoadingSpinner />
        </div>
      )}

      {appState === "result" && result && previewUrl && (
        <ResultView result={result} previewUrl={previewUrl} onReset={reset} />
      )}

      {appState === "error" && (
        <div className="mx-auto flex w-full max-w-[420px] flex-grow flex-col justify-center py-lg">
          <div className="rounded-2xl border border-danger-border bg-danger-subtle p-md text-center shadow-sm">
            <div className="mx-auto mb-sm flex h-16 w-16 items-center justify-center rounded-full bg-surface text-danger">
              <span className="material-symbols-outlined text-4xl">error</span>
            </div>
            <h3 className="mb-xs font-section-title text-section-title text-text-primary">
              Không phân tích được ảnh
            </h3>
            <p className="font-body text-[15px] leading-6 text-text-secondary">
              {error || "Không thể hoàn thành phân loại hình ảnh."}
            </p>
          </div>
          <div className="mt-sm flex w-full flex-col gap-xs">
            <button
              onClick={retry}
              className="w-full cursor-pointer rounded-xl bg-primary-container px-lg py-sm text-center font-button-label text-button-label text-on-primary shadow-sm transition-all hover:bg-primary active:scale-95"
            >
              Thử lại
            </button>
            <button
              onClick={reset}
              className="w-full cursor-pointer rounded-xl border border-border bg-surface px-lg py-sm text-center font-button-label text-button-label text-text-secondary transition-all hover:bg-surface-container-low active:scale-95"
            >
              Kiểm tra ảnh mới
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
