import type { Metadata } from "next";
import { ScanScreen } from "./_components/ScanScreen";

export const metadata: Metadata = { title: "Quét tem giày" };

export default function ScanPage() {
  return <ScanScreen />;
}
