import type { Metadata } from "next";
import { connection } from "next/server";
import QRCode from "qrcode";
import { Suspense } from "react";
import { query } from "@/lib/db";
import { Shell } from "../_shoe/shell";
import styles from "../_shoe/shoe.module.css";
import { createShoe } from "./actions";

export const metadata: Metadata = { title: "Tạo tem QR" };

async function Labels() {
  await connection();

  const { rows = [] } = await query<{ code: string; name: string; color: string; size: string }>(
    `select code as "code", name as "name", color as "color", shoe_size as "size"
       from shoes order by code desc fetch first 60 rows only`,
  );
  if (rows.length === 0) return <p className={styles.empty}>Chưa có giày nào.</p>;

  const tags = await Promise.all(
    rows.map(async (shoe) => ({ ...shoe, svg: await QRCode.toString(shoe.code, { type: "svg" }) })),
  );

  return (
    <ul className={styles.labels}>
      {tags.map((tag) => (
        <li key={tag.code} className={styles.tag}>
          <div role="img" aria-label={`Mã QR ${tag.code}`} dangerouslySetInnerHTML={{ __html: tag.svg }} />
          <strong>{tag.code}</strong>
          <span>{tag.name}</span>
          <span>{tag.color} · Size {tag.size}</span>
        </li>
      ))}
    </ul>
  );
}

export default function LabelsPage() {
  return (
    <Shell title="Tạo tem QR" link={{ href: "/scan", label: "Trạm quét" }}>
      <form action={createShoe} className={`${styles.card} ${styles.fields}`}>
        <label>Tên giày<input name="name" required maxLength={100} className={styles.input} /></label>
        <label>Màu<input name="color" required maxLength={50} className={styles.input} /></label>
        <label>Size<input name="size" required maxLength={10} className={styles.input} /></label>
        <button className={styles.button}>Thêm và sinh mã</button>
      </form>
      <Suspense fallback={<p role="status">Đang tải tem…</p>}>
        <Labels />
      </Suspense>
    </Shell>
  );
}
