import { formatDateTime } from "@/lib/format";
import type { LabelDto } from "@/lib/types";
import { card } from "./styles";

export function LabelCard({ label, showWarning }: { label: LabelDto; showWarning: boolean }) {
  const { order, progress } = label;
  const fields = [
    ["Mùa", order.season],
    ["Số PO", order.poNumber],
    ["Tên Hình Thể", order.modelName],
    ["Article", order.article],
    ["Size", order.size],
    ["Giai đoạn", order.purpose],
    ["File", order.file],
    ["Tab", order.tab],
  ];

  return (
    <section className={`${card} grid gap-4 animate-in fade-in`} aria-label="Thông tin tem">
      <p className="text-xl font-semibold break-all text-ink">
        {label.labelCode} · Tem số {label.seqNo}/{order.labelQty ?? "?"}
      </p>
      {showWarning && label.stageCode && label.countedAt && (
        <p className="rounded-md border-l-4 border-(--warn) bg-(--warn-soft) p-3 font-semibold text-(--warn)">
          Tem đã được ghi nhận ở <strong>{label.stageCode}</strong> lúc {formatDateTime(label.countedAt)}. Quét lại sẽ không cộng thêm.
        </p>
      )}
      <dl className="grid gap-3 sm:grid-cols-2">
        {fields.map(([name, value]) => (
          <div key={name} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{name}</dt>
            <dd className="text-lg font-semibold break-words whitespace-pre-line text-ink">{value || "—"}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h2 className="text-base font-semibold text-ink">
          Tiến độ đơn: {progress.countedTotal}/{progress.labelQty ?? "?"} tem
        </h2>
        {progress.byStage.length === 0 ? (
          <p className="text-muted-foreground">Chưa có tem nào được tính.</p>
        ) : (
          <ul className="flex flex-wrap gap-2 pt-2">
            {progress.byStage.map((s) => (
              <li key={s.stageCode} className="rounded-md bg-secondary px-3 py-0.5 font-semibold text-secondary-foreground">{s.stageCode}: {s.quantity}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
