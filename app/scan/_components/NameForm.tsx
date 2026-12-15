"use client";

import { setScannerName } from "@/lib/scanner-name";
import { buttonPrimary, card, field } from "./styles";

export function NameForm() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <form
        className={`${card} mt-6 grid gap-3`}
        action={(data) => {
          const name = String(data.get("name") ?? "").trim();
          if (name) setScannerName(name);
        }}
      >
        <label htmlFor="name" className="text-xl font-semibold text-ink">Tên người quét</label>
        <input id="name" name="name" autoFocus required maxLength={50} autoComplete="off" className={field} />
        <button className={buttonPrimary}>Bắt đầu quét</button>
      </form>
    </main>
  );
}
