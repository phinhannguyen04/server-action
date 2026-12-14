"use client";

import { useEffect, useRef, useState } from "react";
import { STAGES, type Shoe, type Stage } from "@/lib/shoes";
import { addStage, findShoe, moveStage, type Result } from "./actions";
import styles from "../_shoe/shoe.module.css";

type Message = { tone: "info" | "success" | "error"; text: string };

type Scan = Pick<Shoe, "code" | "name" | "color" | "size"> & {
  id: number;
  time: string;
  stage: Stage | null;
};

const START: Message = { tone: "info", text: "Sẵn sàng. Hãy quét tem QR trên giày." };

export function Station() {
  const [shoe, setShoe] = useState<Shoe | null>(null);
  const [counted, setCounted] = useState<Stage | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(START);
  const [history, setHistory] = useState<Scan[]>([]); // mới nhất nằm đầu
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false); // chặn bấm đúp trước khi React kịp render

  const canChoose = shoe !== null && !busy;

  async function run(action: () => Promise<Result>, done: (shoe: Shoe) => Message) {
    busyRef.current = true;
    setBusy(true);
    try {
      const result = await action();
      if (result.ok) {
        setShoe(result.shoe);
        setMessage(done(result.shoe));
      } else {
        setShoe(null);
        setMessage({ tone: "error", text: result.error });
      }
    } catch {
      setShoe(null);
      setMessage({ tone: "error", text: "Mất kết nối tới máy chủ. Hãy quét lại." });
    } finally {
      busyRef.current = false;
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function scan(event: React.FormEvent) {
    event.preventDefault();
    const input = inputRef.current;
    if (!input || busyRef.current) return;
    const code = input.value.trim();
    if (!code) return;
    input.value = "";
    setShoe(null);
    setCounted(null);
    setMessage({ tone: "info", text: "Đang tìm…" });
    run(
      () => findShoe(code),
      (found) => {
        const { code, name, color, size } = found;
        const row = { id: nextId.current++, time: new Date().toLocaleTimeString("vi-VN"), code, name, color, size, stage: null };
        setHistory((rows) => [row, ...rows].slice(0, 50));
        return { tone: "info", text: `Đã quét ${code}. Chọn một giai đoạn.` };
      },
    );
  }

  function choose(stage: Stage) {
    if (!shoe || stage === counted || busyRef.current) return;
    const previous = counted; // khác null nghĩa là đang sửa lựa chọn nhầm
    setMessage({ tone: "info", text: `Đang ghi giai đoạn ${stage}…` });
    run(
      () => (previous ? moveStage(shoe.code, previous, stage) : addStage(shoe.code, stage)),
      (updated) => {
        setCounted(stage);
        // Giai đoạn vừa chọn thuộc về lần quét mới nhất
        setHistory(([latest, ...rest]) => [{ ...latest, stage }, ...rest]);
        return {
          tone: "success",
          text: `${
            previous ? `Đã đổi từ giai đoạn ${previous} sang ${stage}` : `Đã cộng 1 cho giai đoạn ${stage}`
          } (hiện là ${updated[stage]}). Chọn nhầm thì bấm giai đoạn khác, đúng rồi thì quét giày tiếp theo.`,
        };
      },
    );
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const input = inputRef.current;
      if (!input || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.length !== 1 || event.key === " ") return;

      const stage = STAGES.find((s) => s === event.key.toUpperCase());
      if (stage && input.value === "" && canChoose) {
        event.preventDefault();
        choose(stage);
      } else if (document.activeElement !== input) {
        input.focus(); // máy quét gõ lúc đang ở nút khác: chuyển chữ về ô quét
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className={styles.station}>
      <div className={styles.column}>
          <form onSubmit={scan} className={styles.card}>
            <label htmlFor="code" className={styles.label}>Mã giày (quét QR hoặc gõ rồi nhấn Enter)</label>
            <div className={styles.row}>
              <input
                ref={inputRef}
                id="code"
                className={styles.input}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                maxLength={20}
                aria-invalid={message.tone === "error"}
                aria-describedby="status"
              />
              <button className={styles.button} disabled={busy}>Tìm giày</button>
            </div>
          </form>

          <p id="status" role="status" className={`${styles.status} ${styles[message.tone]}`}>
            {message.text}
          </p>

          <section className={styles.card} aria-label="Thông tin giày" aria-busy={busy}>
            {shoe ? (
              <dl className={styles.info}>
                <div><dt>Mã</dt><dd>{shoe.code}</dd></div>
                <div><dt>Tên giày</dt><dd>{shoe.name}</dd></div>
                <div><dt>Màu</dt><dd>{shoe.color}</dd></div>
                <div><dt>Size</dt><dd>{shoe.size}</dd></div>
              </dl>
            ) : (
              <p className={styles.empty}>Chưa có giày nào được quét.</p>
            )}
          </section>

          <div className={styles.stages} role="group" aria-label="Chọn giai đoạn">
            {STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                className={`${styles.stage} ${counted === stage ? styles.counted : ""}`}
                disabled={!canChoose || counted === stage}
                onClick={() => choose(stage)}
                aria-label={`Giai đoạn ${stage}, hiện có ${shoe ? shoe[stage] : 0}. ${
              counted === stage ? "Đang chọn" : counted ? `Đổi từ ${counted} sang ${stage}` : "Cộng 1"
            }`}
              >
                <span>Giai đoạn {stage}</span>
                <strong>{shoe ? shoe[stage] : "–"}</strong>
              </button>
            ))}
          </div>
      </div>

      <section className={`${styles.card} ${styles.history}`} aria-labelledby="history-title">
        <h2 id="history-title">Vừa quét ({history.length})</h2>
        {history.length === 0 ? (
          <p className={styles.empty}>Chưa có lượt quét nào.</p>
        ) : (
          <div className={styles.tableWrap} tabIndex={0} role="region" aria-labelledby="history-title">
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Giờ</th>
                  <th scope="col">Mã</th>
                  <th scope="col">Tên giày</th>
                  <th scope="col">Màu</th>
                  <th scope="col">Size</th>
                  <th scope="col">Giai đoạn</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.id}>
                    <td>{row.time}</td>
                    <td>{row.code}</td>
                    <td>{row.name}</td>
                    <td>{row.color}</td>
                    <td>{row.size}</td>
                    <td>{row.stage ?? <span className={styles.empty}>Chưa chọn</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
