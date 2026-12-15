"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, getLabel, getRecentScans, getStages, postScan } from "@/lib/api";
import { setScannerName, useScannerName } from "@/lib/scanner-name";
import type { LabelDto, RecentScanDto, ScanResultDto, StageDto } from "@/lib/types";
import { CameraScanner } from "./CameraScanner";
import { ConfirmDialog } from "./ConfirmDialog";
import { LabelCard } from "./LabelCard";
import { NameForm } from "./NameForm";
import { RecentList } from "./RecentList";
import { buttonDanger, buttonOutline, card, field } from "./styles";

type Failure = { message: string; retry?: () => void };

const RESULT = {
  COUNTED: { color: "bg-(--ok) text-(--on-accent)", text: (r: ScanResultDto) => `Đã ghi nhận +1 vào ${r.selectedStage}` },
  ALREADY_COUNTED_SAME_STAGE: {
    color: "border border-(--warn) bg-(--warn-soft) text-(--warn)",
    text: (r: ScanResultDto) => `Tem đã được tính ở ${r.selectedStage} trước đó, không cộng thêm`,
  },
  ALREADY_COUNTED_OTHER_STAGE: {
    color: "bg-destructive text-white",
    text: (r: ScanResultDto) => `Tem thuộc ${r.label.stageCode}, không thể tính vào ${r.selectedStage}`,
  },
};

const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : "Có lỗi xảy ra.");

export function ScanScreen() {
  const name = useScannerName();
  if (name === null) return <p role="status" className="p-4 text-muted-foreground">Đang tải…</p>;
  if (name === "") return <NameForm />;
  return <Station key={name} name={name} />;
}

function Station({ name }: { name: string }) {
  const [stages, setStages] = useState<StageDto[]>([]);
  const [recent, setRecent] = useState<RecentScanDto[]>([]);
  const [code, setCode] = useState("");
  const [label, setLabel] = useState<LabelDto | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResultDto | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [camera, setCamera] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const lookupId = useRef(0); // bỏ qua phản hồi của lần quét cũ
  const sendingRef = useRef(false); // chặn gửi hai lần

  const focusInput = () => inputRef.current?.focus();

  const reset = useCallback(() => {
    setLabel(null);
    setSelected(null);
    setResult(null);
    setFailure(null);
    focusInput();
  }, []);

  const loadStages = useCallback(() => {
    getStages().then(setStages, (error) =>
      setFailure({ message: `Không tải được danh sách giai đoạn. ${messageOf(error)}`, retry: () => { setFailure(null); loadStages(); } }),
    );
  }, []);

  const loadRecent = useCallback(() => {
    getRecentScans(name).then(setRecent, () => {}); // danh sách phụ: lỗi thì giữ bản cũ
  }, [name]);

  useEffect(loadStages, [loadStages]);
  useEffect(loadRecent, [loadRecent]);

  async function lookup(raw: string) {
    const labelCode = raw.trim();
    if (!labelCode || sendingRef.current) return;
    const id = ++lookupId.current;
    setCode("");
    setConfirming(false);
    reset();
    setLoading(true);
    try {
      const found = await getLabel(labelCode);
      if (id !== lookupId.current) return;
      setLabel(found);
      setSelected(found.stageCode);
    } catch (error) {
      if (id !== lookupId.current) return;
      if (error instanceof ApiError && (error.code === "LABEL_NOT_FOUND" || error.code === "VALIDATION_ERROR")) {
        setFailure({ message: `Không tìm thấy tem ${labelCode}` });
      } else {
        setFailure({ message: `${messageOf(error)} (tem ${labelCode})`, retry: () => lookup(labelCode) });
      }
    } finally {
      if (id === lookupId.current) setLoading(false);
      focusInput();
    }
  }

  function choose(stage: string) {
    if (!label || result || sendingRef.current) return;
    setSelected(stage);
    setFailure(null);
    setConfirming(true);
  }

  async function send(labelCode: string, stageCode: string) {
    if (sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setFailure(null);
    try {
      const saved = await postScan({ labelCode, stageCode, scannedBy: name });
      setResult(saved);
      setLabel(saved.label);
      loadRecent();
    } catch (error) {
      const errorCode = error instanceof ApiError ? error.code : null;
      if (errorCode === "LABEL_NOT_FOUND") {
        reset();
        setFailure({ message: `Không tìm thấy tem ${labelCode}` });
      } else if (errorCode === "STAGE_INVALID") {
        setSelected(null);
        setFailure({ message: messageOf(error) });
        loadStages();
      } else {
        // Giữ nguyên tem và giai đoạn đã chọn. Gửi lại an toàn vì một tem chỉ được tính một lần.
        setFailure({ message: messageOf(error), retry: () => send(labelCode, stageCode) });
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
      setConfirming(false);
      focusInput();
    }
  }

  // Sau 3 giây quay về bước quét
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(reset, 3000);
    return () => clearTimeout(timer);
  }, [result, reset]);

  // Phím số chọn giai đoạn. Chờ một nhịp để phân biệt với súng quét gõ mã bắt đầu bằng số.
  useEffect(() => {
    if (!/^[1-9]$/.test(code) || !label || result || confirming) return;
    const stage = stages[Number(code) - 1];
    if (!stage) return;
    const timer = setTimeout(() => {
      setCode("");
      choose(stage.code);
    }, 150);
    return () => clearTimeout(timer);
  });

  // Ô nhập luôn nhận được chữ, kể cả khi đang focus vào nút khác
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (confirming || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.length === 1 && event.key !== " " && document.activeElement !== inputRef.current) focusInput();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirming]);

  return (
    <div className="flex-1">
      <header className="flex min-h-(--topbar-height) flex-wrap items-center justify-between gap-3 bg-(--surface-base) px-4 py-1.5 text-(--text-inverse)">
        <h1 className="text-lg font-semibold">Quét tem giày</h1>
        <p className="flex items-center gap-3">
          <span>Người quét: <strong className="font-semibold">{name}</strong></span>
          <button type="button" onClick={() => setScannerName("")} className={`${buttonOutline} min-h-8!`}>Đổi người</button>
        </p>
      </header>

      <div className="mx-auto grid max-w-6xl items-start gap-4 p-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <main className="grid min-w-0 gap-4">
          <form className={`${card} flex flex-wrap gap-3`} onSubmit={(event) => { event.preventDefault(); lookup(code); }}>
            <label htmlFor="code" className="w-full font-semibold text-ink">Mã tem (quét hoặc gõ rồi nhấn Enter)</label>
            <input ref={inputRef} id="code" value={code} onChange={(event) => setCode(event.target.value)}
              autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={30}
              aria-invalid={failure !== null} className={`${field} flex-1`} />
            <button type="button" onClick={() => setCamera(!camera)} aria-pressed={camera}
              className={`${buttonOutline} min-h-14`}>Quét bằng camera</button>
          </form>

          {camera && <CameraScanner onClose={() => setCamera(false)} onCode={(text) => { setCamera(false); lookup(text); }} />}

          <div aria-live="assertive" className="grid gap-4 empty:hidden">
            {loading && (
              <p className="flex items-center gap-2 text-base text-muted-foreground">
                <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-input border-t-primary" />
                Đang tìm tem…
              </p>
            )}
            {result && (
              <div className={`grid gap-3 rounded-md p-4 text-center animate-in fade-in zoom-in-95 ${RESULT[result.outcome].color}`}>
                <p className="text-xl font-semibold">{RESULT[result.outcome].text(result)}</p>
                <button type="button" onClick={reset} className={buttonOutline}>Quét tiếp</button>
              </div>
            )}
            {failure && (
              <div className="grid gap-3 rounded-md border-l-4 border-destructive bg-(--danger-soft) p-4">
                <p className="text-base font-semibold break-words text-destructive">{failure.message}</p>
                {failure.retry && (
                  <button type="button" onClick={failure.retry} disabled={sending} className={buttonDanger}>Thử lại</button>
                )}
              </div>
            )}
          </div>

          {label && <LabelCard label={label} showWarning={!result} />}

          {label && !result && (
            <div role="group" aria-label="Chọn giai đoạn" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stages.map((stage, index) => (
                <button key={stage.code} type="button" onClick={() => choose(stage.code)} disabled={sending}
                  aria-pressed={selected === stage.code}
                  className="min-h-20 cursor-pointer rounded-md border-2 border-primary bg-background text-xl font-semibold text-ink transition-colors duration-200 hover:bg-accent active:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                  {stage.code}
                  <span className="block text-xs font-normal">Phím {index + 1}</span>
                </button>
              ))}
            </div>
          )}
        </main>

        <RecentList scans={recent} />
      </div>

      {confirming && label && selected && (
        <ConfirmDialog labelCode={label.labelCode} stage={selected} sending={sending}
          onConfirm={() => send(label.labelCode, selected)}
          onCancel={() => { setConfirming(false); focusInput(); }}
          onScanInterrupt={() => { setConfirming(false); focusInput(); }} />
      )}
    </div>
  );
}
