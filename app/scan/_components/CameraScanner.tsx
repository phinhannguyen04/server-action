"use client";

import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { buttonOutline, card } from "./styles";

function reason(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError") return "Bạn đã từ chối quyền dùng camera. Hãy cấp quyền trong cài đặt trình duyệt.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "Thiết bị này không có camera phù hợp.";
  if (name === "NotReadableError") return "Camera đang được ứng dụng khác sử dụng.";
  return "Không mở được camera.";
}

const INSECURE = "Trình duyệt chỉ cho dùng camera trên HTTPS hoặc localhost. Hãy mở trang bằng địa chỉ https://.";

export function CameraScanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const found = useEffectEvent(onCode);

  useEffect(() => {
    let controls: IScannerControls | undefined;
    let done = false;

    async function start() {
      try {
        if (!window.isSecureContext || !navigator.mediaDevices) {
          setError(INSECURE);
          return;
        }
        controls = await new BrowserQRCodeReader().decodeFromConstraints(
          { video: { facingMode: "environment" } },
          videoRef.current!,
          (result) => {
            if (!result || done) return;
            done = true;
            found(result.getText());
          },
        );
        if (done) controls.stop(); // đã đóng trước khi camera kịp mở
      } catch (e) {
        setError(reason(e));
      }
    }
    start();

    return () => {
      done = true;
      controls?.stop();
    };
  }, []);

  return (
    <section className={`${card} grid gap-3 animate-in fade-in`} aria-label="Quét bằng camera">
      {error ? (
        <p role="alert" className="font-semibold text-destructive">{error}</p>
      ) : (
        <video ref={videoRef} className="max-h-80 w-full rounded-md bg-(--surface-base)" muted playsInline />
      )}
      <button type="button" onClick={onClose} className={buttonOutline}>Đóng camera</button>
    </section>
  );
}
