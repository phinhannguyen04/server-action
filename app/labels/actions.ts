"use server";

import { refresh } from "next/cache";
import { query } from "@/lib/db";

export async function createShoe(formData: FormData) {
  const field = (name: string, max: number) =>
    String(formData.get(name) ?? "").trim().slice(0, max);
  const name = field("name", 100);
  const color = field("color", 50);
  const shoeSize = field("size", 10);
  if (!name || !color || !shoeSize) return;

  // Hệ thống tự sinh mã: SH000001, SH000002, ...
  await query(
    `insert into shoes (code, name, color, shoe_size)
     values ('SH' || lpad(shoe_seq.nextval, 6, '0'), :name, :color, :shoeSize)`,
    { name, color, shoeSize },
  );
  refresh();
}
