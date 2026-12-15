import { formatDateTime } from "@/lib/format";
import type { RecentScanDto } from "@/lib/types";
import { card } from "./styles";

function look(scan: RecentScanDto) {
  if (scan.isCounted) return { color: "border-(--ok) bg-(--ok-soft)", text: `+1 vào ${scan.stageCode}` };
  if (scan.selectedStage === scan.stageCode)
    return { color: "border-(--warn) bg-(--warn-soft)", text: `Đã tính ở ${scan.stageCode}` };
  return { color: "border-destructive bg-(--danger-soft)", text: `Thuộc ${scan.stageCode}, chọn ${scan.selectedStage}` };
}

export function RecentList({ scans }: { scans: RecentScanDto[] }) {
  return (
    <section aria-labelledby="recent-title" className={card}>
      <h2 id="recent-title" className="pb-3 text-lg font-semibold text-ink">Vừa quét</h2>
      {scans.length === 0 ? (
        <p className="text-muted-foreground">Chưa có lượt quét nào.</p>
      ) : (
        <ul className="grid max-h-[80vh] gap-2 overflow-auto">
          {scans.map((scan, index) => {
            const { color, text } = look(scan);
            return (
              <li key={`${scan.scannedAt}-${scan.labelCode}-${index}`} className={`rounded-md border-l-4 p-3 ${color}`}>
                <p className="flex flex-wrap justify-between gap-2 font-semibold text-ink">
                  <span className="break-all">{scan.labelCode}</span>
                  <span>{text}</span>
                </p>
                <p className="text-sm break-words">
                  {[scan.poNumber, scan.modelName, scan.article, scan.size].filter(Boolean).join(" · ")}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateTime(scan.scannedAt)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
