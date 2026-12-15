import { useSyncExternalStore } from "react";

const KEY = "ssts.scannedBy";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setScannerName(name: string) {
  if (name) localStorage.setItem(KEY, name);
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

/** null = đang render phía server (chưa biết), "" = chưa nhập tên. */
export function useScannerName() {
  return useSyncExternalStore<string | null>(subscribe, () => localStorage.getItem(KEY) ?? "", () => null);
}
