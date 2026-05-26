"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CAPTURE_STORAGE_KEY } from "../../lib/camera-transfer";

type CameraFacingMode = "environment" | "user";
type TorchConstraint = MediaTrackConstraintSet & { torch?: boolean };
type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };
const CAMERA_START_TIMEOUT_MS = 8000;

function getCameraErrorMessage(error: unknown): string {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "Bạn cần cấp quyền camera để chụp ảnh trái cây.";
  }

  if (error instanceof DOMException && error.name === "NotFoundError") {
    return "Không tìm thấy camera trên thiết bị hiện tại.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể khởi động camera. Vui lòng kiểm tra thiết bị và thử lại.";
}

function requestCameraStream(
  constraints: MediaStreamConstraints
): Promise<MediaStream> {
  let didTimeout = false;

  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      reject(
        new Error(
          "Không nhận được phản hồi quyền camera. Vui lòng thử lại hoặc quay lại tải ảnh."
        )
      );
    }, CAMERA_START_TIMEOUT_MS);

    navigator.mediaDevices
      .getUserMedia(constraints)
      .then((stream) => {
        window.clearTimeout(timeoutId);

        if (didTimeout) {
          stream.getTracks().forEach((track) => {
            track.stop();
          });
          return;
        }

        resolve(stream);
      })
      .catch((cameraError: unknown) => {
        window.clearTimeout(timeoutId);
        reject(cameraError);
      });
  });
}

export default function CameraPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] =
    useState<CameraFacingMode>("environment");
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [supportsTorch, setSupportsTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });
    streamRef.current = null;
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Trình duyệt hoặc thiết bị hiện tại không hỗ trợ camera.");
      return;
    }

    setError(null);
    setIsReady(false);
    setSupportsTorch(false);
    setTorchOn(false);
    stopStream();

    try {
      const stream = await requestCameraStream({
        audio: false,
        video: {
          facingMode,
          height: { ideal: 1280 },
          width: { ideal: 1280 },
        },
      });
      const video = videoRef.current;
      const videoTrack = stream.getVideoTracks()[0];
      const capabilities = videoTrack?.getCapabilities?.() as
        | TorchCapabilities
        | undefined;

      streamRef.current = stream;
      setSupportsTorch(Boolean(capabilities?.torch));

      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      setIsReady(true);
    } catch (cameraError) {
      stopStream();
      setError(getCameraErrorMessage(cameraError));
    }
  }, [facingMode, stopStream]);

  useEffect(() => {
    void startCamera();

    return () => {
      stopStream();
    };
  }, [startCamera, stopStream]);

  const handleClose = () => {
    stopStream();
    router.push("/");
  };

  const handleSwitchCamera = () => {
    setFacingMode((current) =>
      current === "environment" ? "user" : "environment"
    );
  };

  const handleToggleTorch = async () => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (!videoTrack || !supportsTorch) {
      return;
    }

    const nextTorchState = !torchOn;
    await videoTrack.applyConstraints({
      advanced: [{ torch: nextTorchState } as TorchConstraint],
    });
    setTorchOn(nextTorchState);
  };

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      setError("Camera chưa sẵn sàng. Vui lòng thử lại sau ít giây.");
      return;
    }

    const maxDimension = 1600;
    const sourceWidth = video.videoWidth || 1280;
    const sourceHeight = video.videoHeight || 1280;
    const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(sourceWidth * scale);
    canvas.height = Math.round(sourceHeight * scale);

    const context = canvas.getContext("2d");
    if (!context) {
      setError("Không thể tạo ảnh chụp từ camera.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    sessionStorage.setItem(
      CAPTURE_STORAGE_KEY,
      canvas.toDataURL("image/jpeg", 0.9)
    );
    stopStream();
    router.push("/");
  };

  if (error) {
    return (
      <main className="fixed inset-0 z-[100] flex min-h-dvh flex-col items-center justify-center bg-[#0c130f] px-md text-center text-inverse-on-surface">
        <div className="w-full max-w-[360px] rounded-[28px] border border-white/10 bg-white/[0.06] p-md shadow-2xl">
          <div className="mx-auto mb-sm flex h-16 w-16 items-center justify-center rounded-2xl border border-danger-border/40 bg-danger-subtle text-danger">
            <span className="material-symbols-outlined text-4xl">
              videocam_off
            </span>
          </div>
          <h1 className="font-section-title text-section-title">
            Không mở được camera
          </h1>
          <p className="mt-xs font-body text-[15px] leading-6 text-inverse-on-surface/75">
            {error}
          </p>
        </div>
        <div className="mt-sm flex w-full max-w-[360px] flex-col gap-xs">
          <button
            onClick={startCamera}
            className="w-full rounded-xl bg-primary-container px-lg py-sm font-button-label text-button-label text-on-primary-container shadow-sm transition-all active:scale-95"
          >
            Thử lại
          </button>
          <button
            onClick={handleClose}
            className="w-full rounded-xl border border-white/20 bg-white/10 px-lg py-sm font-button-label text-button-label text-inverse-on-surface transition-all active:scale-95"
          >
            Quay lại tải ảnh
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="fixed inset-0 z-[100] min-h-dvh overflow-hidden bg-[#0c130f] text-inverse-on-surface">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      />

      {!isReady && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-sm bg-[#0c130f]">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-primary-container" />
          <p className="font-caption text-caption text-inverse-on-surface/70">
            Đang mở camera...
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,transparent_48%,rgba(12,19,15,0.58)_100%)]" />

      <div className="pointer-events-none absolute inset-x-md top-[18%] aspect-square max-h-[62vh] rounded-[32px] border border-white/25 shadow-[0_0_0_999px_rgba(12,19,15,0.16)]">
        <div className="absolute left-1/3 top-0 h-full w-px bg-white/20" />
        <div className="absolute left-2/3 top-0 h-full w-px bg-white/20" />
        <div className="absolute left-0 top-1/3 h-px w-full bg-white/20" />
        <div className="absolute left-0 top-2/3 h-px w-full bg-white/20" />
        <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-primary-container" />
          <span className="absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2 border-primary-container" />
          <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-primary-container" />
          <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-primary-container" />
        </div>
      </div>

      <div className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between px-sm pb-sm pt-[calc(env(safe-area-inset-top)+16px)]">
        <button
          aria-label="Dong camera"
          onClick={handleClose}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#0c130f]/65 transition-all active:scale-95"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="flex items-center gap-xs">
          <button
            aria-label="Bat tat den flash"
            disabled={!supportsTorch}
            onClick={handleToggleTorch}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#0c130f]/65 transition-all active:scale-95 disabled:opacity-40"
          >
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: torchOn ? "'FILL' 1" : "'FILL' 0" }}
            >
              flash_on
            </span>
          </button>
          <button
            aria-label="Cai dat camera"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#0c130f]/65 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">tune</span>
          </button>
        </div>
      </div>

      <p className="absolute left-md right-md top-[calc(env(safe-area-inset-top)+76px)] z-30 rounded-full border border-white/10 bg-[#0c130f]/65 px-sm py-xs text-center font-caption text-caption text-inverse-on-surface">
        Hãy đặt trái cây vào giữa khung hình và đảm bảo đủ ánh sáng
      </p>

      <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between px-md pb-[calc(env(safe-area-inset-bottom)+24px)] pt-lg">
        <button
          aria-label="Mo thu vien anh"
          className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#0c130f]/65 transition-all active:scale-95"
        >
          <span className="material-symbols-outlined">photo_library</span>
        </button>

        <button
          aria-label="Chup anh"
          onClick={handleCapture}
          className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-inverse-on-surface bg-inverse-on-surface/20 shadow-2xl transition-all active:scale-95"
        >
          <span className="h-14 w-14 rounded-full bg-inverse-on-surface" />
        </button>

        <button
          aria-label="Doi camera"
          onClick={handleSwitchCamera}
          className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#0c130f]/65 transition-all active:scale-95"
        >
          <span className="material-symbols-outlined">cameraswitch</span>
        </button>
      </div>
    </main>
  );
}
