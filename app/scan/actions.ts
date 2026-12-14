"use server";

import { query } from "@/lib/db";
import { STAGES, type Shoe, type Stage } from "@/lib/shoes";

export type Result = { ok: true; shoe: Shoe } | { ok: false; error: string };

async function readShoe(code: string): Promise<Result> {
  const { rows = [] } = await query<Shoe>(
    `select code as "code", name as "name", color as "color", shoe_size as "size",
            ${STAGES.map((s) => `stage_${s.toLowerCase()} as "${s}"`).join(", ")}
       from shoes where code = :code`,
    { code },
  );
  return rows[0]
    ? { ok: true, shoe: rows[0] }
    : { ok: false, error: `Không tìm thấy mã giày "${code}".` };
}

const DB_ERROR = "Không kết nối được cơ sở dữ liệu.";

export async function findShoe(code: string): Promise<Result> {
  try {
    return await readShoe(String(code).trim().toUpperCase().slice(0, 20));
  } catch (err) {
    console.error(err);
    return { ok: false, error: `${DB_ERROR} Hãy quét lại.` };
  }
}

export async function addStage(code: string, stage: Stage): Promise<Result> {
  // Tên cột không dùng bind được, nên chỉ chấp nhận giá trị trong danh sách
  if (!STAGES.includes(stage)) return { ok: false, error: "Giai đoạn không hợp lệ." };
  const column = `stage_${stage.toLowerCase()}`;
  const key = String(code).slice(0, 20);

  try {
    // Cộng ngay trong database: nhiều trạm bấm cùng lúc vẫn không mất lượt
    await query(`update shoes set ${column} = ${column} + 1 where code = :code`, { code: key });
    return await readShoe(key);
  } catch (err) {
    console.error(err);
    return { ok: false, error: `${DB_ERROR} Quét lại và kiểm tra số đếm trước khi bấm tiếp.` };
  }
}

// Sửa khi chọn nhầm: trừ giai đoạn cũ và cộng giai đoạn mới trong cùng một câu lệnh
export async function moveStage(code: string, from: Stage, to: Stage): Promise<Result> {
  if (!STAGES.includes(from) || !STAGES.includes(to) || from === to) {
    return { ok: false, error: "Giai đoạn không hợp lệ." };
  }
  const oldColumn = `stage_${from.toLowerCase()}`;
  const newColumn = `stage_${to.toLowerCase()}`;
  const key = String(code).slice(0, 20);

  try {
    const { rowsAffected } = await query(
      `update shoes set ${oldColumn} = ${oldColumn} - 1, ${newColumn} = ${newColumn} + 1
        where code = :code and ${oldColumn} > 0`,
      { code: key },
    );
    if (!rowsAffected) return { ok: false, error: "Không đổi được giai đoạn. Hãy quét lại." };
    return await readShoe(key);
  } catch (err) {
    console.error(err);
    return { ok: false, error: `${DB_ERROR} Quét lại và kiểm tra số đếm trước khi bấm tiếp.` };
  }
}
