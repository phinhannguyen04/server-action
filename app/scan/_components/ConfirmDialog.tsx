"use client";

import { useEffect, useRef } from "react";
import { buttonOutline, buttonPrimary } from "./styles";

type Props = {
  labelCode: string;
  stage: string;
  sending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Súng quét bắn tem khác trong lúc hộp thoại đang mở */
  onScanInterrupt: () => void;
};

export function ConfirmDialog({ labelCode, stage, sending, onConfirm, onCancel, onScanInterrupt }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    confirmRef.current?.focus(); // autoFocus của React chạy trước khi dialog mở nên không dùng được
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(28rem,92vw)] rounded-md border border-border bg-popover p-6 text-popover-foreground shadow-(--shadow-popup) backdrop:bg-black/60 animate-in fade-in zoom-in-95"
      onCancel={(event) => {
        event.preventDefault();
        if (!sending) onCancel();
      }}
      onKeyDown={(event) => {
        // Nếu không chặn, phím Enter cuối mã của súng quét sẽ bấm luôn nút Xác nhận
        if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !sending) {
          ref.current?.close();
          onScanInterrupt();
        }
        if (event.key === "Enter" && event.repeat) event.preventDefault();
      }}
    >
      <p id="confirm-title" className="mb-4 text-xl text-ink">
        Ghi nhận tem <strong className="break-all">{labelCode}</strong> vào giai đoạn <strong>{stage}</strong>?
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onCancel} disabled={sending}
          className={`${buttonOutline} min-h-14 text-lg`}>Hủy (Esc)</button>
        <button type="button" onClick={onConfirm} disabled={sending} ref={confirmRef}
          className={`${buttonPrimary} min-h-14 text-lg`}>
          {sending ? "Đang gửi…" : "Xác nhận (Enter)"}
        </button>
      </div>
    </dialog>
  );
}
